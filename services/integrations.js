'use strict';

const cmsStore = require('../db/cmsStore');
const { INTEGRATIONS_BY_ID } = require('../constants/integrationsCatalog');

function assertHttpUrl(raw, label = 'Webhook URL') {
  let parsed;
  try {
    parsed = new URL(String(raw || '').trim());
  } catch (e) {
    throw new Error(`${label} must be a valid URL starting with https:// or http://`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`${label} must use https:// or http://`);
  }
  return parsed.toString();
}

async function httpJson(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs || 10000);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch (_e) {}
    if (!res.ok) {
      const detail = (json && (json.message || json.error?.message || json.error)) || text.slice(0, 200);
      throw new Error(`HTTP ${res.status}: ${detail || res.statusText}`);
    }
    return { status: res.status, data: json, text };
  } finally {
    clearTimeout(timer);
  }
}

function resolveFields(appId, draftFields = null) {
  const def = INTEGRATIONS_BY_ID.get(appId);
  if (!def) throw new Error(`Unknown integration: ${appId}`);
  const stored = (cmsStore.getIntegrations()[appId] || {}).fields || {};
  const merged = { ...stored };

  if (draftFields && typeof draftFields === 'object') {
    for (const f of def.fields || []) {
      const has = Object.prototype.hasOwnProperty.call(draftFields, f.key);
      if (!has) continue;
      const val = String(draftFields[f.key] ?? '').trim();
      if (f.secret) {
        if (val.length > 0) merged[f.key] = val;
      } else {
        merged[f.key] = val;
      }
    }
  }
  return { def, fields: merged };
}

function formatLeadSummary(eventName, data) {
  const isContact = eventName === 'contact';
  const title = isContact ? 'New Contact Lead — Cloutgency' : `New Career Application — ${data.role || 'Open Role'}`;
  const lines = isContact
    ? [
        `Name: ${data.name || '—'}`,
        `Email: ${data.email || '—'}`,
        `Phone: ${data.phone || '—'}`,
        `Company: ${data.company || '—'}`,
        `Service: ${data.service || '—'}`,
        `Message: ${data.message || '—'}`
      ]
    : [
        `Name: ${data.name || '—'}`,
        `Email: ${data.email || '—'}`,
        `Phone: ${data.phone || '—'}`,
        `Role: ${data.role || '—'}`,
        `Onsite: ${data.onsite || '—'}`,
        `Resume: ${data.resume || '—'}`,
        `Portfolio: ${data.portfolio || '—'}`
      ];
  return { title, lines, text: `${title}\n${lines.join('\n')}` };
}

