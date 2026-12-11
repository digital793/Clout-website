'use strict';

const nodemailer = require('nodemailer');
const cmsStore = require('../db/cmsStore');

function isPlaceholder(val) {
  if (!val) return true;
  const s = String(val).trim();
  return !s || s === 'your_email_password' || s.includes('your_');
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function interpolateTemplate(template, vars = {}) {
  return String(template || '').replace(/\{\{(\w+)\}\}/g, (_, key) => (
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key] || '') : ''
  ));
}

function formatMessageHtml(text) {
  return escapeHtml(text).replace(/\r?\n/g, '<br>');
}

function normalizeReceivers(raw, fallback) {
  const source = raw || fallback || '';
  const list = String(source)
    .split(/[,;]+/)
    .map(s => s.trim())
    .filter(s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));
  return list.length ? list.join(', ') : '';
}

function getEffectiveSmtpConfig(override = null) {
  const saved = cmsStore.getSmtpConfig();

  if (override && typeof override === 'object') {
    const host = String(override.host || saved?.host || 'smtp.gmail.com').trim();
    const provider = String(override.provider || (host.toLowerCase().includes('gmail') ? 'gmail' : 'custom')).trim();
    const port = parseInt(override.port, 10) || 465;
    const secure = override.secure !== undefined
      ? (override.secure === true || override.secure === 'true')
      : port === 465;
    const user = String(override.user || saved?.user || '').trim();
    let pass = String(override.pass || '').trim();
    if (!pass && saved?.pass && !override.clearPassword) {
      pass = saved.pass;
    } else if (pass && (provider === 'gmail' || host.toLowerCase().includes('gmail'))) {
      pass = pass.replace(/\s+/g, '');
    }

    return {
      configured: Boolean(user && pass),
      source: 'test-override',
      enabled: true,
      provider,
      host,
      port,
      secure,
      user,
      pass,
      fromName: String(override.fromName || saved?.fromName || 'Cloutgency').trim() || 'Cloutgency',
      fromEmail: String(override.fromEmail || saved?.fromEmail || user).trim() || user,
      leadReceiver: normalizeReceivers(override.leadReceiver, saved?.leadReceiver || process.env.CONTACT_RECEIVER || user)
    };
  }

  // 1. Admin-configured SMTP takes precedence when enabled and credentials are saved
  if (saved && saved.enabled !== false && !isPlaceholder(saved.user) && !isPlaceholder(saved.pass)) {
    const port = parseInt(saved.port, 10) || 465;
    const secure = typeof saved.secure === 'boolean' ? saved.secure : port === 465;
    const fromEmail = saved.fromEmail || saved.user;
    return {
      configured: true,
      source: 'admin',
      enabled: true,
      provider: saved.provider || (String(saved.host || '').includes('gmail') ? 'gmail' : 'custom'),
      host: saved.host || 'smtp.gmail.com',
      port,
      secure,
      user: saved.user,
      pass: saved.pass,
      fromName: saved.fromName || 'Cloutgency',
      fromEmail,
      leadReceiver: normalizeReceivers(saved.leadReceiver, process.env.CONTACT_RECEIVER || saved.user),
      autoReplyContact: saved.autoReplyContact !== false,
      autoReplyCareers: saved.autoReplyCareers !== false,
      contactReplySubject: saved.contactReplySubject || 'We received your message — Cloutgency',
      contactReplyMessage: saved.contactReplyMessage || '',
      careerReplySubject: saved.careerReplySubject || 'Application received for {{role}} — Cloutgency',
      careerReplyMessage: saved.careerReplyMessage || ''
    };
  }

  // 2. Fallback to .env configuration if Admin SMTP is disabled/unconfigured (unless explicitly disabled)
  const adminExplicitlyDisabled = Boolean(saved && saved.enabled === false);
  if (!adminExplicitlyDisabled && !isPlaceholder(process.env.SMTP_USER) && !isPlaceholder(process.env.SMTP_PASS)) {
    const port = parseInt(process.env.SMTP_PORT, 10) || 465;
    const secure = process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE !== 'false' : port === 465;
    return {
      configured: true,
      source: 'env',
      enabled: true,
      provider: String(process.env.SMTP_HOST || '').includes('gmail') ? 'gmail' : 'env',
      host: process.env.SMTP_HOST || 'smtp.hostinger.com',
      port,
      secure,
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
      fromName: process.env.SITE_NAME || 'Cloutgency',
      fromEmail: process.env.SMTP_USER,
      leadReceiver: normalizeReceivers(process.env.CONTACT_RECEIVER, process.env.SMTP_USER),
      autoReplyContact: true,
      autoReplyCareers: true,
      contactReplySubject: 'We received your message — Cloutgency',
      contactReplyMessage: '',
      careerReplySubject: 'Application received for {{role}} — Cloutgency',
      careerReplyMessage: ''
    };
  }

  return {
    configured: false,
    source: adminExplicitlyDisabled ? 'disabled' : 'none',
    enabled: false
  };
}

