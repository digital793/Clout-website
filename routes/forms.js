'use strict';

const express    = require('express');
const { getPool } = require('../db');
const cmsStore   = require('../db/cmsStore');
const mailer     = require('../services/mailer');
const integrationsService = require('../services/integrations');
const router     = express.Router();

// ─── Simple sanitize ─────────────────────────────────────────────────────────
function sanitize(str = '') {
  return String(str).replace(/[<>]/g, '').trim().substring(0, 2000);
}

// ─── Contact Form ────────────────────────────────────────────────────────────
router.post('/contact', async (req, res) => {
  try {
    const { name, email, phone, company, service, message, budget } = req.body;

    // Basic validation
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: 'Name, email and message are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }

    const clean = {
      name: sanitize(name),
      email: sanitize(email),
      phone: sanitize(phone),
      company: sanitize(company),
      service: sanitize(service),
      message: sanitize(message),
      budget: sanitize(budget)
    };

    // 1. Save to Database & CMS Store
    try {
      await cmsStore.addSubmission('contact', clean);

      const pool = getPool();
      if (pool) {
        try {
          await pool.query(
            `INSERT INTO contact_submissions (name, email, phone, company, service, budget, message) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [clean.name, clean.email, clean.phone, clean.company, clean.service, clean.budget, clean.message]
          );
        } catch (colErr) {
          await pool.query(
            `INSERT INTO contact_submissions (name, email, phone, company, service, message) VALUES (?, ?, ?, ?, ?, ?)`,
            [clean.name, clean.email, clean.phone, clean.company, clean.service, clean.message]
          );
        }
      }
    } catch (dbErr) {
      console.warn('[DB Contact Log Notice]', dbErr.message);
    }

    // 2. Send Lead Email & Auto-Reply + Dispatch Connected Integrations in parallel
    await Promise.allSettled([
      mailer.sendContactEmails(clean),
      integrationsService.dispatchLeadEvent('contact', clean)
    ]);

    const leadSettings = cmsStore.getLeadSettings();
    return res.json({
      success: true,
      message: leadSettings.contactSuccessMessage,
      thankYouContact: leadSettings.thankYouContactNumber
        ? { caption: leadSettings.thankYouContactCaption, phone: leadSettings.thankYouContactNumber }
        : null
    });

  } catch (err) {
    console.error('[Contact Form Error]', err.message);
    return res.status(500).json({ success: false, error: 'Failed to send message. Please try again or email us directly at hello@cloutgency.com' });
  }
});

// ─── Career Application ───────────────────────────────────────────────────────
router.post('/apply', async (req, res) => {
  try {
    const { name, email, phone, role, resume, portfolio, onsite, linkedin, message, formType } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({ success: false, error: 'Name, email and role are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }

    const cleanRole = sanitize(role);
    const referer = String(req.headers.referer || '');
    const resolvedFormType = (
      formType === 'careers_internship' ||
      /\bintern(ship)?\b/i.test(cleanRole) ||
      /internship|-intern/i.test(referer)
    ) ? 'careers_internship' : 'careers_job';

    const clean = {
      formType: resolvedFormType,
      name: sanitize(name),
      email: sanitize(email),
      phone: sanitize(phone),
      role: cleanRole,
      resume: sanitize(resume),
      portfolio: sanitize(portfolio),
      onsite: sanitize(onsite),
      linkedin: sanitize(linkedin),
      message: sanitize(message)
    };

    // 1. Save to Database & CMS Store
    try {
      await cmsStore.addSubmission('careers', clean);

      const pool = getPool();
      if (pool) {
        try {
          await pool.query(
            `INSERT INTO career_applications (name, email, phone, role, portfolio, linkedin, message, resume, onsite) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [clean.name, clean.email, clean.phone, clean.role, clean.portfolio, clean.linkedin, clean.message, clean.resume, clean.onsite]
          );
        } catch (colErr) {
          // Fallback if resume/onsite columns are not in SQL schema yet
          await pool.query(
            `INSERT INTO career_applications (name, email, phone, role, portfolio, linkedin, message) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [clean.name, clean.email, clean.phone, clean.role, clean.portfolio || clean.resume, clean.linkedin, clean.message]
          );
        }
      }
    } catch (dbErr) {
      console.warn('[DB Apply Log Notice]', dbErr.message);
    }

    // 2. Send Hiring Lead Email & Applicant Confirmation Auto-Reply + Dispatch Connected Integrations
    await Promise.allSettled([
      mailer.sendCareerEmails(clean),
      integrationsService.dispatchLeadEvent('careers', clean)
    ]);

    const leadSettings = cmsStore.getLeadSettings();
    return res.json({
      success: true,
      message: leadSettings.careerSuccessMessage,
      thankYouContact: leadSettings.thankYouContactNumber
        ? { caption: leadSettings.thankYouContactCaption, phone: leadSettings.thankYouContactNumber }
        : null
    });

  } catch (err) {
    console.error('[Apply Form Error]', err.message);
    return res.status(500).json({ success: false, error: 'Failed to submit application. Please try again.' });
  }
});

// ─── Secret Santa Wishlist Form ──────────────────────────────────────────────
router.post('/secret-santa', async (req, res) => {
  try {
    const santaSettings = cmsStore.getSecretSantaSettings();
    if (!santaSettings.enabled) {
      return res.status(403).json({
        success: false,
        error: santaSettings.closedMessage || 'Secret Santa wishlist submissions are currently closed.'
      });
    }

    const { name, email, wishlist } = req.body || {};
    if (!name || !email || !wishlist) {
      return res.status(400).json({ success: false, error: 'Name, email, and wishlist are required.' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@cloutgency\.com$/i.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Only official @cloutgency.com email addresses are allowed to participate.'
      });
    }

    const clean = {
      name: sanitize(name),
      email: sanitize(normalizedEmail),
      wishlist: sanitize(wishlist)
    };

    const entry = await cmsStore.addSecretSantaEntry(clean);
    return res.json({
      success: true,
      message: 'Your Secret Santa wishlist has been saved! Happy gifting!',
      data: { id: entry.id, name: entry.name }
    });
  } catch (err) {
    console.error('[Secret Santa Form Error]', err.message);
    return res.status(500).json({ success: false, error: 'Failed to submit your wishlist. Please try again.' });
  }
});

module.exports = router;