async function sendToDriver(appId, def, fields, eventName, data) {
  const summary = formatLeadSummary(eventName, data);
  const payload = {
    event: eventName,
    source: 'Cloutgency CMS',
    siteUrl: process.env.SITE_URL || 'https://cloutgency.com',
    timestamp: new Date().toISOString(),
    data
  };

  switch (def.driver) {
    case 'webhook': {
      const url = assertHttpUrl(fields.webhookUrl);
      const headers = { 'Content-Type': 'application/json' };
      if (fields.secretHeader) {
        headers['X-Webhook-Secret'] = fields.secretHeader;
        if (/^Bearer\s+/i.test(fields.secretHeader)) {
          headers['Authorization'] = fields.secretHeader;
        }
      }
      return httpJson(url, { method: 'POST', headers, body: JSON.stringify(payload) });
    }

    case 'slack': {
      const url = assertHttpUrl(fields.webhookUrl, 'Slack Webhook URL');
      return httpJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `*${summary.title}*`,
          blocks: [
            { type: 'header', text: { type: 'plain_text', text: summary.title.slice(0, 150) } },
            { type: 'section', text: { type: 'mrkdwn', text: summary.lines.map(l => `• ${l}`).join('\n') } }
          ]
        })
      });
    }

    case 'discord': {
      const url = assertHttpUrl(fields.webhookUrl, 'Discord Webhook URL');
      return httpJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'Cloutgency Leads',
          embeds: [{
            title: summary.title,
            description: summary.lines.join('\n').slice(0, 4000),
            color: 0xFFD700,
            timestamp: new Date().toISOString()
          }]
        })
      });
    }

    case 'teams': {
      const url = assertHttpUrl(fields.webhookUrl, 'Teams Webhook URL');
      return httpJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          '@type': 'MessageCard',
          '@context': 'http://schema.org/extensions',
          themeColor: 'FFD700',
          summary: summary.title,
          sections: [{ activityTitle: summary.title, text: summary.lines.join('  \n') }]
        })
      });
    }

    case 'telegram': {
      if (!fields.botToken || !fields.chatId) throw new Error('Bot Token and Chat ID are required.');
      return httpJson(`https://api.telegram.org/bot${encodeURIComponent(fields.botToken)}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: fields.chatId, text: summary.text })
      });
    }

    case 'pushover': {
      if (!fields.appToken || !fields.userKey) throw new Error('App Token and User Key are required.');
      return httpJson('https://api.pushover.net/1/messages.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: fields.appToken,
          user: fields.userKey,
          title: summary.title,
          message: summary.lines.join('\n')
        })
      });
    }

    case 'hubspot': {
      if (!fields.apiKey) throw new Error('HubSpot Private App Token is required.');
      const [firstname, ...rest] = String(data.name || '').trim().split(/\s+/);
      return httpJson('https://api.hubapi.com/crm/v3/objects/contacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${fields.apiKey}`
        },
        body: JSON.stringify({
          properties: {
            email: data.email || '',
            firstname: firstname || 'Lead',
            lastname: rest.join(' ') || '',
            phone: data.phone || '',
            company: data.company || ''
          }
        })
      });
    }

    case 'airtable': {
      if (!fields.apiKey || !fields.baseId || !fields.tableName) {
        throw new Error('Airtable Token, Base ID, and Table Name are required.');
      }
      const url = `https://api.airtable.com/v0/${encodeURIComponent(fields.baseId)}/${encodeURIComponent(fields.tableName)}`;
      return httpJson(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${fields.apiKey}`
        },
        body: JSON.stringify({
          records: [{
            fields: {
              Event: eventName,
              Name: data.name || '',
              Email: data.email || '',
              Phone: data.phone || '',
              Details: summary.lines.join(' | '),
              CreatedAt: new Date().toISOString()
            }
          }]
        })
      });
    }

    case 'notion': {
      if (!fields.apiKey || !fields.databaseId) throw new Error('Notion Token and Database ID are required.');
      return httpJson('https://api.notion.com/v1/pages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${fields.apiKey}`,
          'Notion-Version': '2022-06-28'
        },
        body: JSON.stringify({
          parent: { database_id: fields.databaseId },
          properties: {
            Name: { title: [{ text: { content: `${data.name || 'Lead'} (${eventName})` } }] }
          }
        })
      });
    }

    case 'whatsapp_cloud': {
      if (!fields.accessToken || !fields.phoneNumberId || !fields.recipientPhone) {
        throw new Error('Access Token, Phone Number ID, and Recipient Phone are required.');
      }
      const url = `https://graph.facebook.com/v19.0/${encodeURIComponent(fields.phoneNumberId)}/messages`;
      return httpJson(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${fields.accessToken}`
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: String(fields.recipientPhone).replace(/\D/g, ''),
          type: 'template',
          template: {
            name: fields.templateName || 'hello_world',
            language: { code: 'en_US' }
          }
        })
      });
    }

    case 'brevo': {
      if (!fields.apiKey) throw new Error('Brevo API Key is required.');
      const body = {
        email: data.email,
        attributes: { FIRSTNAME: data.name || '' },
        updateEnabled: true
      };
      if (fields.listId && /^\d+$/.test(fields.listId)) body.listIds = [Number(fields.listId)];
      return httpJson('https://api.brevo.com/v3/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'api-key': fields.apiKey },
        body: JSON.stringify(body)
      });
    }

    default:
      return null;
  }
}

async function dispatchLeadEvent(eventName, data) {
  const all = cmsStore.getIntegrations();
  const tasks = [];

  for (const [appId, entry] of Object.entries(all)) {
    if (!entry || !entry.connected || entry.enabled === false) continue;
    const def = INTEGRATIONS_BY_ID.get(appId);
    if (!def) continue;
    if (def.driver === 'script' || def.driver === 'config') continue;
    const events = Array.isArray(entry.events) ? entry.events : ['contact', 'careers'];
    if (!events.includes(eventName)) continue;

    tasks.push((async () => {
      try {
        await sendToDriver(appId, def, entry.fields || {}, eventName, data);
        cmsStore.recordIntegrationStatus(appId, { ok: true, event: eventName });
      } catch (err) {
        console.warn(`[Integration:${appId}] dispatch failed:`, err.message);
        cmsStore.recordIntegrationStatus(appId, { ok: false, error: err.message, event: eventName });
      }
    })());
  }

  if (tasks.length) {
    await Promise.allSettled(tasks);
  }
}

async function testIntegration(appId, draftFields = null) {
  const { def, fields } = resolveFields(appId, draftFields);

  for (const f of def.fields || []) {
    if (f.required && !fields[f.key]) {
      throw new Error(`${f.label} is required before testing ${def.name}.`);
    }
  }

  // Test real API / Webhook drivers
  const sampleLead = {
    name: 'Cloutgency Test Lead',
    email: 'test@cloutgency.com',
    phone: '+91 98765 43210',
    company: 'Cloutgency Studio',
    service: 'Branding & Digital Growth',
    message: 'Test event triggered from Cloutgency Executive CMS Integrations Marketplace.'
  };

  if (def.driver === 'openai') {
    await httpJson('https://api.openai.com/v1/models', {
      method: 'GET',
      headers: { Authorization: `Bearer ${fields.apiKey}` }
    });
    return { message: 'OpenAI API key authenticated successfully.' };
  }

  if (def.driver === 'anthropic') {
    await httpJson('https://api.anthropic.com/v1/models', {
      method: 'GET',
      headers: { 'x-api-key': fields.apiKey, 'anthropic-version': '2023-06-01' }
    });
    return { message: 'Anthropic Claude API key authenticated successfully.' };
  }

  if (def.driver === 'gemini') {
    await httpJson(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(fields.apiKey)}`, {
      method: 'GET'
    });
    return { message: 'Google Gemini API key authenticated successfully.' };
  }

  if (def.driver === 'resend') {
    await httpJson('https://api.resend.com/domains', {
      method: 'GET',
      headers: { Authorization: `Bearer ${fields.apiKey}` }
    });
    return { message: 'Resend API key verified successfully.' };
  }

  if (def.driver === 'script' || def.driver === 'config') {
    return { message: `${def.name} configuration format looks valid and ready.` };
  }

  await sendToDriver(appId, def, fields, 'contact', sampleLead);
  cmsStore.recordIntegrationStatus(appId, { ok: true, event: 'test' });
  return { message: `Test event delivered to ${def.name} successfully!` };
}