function createTransporter(cfg) {
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000
  });
}

function buildFromHeader(cfg, suffix = '') {
  const name = (cfg.fromName || 'Cloutgency') + (suffix ? ` ${suffix}` : '');
  const address = cfg.fromEmail || cfg.user;
  return `"${name.replace(/"/g, '')}" <${address}>`;
}

function resolveLeadReceivers(eventType, cfg) {
  const leadSettings = cmsStore.getLeadSettings();
  const seen = new Set();
  const list = [];

  const pushEmail = (raw) => {
    String(raw || '').split(/[,;\n]+/).forEach(part => {
      const email = part.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
      const lower = email.toLowerCase();
      if (seen.has(lower)) return;
      seen.add(lower);
      list.push(email);
    });
  };

  // 1. Sending Verified Email is the default receiver for ALL forms unless turned off
  if (leadSettings.senderReceivesAll !== false && cfg && cfg.user) {
    pushEmail(cfg.user);
  }

  // 2. Per-form responsible person / team emails
  const fr = leadSettings.formReceivers || {};
  if (eventType === 'contact') {
    pushEmail(fr.contact);
  } else if (eventType === 'careers_job') {
    pushEmail(fr.careers_job);
  } else if (eventType === 'careers_internship') {
    pushEmail(fr.careers_internship);
  }

  // 3. Individual team member routing rules
  (leadSettings.recipients || []).forEach(r => {
    if (!r || r.active === false) return;
    if (eventType === 'contact' && r.contact === false) return;
    if (eventType === 'careers_job' && r.careers_job === false) return;
    if (eventType === 'careers_internship' && r.careers_internship === false) return;
    pushEmail(r.email);
  });

  // Safety fallback: never drop a lead if no receivers matched
  if (!list.length && cfg && cfg.user) pushEmail(cfg.user);
  return list.join(', ');
}

function buildThankYouContactHtml(leadSettings) {
  const phone = (leadSettings && leadSettings.thankYouContactNumber) ? leadSettings.thankYouContactNumber.trim() : '';
  if (!phone) return '';
  const caption = (leadSettings && leadSettings.thankYouContactCaption) ? leadSettings.thankYouContactCaption.trim() : 'For more details, contact';
  const telHref = 'tel:' + phone.replace(/[^+\d]/g, '');
  return `
    <div style="margin-top:18px;padding:12px 16px;background:#111;border:1px solid rgba(245,195,0,0.35);border-radius:8px;">
      <strong style="color:#f5c300;">${escapeHtml(caption)}:</strong>
      <a href="${escapeHtml(telHref)}" style="color:#ffffff;font-weight:700;text-decoration:none;margin-left:6px;">${escapeHtml(phone)}</a>
    </div>
  `;
}

async function sendContactEmails({ name, email, phone, company, service, message, budget }) {
  const cfg = getEffectiveSmtpConfig();
  if (!cfg.configured) {
    console.log('✦ [Notice] Contact inquiry saved (SMTP not configured):', { name, email, service, budget, phone });
    return { sent: false, reason: 'not_configured' };
  }

  const transporter = createTransporter(cfg);
  const leadSettings = cmsStore.getLeadSettings();
  const receiver = resolveLeadReceivers('contact', cfg) || cfg.user;
  const siteUrl = process.env.SITE_URL || 'https://cloutgency.com';

  try {
    // 1. Lead notification to team
    await transporter.sendMail({
      from: buildFromHeader(cfg, 'Leads'),
      to: receiver,
      replyTo: email,
      subject: `New Contact Lead: ${name} — ${service || 'General Inquiry'}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:#111;color:#f5c300;padding:20px 24px;border-radius:8px 8px 0 0">
            <h2 style="margin:0;font-size:20px">New Contact Form Submission</h2>
          </div>
          <div style="background:#1a1a1a;color:#fff;padding:24px;border-radius:0 0 8px 8px">
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:8px 0;color:#999;width:120px">Name</td><td style="padding:8px 0;color:#fff">${escapeHtml(name)}</td></tr>
              <tr><td style="padding:8px 0;color:#999">Email</td><td style="padding:8px 0;color:#fff"><a href="mailto:${escapeHtml(email)}" style="color:#f5c300">${escapeHtml(email)}</a></td></tr>
              <tr><td style="padding:8px 0;color:#999">Phone</td><td style="padding:8px 0;color:#fff">${escapeHtml(phone || '—')}</td></tr>
              <tr><td style="padding:8px 0;color:#999">Company</td><td style="padding:8px 0;color:#fff">${escapeHtml(company || '—')}</td></tr>
              <tr><td style="padding:8px 0;color:#999">Service</td><td style="padding:8px 0;color:#f5c300">${escapeHtml(service || '—')}</td></tr>
              <tr><td style="padding:8px 0;color:#999">Budget</td><td style="padding:8px 0;color:#fff">${escapeHtml(budget || '—')}</td></tr>
              <tr><td style="padding:8px 0;color:#999;vertical-align:top">Message</td><td style="padding:8px 0;color:#fff;line-height:1.6">${formatMessageHtml(message)}</td></tr>
            </table>
          </div>
        </div>
      `
    });

    // 2. Auto-reply confirmation to the enquirer
    if (cfg.autoReplyContact) {
      const subject = interpolateTemplate(cfg.contactReplySubject || 'We received your message — Cloutgency', { name, service: service || 'your inquiry' });
      const customBodyHtml = cfg.contactReplyMessage
        ? `<p>${formatMessageHtml(interpolateTemplate(cfg.contactReplyMessage, { name, service: service || 'your inquiry' }))}</p>`
        : `<p>Hi ${escapeHtml(name)},</p>
           <p>We've received your inquiry and will get back to you within <strong style="color:#f5c300">24 hours</strong>.</p>
           <p>In the meantime, feel free to check out our work at <a href="${escapeHtml(siteUrl)}/our-works" style="color:#f5c300">cloutgency.com</a>.</p>`;

      await transporter.sendMail({
        from: buildFromHeader(cfg),
        to: email,
        subject,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
            <div style="background:#111;color:#f5c300;padding:20px 24px;border-radius:8px 8px 0 0">
              <h2 style="margin:0;font-size:20px">Thanks for reaching out!</h2>
            </div>
            <div style="background:#1a1a1a;color:#fff;padding:24px;border-radius:0 0 8px 8px;line-height:1.7">
              ${customBodyHtml}
              ${buildThankYouContactHtml(leadSettings)}
              <p style="margin-top:24px">— Team ${escapeHtml(cfg.fromName || 'Cloutgency')}</p>
            </div>
          </div>
        `
      });
    }

    cmsStore.recordSmtpStatus({ ok: true, lastEvent: `Contact lead + auto-reply (${email})` });
    return { sent: true, source: cfg.source };
  } catch (err) {
    console.error('[SMTP Contact Error]', err.message);
    cmsStore.recordSmtpStatus({ ok: false, error: err.message, lastEvent: `Contact inquiry (${email})` });
    return { sent: false, error: err.message };
  }
}

async function sendCareerEmails({ name, email, phone, role, resume, portfolio, onsite, linkedin, message, formType }) {
  const cfg = getEffectiveSmtpConfig();
  if (!cfg.configured) {
    console.log('✦ [Notice] Career application saved (SMTP not configured):', { name, email, role, formType, resume, onsite });
    return { sent: false, reason: 'not_configured' };
  }

  const transporter = createTransporter(cfg);
  const leadSettings = cmsStore.getLeadSettings();
  const resolvedType = formType === 'careers_internship' ? 'careers_internship' : 'careers_job';
  const typeLabel = resolvedType === 'careers_internship' ? 'Internship Application' : 'Job Application';
  const receiver = resolveLeadReceivers(resolvedType, cfg) || cfg.user;
  const siteUrl = process.env.SITE_URL || 'https://cloutgency.com';

  try {
    // 1. Lead / Applicant notification to form-specific hiring team
    await transporter.sendMail({
      from: buildFromHeader(cfg, 'Careers'),
      to: receiver,
      replyTo: email,
      subject: `${typeLabel}: ${name} — ${role}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:#111;color:#f5c300;padding:20px 24px;border-radius:8px 8px 0 0">
            <h2 style="margin:0;font-size:20px">New ${escapeHtml(typeLabel)}</h2>
          </div>
          <div style="background:#1a1a1a;color:#fff;padding:24px;border-radius:0 0 8px 8px">
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:8px 0;color:#999;width:130px">Name</td><td style="padding:8px 0;color:#fff">${escapeHtml(name)}</td></tr>
              <tr><td style="padding:8px 0;color:#999">Email</td><td style="padding:8px 0;color:#fff"><a href="mailto:${escapeHtml(email)}" style="color:#f5c300">${escapeHtml(email)}</a></td></tr>
              <tr><td style="padding:8px 0;color:#999">Phone</td><td style="padding:8px 0;color:#fff">${escapeHtml(phone || '—')}</td></tr>
              <tr><td style="padding:8px 0;color:#999">Role</td><td style="padding:8px 0;color:#f5c300;font-weight:bold">${escapeHtml(role)}</td></tr>
              <tr><td style="padding:8px 0;color:#999">Onsite (Chennai)</td><td style="padding:8px 0;color:#fff">${escapeHtml(onsite || '—')}</td></tr>
              <tr><td style="padding:8px 0;color:#999">Resume Link</td><td style="padding:8px 0;color:#fff">${resume ? `<a href="${escapeHtml(resume)}" target="_blank" style="color:#f5c300">${escapeHtml(resume)}</a>` : '—'}</td></tr>
              <tr><td style="padding:8px 0;color:#999">Portfolio Link</td><td style="padding:8px 0;color:#fff">${portfolio ? `<a href="${escapeHtml(portfolio)}" target="_blank" style="color:#f5c300">${escapeHtml(portfolio)}</a>` : '—'}</td></tr>
              <tr><td style="padding:8px 0;color:#999">LinkedIn</td><td style="padding:8px 0;color:#fff">${linkedin ? `<a href="${escapeHtml(linkedin)}" target="_blank" style="color:#f5c300">${escapeHtml(linkedin)}</a>` : '—'}</td></tr>
              <tr><td style="padding:8px 0;color:#999;vertical-align:top">Cover Note</td><td style="padding:8px 0;color:#fff;line-height:1.6">${message ? formatMessageHtml(message) : '—'}</td></tr>
            </table>
          </div>
        </div>
      `
    });

    // 2. Auto-reply confirmation to applicant
    if (cfg.autoReplyCareers) {
      const subject = interpolateTemplate(cfg.careerReplySubject || 'Application received for {{role}} — Cloutgency', { name, role });
      const customBodyHtml = cfg.careerReplyMessage
        ? `<p>${formatMessageHtml(interpolateTemplate(cfg.careerReplyMessage, { name, role }))}</p>`
        : `<p>Hi ${escapeHtml(name)},</p>
           <p>Thank you for applying for <strong style="color:#f5c300">${escapeHtml(role)}</strong> at Cloutgency! Our hiring team has received your profile and will review it shortly.</p>
           <p>While we review your application, feel free to explore our latest work at <a href="${escapeHtml(siteUrl)}/our-works" style="color:#f5c300">cloutgency.com</a>.</p>`;

      await transporter.sendMail({
        from: buildFromHeader(cfg, 'Careers'),
        to: email,
        subject,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
            <div style="background:#111;color:#f5c300;padding:20px 24px;border-radius:8px 8px 0 0">
              <h2 style="margin:0;font-size:20px">Application Received</h2>
            </div>
            <div style="background:#1a1a1a;color:#fff;padding:24px;border-radius:0 0 8px 8px;line-height:1.7">
              ${customBodyHtml}
              ${buildThankYouContactHtml(leadSettings)}
              <p style="margin-top:24px">— Hiring Team, ${escapeHtml(cfg.fromName || 'Cloutgency')}</p>
            </div>
          </div>
        `
      });
    }

    cmsStore.recordSmtpStatus({ ok: true, lastEvent: `Career lead + auto-reply (${email})` });
    return { sent: true, source: cfg.source };
  } catch (err) {
    console.error('[SMTP Career Error]', err.message);
    cmsStore.recordSmtpStatus({ ok: false, error: err.message, lastEvent: `Career application (${email})` });
    return { sent: false, error: err.message };
  }
}