/**
 * Generates sanitized public-only <head> and <body> scripts from connected
 * analytics/chat/consent integrations. Secrets & webhooks are NEVER emitted.
 */
function getPublicSnippets() {
  const all = cmsStore.getIntegrations();
  const head = [];
  const body = [];

  for (const [appId, entry] of Object.entries(all)) {
    if (!entry || !entry.connected || entry.enabled === false) continue;
    const def = INTEGRATIONS_BY_ID.get(appId);
    if (!def || def.driver !== 'script') continue;
    const f = entry.fields || {};

    if (appId === 'ga4' && /^G-[A-Z0-9]+$/i.test(f.measurementId || '') && f.measurementId !== 'G-9P586QVTT9') {
      const id = f.measurementId.trim();
      head.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');</script>`);
    } else if (appId === 'gtm' && /^GTM-[A-Z0-9]+$/i.test(f.containerId || '') && f.containerId !== 'GTM-NCT3KQLV') {
      const id = f.containerId.trim();
      head.push(`<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');</script>`);
    } else if (appId === 'meta_pixel' && /^\d{8,20}$/.test(f.pixelId || '') && f.pixelId !== '1243906680941266') {
      const id = f.pixelId.trim();
      head.push(`<script>if(typeof fbq==='function'){fbq('init','${id}');fbq('track','PageView');}</script>`);
    } else if (appId === 'clarity' && /^[a-z0-9]{6,20}$/i.test(f.projectId || '')) {
      const id = f.projectId.trim();
      head.push(`<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${id}");</script>`);
    } else if (appId === 'hotjar' && /^\d{4,12}$/.test(f.siteId || '')) {
      const id = f.siteId.trim();
      head.push(`<script>(function(h,o,t,j,a,r){h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};h._hjSettings={hjid:${id},hjsv:6};a=o.getElementsByTagName('head')[0];r=o.createElement('script');r.async=1;r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;a.appendChild(r);})(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');</script>`);
    } else if (appId === 'linkedin_insight' && /^\d{4,15}$/.test(f.partnerId || '')) {
      const id = f.partnerId.trim();
      body.push(`<script>_linkedin_partner_id="${id}";window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push(_linkedin_partner_id);</script><script async src="https://snap.licdn.com/li.lms-analytics/insight.min.js"></script>`);
    } else if (appId === 'posthog' && /^phc_[a-zA-Z0-9_-]{8,80}$/.test(f.projectToken || '')) {
      const key = f.projectToken.trim();
      const host = /^https:\/\/[a-z0-9.-]+$/i.test(f.apiHost || '') ? f.apiHost.trim() : 'https://us.i.posthog.com';
      head.push(`<script>!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.async=!0,p.src=s.api_host+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures getActiveMatchingSurveys getSurveys onSessionId".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);posthog.init('${key}',{api_host:'${host}'});</script>`);
    } else if (appId === 'crisp' && /^[a-f0-9-]{20,60}$/i.test(f.websiteId || '')) {
      const id = f.websiteId.trim();
      body.push(`<script>window.$crisp=[];window.CRISP_WEBSITE_ID="${id}";(function(){d=document;s=d.createElement("script");s.src="https://client.crisp.chat/l.js";s.async=1;d.getElementsByTagName("head")[0].appendChild(s);})();</script>`);
    } else if (appId === 'tawk' && /^[a-z0-9]{10,40}$/i.test(f.propertyId || '') && /^[a-z0-9]{4,40}$/i.test(f.widgetId || '')) {
      const pid = f.propertyId.trim();
      const wid = f.widgetId.trim();
      body.push(`<script>var Tawk_API=Tawk_API||{},Tawk_LoadStart=new Date();(function(){var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];s1.async=true;s1.src='https://embed.tawk.to/${pid}/${wid}';s1.charset='UTF-8';s1.setAttribute('crossorigin','*');s0.parentNode.insertBefore(s1,s0);})();</script>`);
    } else if (appId === 'intercom' && /^[a-z0-9]{4,20}$/i.test(f.appId || '')) {
      const id = f.appId.trim();
      body.push(`<script>window.intercomSettings={api_base:"https://api-iam.intercom.io",app_id:"${id}"};</script><script>(function(){var w=window;var ic=w.Intercom;if(typeof ic==="function"){ic('reattach_activator');ic('update',w.intercomSettings);}else{var d=document;var i=function(){i.c(arguments);};i.q=[];i.c=function(args){i.q.push(args);};w.Intercom=i;var l=function(){var s=d.createElement('script');s.type='text/javascript';s.async=true;s.src='https://widget.intercom.io/widget/${id}';var x=d.getElementsByTagName('script')[0];x.parentNode.insertBefore(s,x);};if(document.readyState==='complete'){l();}else if(w.attachEvent){w.attachEvent('onload',l);}else{w.addEventListener('load',l,false);}}})();</script>`);
    } else if (appId === 'cookieyes' && /^[a-z0-9]{16,64}$/i.test(f.scriptId || '')) {
      const id = f.scriptId.trim();
      head.push(`<script id="cookieyes" type="text/javascript" src="https://cdn-cookieyes.com/client_data/${id}/script.js"></script>`);
    }
  }

  return {
    head: head.join('\n'),
    body: body.join('\n')
  };
}

module.exports = {
  dispatchLeadEvent,
  testIntegration,
  getPublicSnippets
};