async function sendTestEmail({ to, draftConfig = null }) {
  const cfg = getEffectiveSmtpConfig(draftConfig);
  if (!cfg.configured) {
    throw new Error('Please provide both an SMTP email address and App Password before testing.');
  }

  const recipient = normalizeReceivers(to, cfg.leadReceiver || cfg.user);
  if (!recipient) {
    throw new Error('Please enter a valid recipient email address for the test email.');
  }

  const transporter = createTransporter(cfg);
  try {
    await transporter.verify();
    const info = await transporter.sendMail({
      from: buildFromHeader(cfg),
      to: recipient,
      subject: `SMTP Test Successful — ${cfg.fromName || 'Cloutgency'} CMS`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <div style="background:#111;color:#f5c300;padding:20px 24px;border-radius:8px 8px 0 0">
            <h2 style="margin:0;font-size:20px">✦ SMTP Configuration Verified</h2>
          </div>
          <div style="background:#1a1a1a;color:#fff;padding:24px;border-radius:0 0 8px 8px;line-height:1.7">
            <p>Your Cloutgency Executive CMS mailer is properly connected and ready to send:</p>
            <ul style="color:#ddd;padding-left:18px">
              <li>Instant <strong style="color:#f5c300">Contact Us leads</strong> to <code>${escapeHtml(resolveLeadReceivers('contact', cfg) || cfg.user)}</code></li>
              <li>Instant <strong style="color:#f5c300">Job Applications</strong> to <code>${escapeHtml(resolveLeadReceivers('careers_job', cfg) || cfg.user)}</code></li>
              <li>Instant <strong style="color:#f5c300">Internship Applications</strong> to <code>${escapeHtml(resolveLeadReceivers('careers_internship', cfg) || cfg.user)}</code></li>
              <li>Automated <strong style="color:#f5c300">confirmation emails</strong> to everyone who enquires or applies</li>
            </ul>
            <p style="font-size:12px;color:#888;margin-top:18px">
              Host: ${escapeHtml(cfg.host)}:${cfg.port} (${cfg.secure ? 'SSL/TLS' : 'STARTTLS'}) • Account: ${escapeHtml(cfg.user)}
            </p>
          </div>
        </div>
      `
    });
    cmsStore.recordSmtpStatus({ ok: true, lastEvent: `Test email sent to ${recipient}` });
    return { ok: true, messageId: info.messageId, to: recipient, host: cfg.host, port: cfg.port };
  } catch (err) {
    cmsStore.recordSmtpStatus({ ok: false, error: err.message, lastEvent: `Test email to ${recipient}` });
    throw err;
  }
}

module.exports = {
  getEffectiveSmtpConfig,
  resolveLeadReceivers,
  sendContactEmails,
  sendCareerEmails,
  sendTestEmail
};
