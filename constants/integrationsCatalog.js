'use strict';

/**
 * Cloutgency Integrations Marketplace Catalog
 * Defines categories, marketplace apps, field schemas, and runtime driver types.
 * Note: Secrets, API keys, and webhook URLs are stored server-side only.
 */

const CATEGORIES = [
  { id: 'automation', label: 'Automation' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'crm', label: 'CRM & Sales' },
  { id: 'scheduling', label: 'Scheduling' },
  { id: 'ai', label: 'AI Models' },
  { id: 'whatsapp', label: 'WhatsApp & Messaging' },
  { id: 'analytics', label: 'Analytics & Pixels' },
  { id: 'chat', label: 'Live Chat & Support' },
  { id: 'email', label: 'Email & Marketing' },
  { id: 'consent', label: 'Forms & Consent' },
  { id: 'payments', label: 'Payments & Billing' }
];

const webhookFields = (urlPlaceholder = 'https://hooks.example.com/catch/...') => ([
  { key: 'webhookUrl', label: 'Webhook URL', type: 'url', required: true, secret: true, placeholder: urlPlaceholder, help: 'Server-side POST target for incoming contact & career lead payloads.' },
  { key: 'secretHeader', label: 'Signing / Auth Header Value (Optional)', type: 'password', required: false, secret: true, placeholder: 'Optional Bearer token or X-Webhook-Secret' }
]);

const apiKeyFields = (placeholder = 'sk-...') => ([
  { key: 'apiKey', label: 'API Key / Secret Token', type: 'password', required: true, secret: true, placeholder },
  { key: 'notes', label: 'Workspace / Project Note (Optional)', type: 'text', required: false, secret: false, placeholder: 'e.g. Production workspace' }
]);

const INTEGRATIONS = [
  // ─── Automation (10) ───────────────────────────────────────────────────────
  {
    id: 'zapier',
    name: 'Zapier',
    category: 'automation',
    kind: 'Webhook',
    driver: 'webhook',
    popular: true,
    color: '#FF4A00',
    badge: 'Z',
    description: 'Send every contact inquiry and career application to 7,000+ apps — CRMs, Sheets, email, Slack.',
    fields: webhookFields('https://hooks.zapier.com/hooks/catch/...')
  },
  {
    id: 'make',
    name: 'Make',
    category: 'automation',
    kind: 'Webhook',
    driver: 'webhook',
    popular: true,
    color: '#6D00CC',
    badge: 'M',
    description: 'Visual automation scenarios triggered automatically by new leads and job applications.',
    fields: webhookFields('https://hook.eu2.make.com/...')
  },
  {
    id: 'n8n',
    name: 'n8n',
    category: 'automation',
    kind: 'Webhook',
    driver: 'webhook',
    popular: true,
    color: '#EA4B71',
    badge: 'n8n',
    description: 'Open-source workflow automation — self-hosted or cloud webhook pipelines.',
    fields: webhookFields('https://your-n8n-instance.com/webhook/...')
  },
  {
    id: 'pabbly',
    name: 'Pabbly Connect',
    category: 'automation',
    kind: 'Webhook',
    driver: 'webhook',
    popular: true,
    color: '#00A878',
    badge: 'P',
    description: 'Low-cost automation popular in India — route agency leads and applications anywhere.',
    fields: webhookFields('https://connect.pabbly.com/workflow/sendwebhookdata/...')
  },
  {
    id: 'pipedream',
    name: 'Pipedream',
    category: 'automation',
    kind: 'Webhook',
    driver: 'webhook',
    popular: false,
    color: '#20C997',
    badge: 'PD',
    description: 'Code-level workflows triggered instantly by an HTTP webhook event.',
    fields: webhookFields('https://eo....m.pipedream.net')
  },
  {
    id: 'integrately',
    name: 'Integrately',
    category: 'automation',
    kind: 'Webhook',
    driver: 'webhook',
    popular: false,
    color: '#FF6B35',
    badge: 'IN',
    description: 'One-click automations triggered by a real-time lead webhook.',
    fields: webhookFields('https://webhooks.integrately.com/a/...')
  },
  {
    id: 'activepieces',
    name: 'Activepieces',
    category: 'automation',
    kind: 'Webhook',
    driver: 'webhook',
    popular: false,
    color: '#6E41E2',
    badge: 'AP',
    description: 'Open-source no-code automation builder with instant webhook triggers.',
    fields: webhookFields('https://cloud.activepieces.com/api/v1/webhooks/...')
  },
  {
    id: 'ifttt',
    name: 'IFTTT',
    category: 'automation',
    kind: 'Webhook',
    driver: 'webhook',
    popular: false,
    color: '#111111',
    badge: 'IF',
    description: 'Connect website form events to lightweight applets and mobile alerts.',
    fields: webhookFields('https://maker.ifttt.com/trigger/cloutgency_lead/json/with/key/...')
  },
  {
    id: 'relay',
    name: 'Relay.app',
    category: 'automation',
    kind: 'Webhook',
    driver: 'webhook',
    popular: false,
    color: '#4F46E5',
    badge: 'RL',
    description: 'AI-assisted human-in-the-loop workflows for inbound client leads.',
    fields: webhookFields('https://hook.relay.app/api/v1/playbook/...')
  },
  {
    id: 'custom_webhook',
    name: 'Custom Webhook',
    category: 'automation',
    kind: 'HTTP POST',
    driver: 'webhook',
    popular: false,
    color: '#F5C300',
    badge: '{}',
    description: 'Send signed JSON lead payloads to any internal backend, ERP, or custom endpoint.',
    fields: webhookFields('https://api.yourdomain.com/webhooks/cloutgency')
  },

  // ─── Notifications (5) ─────────────────────────────────────────────────────
  {
    id: 'slack',
    name: 'Slack',
    category: 'notifications',
    kind: 'Incoming Webhook',
    driver: 'slack',
    popular: true,
    color: '#4A154B',
    badge: '#',
    description: 'Post rich real-time lead and career alerts directly into your team Slack channel.',
    fields: [
      { key: 'webhookUrl', label: 'Slack Incoming Webhook URL', type: 'url', required: true, secret: true, placeholder: 'https://hooks.slack.com/services/T000/B000/XXXX' },
      { key: 'channelLabel', label: 'Channel Name (Reference)', type: 'text', required: false, secret: false, placeholder: '#new-leads' }
    ]
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'notifications',
    kind: 'Channel Webhook',
    driver: 'discord',
    popular: true,
    color: '#5865F2',
    badge: 'DC',
    description: 'Deliver formatted gold-accented lead embeds to a private Discord server channel.',
    fields: [
      { key: 'webhookUrl', label: 'Discord Webhook URL', type: 'url', required: true, secret: true, placeholder: 'https://discord.com/api/webhooks/...' }
    ]
  },
  {
    id: 'microsoft_teams',
    name: 'Microsoft Teams',
    category: 'notifications',
    kind: 'Incoming Webhook',
    driver: 'teams',
    popular: false,
    color: '#6264A7',
    badge: 'T',
    description: 'Notify sales & hiring teams inside Microsoft Teams channels automatically.',
    fields: [
      { key: 'webhookUrl', label: 'Teams Workflow / Connector Webhook URL', type: 'url', required: true, secret: true, placeholder: 'https://outlook.office.com/webhook/...' }
    ]
  },
  {
    id: 'telegram',
    name: 'Telegram Bot',
    category: 'notifications',
    kind: 'Bot API',
    driver: 'telegram',
    popular: true,
    color: '#229ED9',
    badge: 'TG',
    description: 'Receive instant lead notifications on mobile or desktop via a Telegram bot.',
    fields: [
      { key: 'botToken', label: 'Bot Token (from @BotFather)', type: 'password', required: true, secret: true, placeholder: '123456789:ABCdef...' },
      { key: 'chatId', label: 'Target Chat / Group ID', type: 'text', required: true, secret: false, placeholder: '-1001234567890' }
    ]
  },
  {
    id: 'pushover',
    name: 'Pushover',
    category: 'notifications',
    kind: 'Push API',
    driver: 'pushover',
    popular: false,
    color: '#249DF1',
    badge: 'PO',
    description: 'Send high-priority instant push notifications to iOS & Android devices.',
    fields: [
      { key: 'appToken', label: 'Application API Token', type: 'password', required: true, secret: true, placeholder: 'azGDORePK8gMaC0QOYAMyEEuzJnyUi' },
      { key: 'userKey', label: 'User / Group Key', type: 'password', required: true, secret: true, placeholder: 'uQiRzpo4DXghDmr9QzzfQu27cmVRsG' }
    ]
  },

  // ─── CRM & Sales (12) ──────────────────────────────────────────────────────
  {
    id: 'hubspot',
    name: 'HubSpot',
    category: 'crm',
    kind: 'CRM API / Portal',
    driver: 'hubspot',
    popular: true,
    color: '#FF7A59',
    badge: 'HS',
    description: 'Create/update HubSpot contacts on form leads and sync your HubSpot Portal ID.',
    fields: [
      { key: 'apiKey', label: 'Private App Access Token', type: 'password', required: true, secret: true, placeholder: 'pat-na1-...' },
      { key: 'portalId', label: 'HubSpot Portal ID (Optional)', type: 'text', required: false, secret: false, placeholder: '246241034' }
    ]
  },
  {
    id: 'zoho_crm',
    name: 'Zoho CRM',
    category: 'crm',
    kind: 'Webhook / Flow',
    driver: 'webhook',
    popular: true,
    color: '#E42527',
    badge: 'Z',
    description: 'Push inbound agency inquiries directly into Zoho CRM Leads via Zoho Flow / webhook.',
    fields: webhookFields('https://flow.zoho.in/.../webhook')
  },
  {
    id: 'gohighlevel',
    name: 'GoHighLevel',
    category: 'crm',
    kind: 'Inbound Webhook',
    driver: 'webhook',
    popular: true,
    color: '#1A73E8',
    badge: 'GHL',
    description: 'Trigger HighLevel pipelines, SMS follow-ups, and CRM opportunities automatically.',
    fields: webhookFields('https://services.leadconnectorhq.com/hooks/...')
  },
  {
    id: 'pipedrive',
    name: 'Pipedrive',
    category: 'crm',
    kind: 'CRM Webhook / API',
    driver: 'webhook',
    popular: false,
    color: '#017737',
    badge: 'PD',
    description: 'Route qualified leads into Pipedrive deals and sales pipelines.',
    fields: webhookFields('https://api.pipedrive.com/v1/...')
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    category: 'crm',
    kind: 'Webhook / Flow',
    driver: 'webhook',
    popular: false,
    color: '#00A1E0',
    badge: 'SF',
    description: 'Sync enterprise leads to Salesforce objects via Connected App or webhook relay.',
    fields: webhookFields('https://your-instance.my.salesforce.com/services/apexrest/...')
  },
  {
    id: 'airtable',
    name: 'Airtable',
    category: 'crm',
    kind: 'REST API',
    driver: 'airtable',
    popular: true,
    color: '#FCB400',
    badge: 'AT',
    description: 'Append every new contact inquiry or candidate application directly to an Airtable base.',
    fields: [
      { key: 'apiKey', label: 'Personal Access Token', type: 'password', required: true, secret: true, placeholder: 'pat...' },
      { key: 'baseId', label: 'Base ID', type: 'text', required: true, secret: false, placeholder: 'appXXXXXXXXXXXXXX' },
      { key: 'tableName', label: 'Table Name', type: 'text', required: true, secret: false, placeholder: 'Leads' }
    ]
  },
  {
    id: 'google_sheets',
    name: 'Google Sheets',
    category: 'crm',
    kind: 'Apps Script / Webhook',
    driver: 'webhook',
    popular: true,
    color: '#0F9D58',
    badge: 'GS',
    description: 'Log every inquiry and applicant row into a shared Google Sheet via Apps Script Web App.',
    fields: webhookFields('https://script.google.com/macros/s/.../exec')
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'crm',
    kind: 'Database API',
    driver: 'notion',
    popular: true,
    color: '#191919',
    badge: 'N',
    description: 'Create structured lead or hiring pages inside a Notion CRM database.',
    fields: [
      { key: 'apiKey', label: 'Internal Integration Token', type: 'password', required: true, secret: true, placeholder: 'ntn_... or secret_...' },
      { key: 'databaseId', label: 'Database ID', type: 'text', required: true, secret: false, placeholder: '32-char Notion database ID' }
    ]
  },
  {
    id: 'freshsales',
    name: 'Freshsales',
    category: 'crm',
    kind: 'Webhook / CRM',
    driver: 'webhook',
    popular: false,
    color: '#25C16F',
    badge: 'FS',
    description: 'Capture agency prospects into Freshworks CRM workflows.',
    fields: webhookFields('https://yourdomain.myfreshworks.com/crm/sales/api/...')
  },
  {
    id: 'monday',
    name: 'monday.com',
    category: 'crm',
    kind: 'Webhook',
    driver: 'webhook',
    popular: false,
    color: '#FF3D57',
    badge: 'MO',
    description: 'Turn incoming briefs and applications into monday.com board items.',
    fields: webhookFields('https://api.monday.com/v2/webhooks/...')
  },
  {
    id: 'clickup',
    name: 'ClickUp',
    category: 'crm',
    kind: 'Webhook / Automation',
    driver: 'webhook',
    popular: false,
    color: '#7B68EE',
    badge: 'CU',
    description: 'Create client onboarding tasks or hiring review tasks automatically.',
    fields: webhookFields('https://hooks.clickup.com/...')
  },
  {
    id: 'leadsquared',
    name: 'LeadSquared',
    category: 'crm',
    kind: 'Webhook',
    driver: 'webhook',
    popular: false,
    color: '#0B5FFF',
    badge: 'LS',
    description: 'High-velocity CRM capture for Indian marketing and sales funnels.',
    fields: webhookFields('https://api-in21.leadsquared.com/v2/...')
  },

  // ─── Scheduling (5) ────────────────────────────────────────────────────────
  {
    id: 'calendly',
    name: 'Calendly',
    category: 'scheduling',
    kind: 'Booking Link / Key',
    driver: 'config',
    popular: true,
    color: '#006BFF',
    badge: 'CL',
    description: 'Connect your discovery call scheduling link and optional Calendly API token.',
    fields: [
      { key: 'bookingUrl', label: 'Calendly Scheduling URL', type: 'url', required: true, secret: false, placeholder: 'https://calendly.com/cloutgency/discovery' },
      { key: 'apiKey', label: 'Personal Access Token (Optional)', type: 'password', required: false, secret: true, placeholder: 'eyJraWQiOi...' }
    ]
  },
  {
    id: 'cal_com',
    name: 'Cal.com',
    category: 'scheduling',
    kind: 'Booking / Webhook',
    driver: 'config',
    popular: true,
    color: '#111827',
    badge: 'Cal',
    description: 'Open-source scheduling for strategy calls and candidate interviews.',
    fields: [
      { key: 'bookingUrl', label: 'Cal.com Booking Link', type: 'url', required: true, secret: false, placeholder: 'https://cal.com/cloutgency/30min' },
      { key: 'apiKey', label: 'API Key (Optional)', type: 'password', required: false, secret: true, placeholder: 'cal_live_...' }
    ]
  },
  {
    id: 'google_calendar',
    name: 'Google Calendar',
    category: 'scheduling',
    kind: 'Appointment Schedule',
    driver: 'config',
    popular: false,
    color: '#4285F4',
    badge: 'GC',
    description: 'Link Google Calendar Appointment Schedule URL for direct client bookings.',
    fields: [
      { key: 'bookingUrl', label: 'Appointment Schedule URL', type: 'url', required: true, secret: false, placeholder: 'https://calendar.app.google/...' }
    ]
  },
  {
    id: 'tidycal',
    name: 'TidyCal',
    category: 'scheduling',
    kind: 'Booking Link',
    driver: 'config',
    popular: false,
    color: '#1E88E5',
    badge: 'TC',
    description: 'Simple calendar booking links for consultation and review sessions.',
    fields: [
      { key: 'bookingUrl', label: 'TidyCal Link', type: 'url', required: true, secret: false, placeholder: 'https://tidycal.com/cloutgency' }
    ]
  },
  {
    id: 'acuity',
    name: 'Acuity Scheduling',
    category: 'scheduling',
    kind: 'Booking / API',
    driver: 'config',
    popular: false,
    color: '#0D47A1',
    badge: 'AC',
    description: 'Automated intake forms and appointment scheduling.',
    fields: [
      { key: 'bookingUrl', label: 'Scheduling Page URL', type: 'url', required: true, secret: false, placeholder: 'https://app.acuityscheduling.com/schedule.php?owner=...' },
      { key: 'apiKey', label: 'API Key (Optional)', type: 'password', required: false, secret: true, placeholder: 'Acuity API key' }
    ]
  },

  // ─── AI Models (9) ─────────────────────────────────────────────────────────
  {
    id: 'openai',
    name: 'OpenAI',
    category: 'ai',
    kind: 'AI API',
    driver: 'openai',
    popular: true,
    color: '#10A37F',
    badge: 'AI',
    description: 'Connect GPT models for AI copywriting, lead qualification, and CMS drafting.',
    fields: [
      { key: 'apiKey', label: 'OpenAI API Key', type: 'password', required: true, secret: true, placeholder: 'sk-proj-...' },
      { key: 'model', label: 'Default Model', type: 'text', required: false, secret: false, placeholder: 'gpt-4o-mini' }
    ]
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    category: 'ai',
    kind: 'AI API',
    driver: 'anthropic',
    popular: true,
    color: '#D97757',
    badge: 'C',
    description: 'Connect Claude API for long-form blog synthesis, SEO briefs, and analysis.',
    fields: [
      { key: 'apiKey', label: 'Anthropic API Key', type: 'password', required: true, secret: true, placeholder: 'sk-ant-...' },
      { key: 'model', label: 'Default Model', type: 'text', required: false, secret: false, placeholder: 'claude-sonnet-4-20250514' }
    ]
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    category: 'ai',
    kind: 'AI API',
    driver: 'gemini',
    popular: true,
    color: '#4285F4',
    badge: 'G',
    description: 'Google AI Studio / Gemini API key for multimodal content and prompt workflows.',
    fields: [
      { key: 'apiKey', label: 'Gemini API Key', type: 'password', required: true, secret: true, placeholder: 'AIzaSy...' },
      { key: 'model', label: 'Default Model', type: 'text', required: false, secret: false, placeholder: 'gemini-2.5-flash' }
    ]
  },
  {
    id: 'groq',
    name: 'Groq',
    category: 'ai',
    kind: 'Fast Inference API',
    driver: 'config',
    popular: false,
    color: '#F55036',
    badge: 'GQ',
    description: 'Ultra-low latency LLM inference for instant classification and routing.',
    fields: apiKeyFields('gsk_...')
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    category: 'ai',
    kind: 'Search AI API',
    driver: 'config',
    popular: false,
    color: '#20808D',
    badge: 'PX',
    description: 'Web-grounded AI research for competitor insights and blog citations.',
    fields: apiKeyFields('pplx-...')
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    category: 'ai',
    kind: 'Multi-Model API',
    driver: 'config',
    popular: false,
    color: '#6366F1',
    badge: 'OR',
    description: 'Unified gateway to 200+ frontier and open-weight models via one key.',
    fields: apiKeyFields('sk-or-v1-...')
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    category: 'ai',
    kind: 'AI API',
    driver: 'config',
    popular: false,
    color: '#FF7000',
    badge: 'MI',
    description: 'European frontier AI models for structured JSON extraction and copy.',
    fields: apiKeyFields('Mistral API key')
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    category: 'ai',
    kind: 'Voice AI API',
    driver: 'config',
    popular: false,
    color: '#111111',
    badge: '11',
    description: 'AI voiceovers and audio narration for agency reels and case studies.',
    fields: apiKeyFields('xi-api-key')
  },
  {
    id: 'replicate',
    name: 'Replicate',
    category: 'ai',
    kind: 'Media AI API',
    driver: 'config',
    popular: false,
    color: '#262626',
    badge: 'RP',
    description: 'Run image, video, and upscaling models via cloud API.',
    fields: apiKeyFields('r8_...')
  },

  // ─── WhatsApp & Messaging (6) ──────────────────────────────────────────────
  {
    id: 'whatsapp_cloud',
    name: 'WhatsApp Cloud API',
    category: 'whatsapp',
    kind: 'Meta Cloud API',
    driver: 'whatsapp_cloud',
    popular: true,
    color: '#25D366',
    badge: 'WA',
    description: 'Official Meta WhatsApp Business API to send automated template alerts on new leads.',
    fields: [
      { key: 'accessToken', label: 'Permanent Access Token', type: 'password', required: true, secret: true, placeholder: 'EAAG...' },
      { key: 'phoneNumberId', label: 'Phone Number ID', type: 'text', required: true, secret: false, placeholder: '104928371928374' },
      { key: 'recipientPhone', label: 'Alert Recipient WhatsApp (with country code)', type: 'text', required: true, secret: false, placeholder: '917418485333' },
      { key: 'templateName', label: 'Approved Template Name', type: 'text', required: false, secret: false, placeholder: 'hello_world' }
    ]
  },
  {
    id: 'gallabox',
    name: 'Gallabox',
    category: 'whatsapp',
    kind: 'WhatsApp Widget & API',
    driver: 'webhook',
    popular: true,
    color: '#00C48C',
    badge: 'GB',
    description: 'WhatsApp automation & chat widget (active widget ID can also be linked to workflows).',
    fields: [
      { key: 'webhookUrl', label: 'Gallabox Bot / Campaign Webhook URL', type: 'url', required: true, secret: true, placeholder: 'https://server.gallabox.com/...' },
      { key: 'apiKey', label: 'API Key (Optional)', type: 'password', required: false, secret: true, placeholder: 'Gallabox API Key' }
    ]
  },
  {
    id: 'interakt',
    name: 'Interakt',
    category: 'whatsapp',
    kind: 'WhatsApp API',
    driver: 'webhook',
    popular: false,
    color: '#19B26B',
    badge: 'IK',
    description: 'WhatsApp CRM & broadcast notifications popular for D2C and Indian agencies.',
    fields: webhookFields('https://api.interakt.ai/v1/public/message/')
  },
  {
    id: 'wati',
    name: 'Wati',
    category: 'whatsapp',
    kind: 'WhatsApp Team Inbox',
    driver: 'webhook',
    popular: false,
    color: '#00E785',
    badge: 'WT',
    description: 'Shared WhatsApp team inbox and automated lead qualification flows.',
    fields: webhookFields('https://live-mt-server.wati.io/...')
  },
  {
    id: 'aisensy',
    name: 'AiSensy',
    category: 'whatsapp',
    kind: 'WhatsApp Campaigns',
    driver: 'webhook',
    popular: false,
    color: '#25D366',
    badge: 'AS',
    description: 'Trigger WhatsApp API notifications and drip follow-ups on form submits.',
    fields: webhookFields('https://backend.aisensy.com/campaign/t1/api/v2')
  },
  {
    id: 'twilio',
    name: 'Twilio SMS / WhatsApp',
    category: 'whatsapp',
    kind: 'Messaging API',
    driver: 'config',
    popular: false,
    color: '#F22F46',
    badge: 'TW',
    description: 'Programmable SMS and WhatsApp alerts via Twilio credentials.',
    fields: [
      { key: 'accountSid', label: 'Account SID', type: 'text', required: true, secret: false, placeholder: 'AC...' },
      { key: 'authToken', label: 'Auth Token', type: 'password', required: true, secret: true, placeholder: 'Twilio Auth Token' },
      { key: 'fromNumber', label: 'From Number', type: 'text', required: false, secret: false, placeholder: '+14155238886' }
    ]
  },

  // ─── Analytics & Pixels (7) ────────────────────────────────────────────────
  {
    id: 'ga4',
    name: 'Google Analytics 4',
    category: 'analytics',
    kind: 'Tracking Script',
    driver: 'script',
    popular: true,
    color: '#E37400',
    badge: 'GA',
    description: 'Measure traffic, engagement, and conversions via GA4 Measurement ID (G-9P586QVTT9 active in template).',
    fields: [
      { key: 'measurementId', label: 'GA4 Measurement ID', type: 'text', required: true, secret: false, placeholder: 'G-XXXXXXXXXX' }
    ]
  },
  {
    id: 'gtm',
    name: 'Google Tag Manager',
    category: 'analytics',
    kind: 'Container Script',
    driver: 'script',
    popular: true,
    color: '#246FDB',
    badge: 'GTM',
    description: 'Manage tags and conversion pixels via GTM Container ID (GTM-NCT3KQLV active in template).',
    fields: [
      { key: 'containerId', label: 'GTM Container ID', type: 'text', required: true, secret: false, placeholder: 'GTM-XXXXXXX' }
    ]
  },
  {
    id: 'meta_pixel',
    name: 'Meta Pixel',
    category: 'analytics',
    kind: 'Ad Pixel',
    driver: 'script',
    popular: true,
    color: '#0866FF',
    badge: 'FB',
    description: 'Track Instagram & Facebook ad conversions (1243906680941266 active in template; add extra or CAPI token).',
    fields: [
      { key: 'pixelId', label: 'Meta Pixel ID', type: 'text', required: true, secret: false, placeholder: '1243906680941266' },
      { key: 'capiToken', label: 'Conversions API Token (Optional)', type: 'password', required: false, secret: true, placeholder: 'EAAG...' }
    ]
  },
  {
    id: 'clarity',
    name: 'Microsoft Clarity',
    category: 'analytics',
    kind: 'Heatmaps & Replay',
    driver: 'script',
    popular: true,
    color: '#0078D4',
    badge: 'MC',
    description: 'Free session recordings and scroll/click heatmaps injected automatically across public pages.',
    fields: [
      { key: 'projectId', label: 'Clarity Project ID', type: 'text', required: true, secret: false, placeholder: 'abc123xyz9' }
    ]
  },
  {
    id: 'hotjar',
    name: 'Hotjar',
    category: 'analytics',
    kind: 'Behavior Analytics',
    driver: 'script',
    popular: false,
    color: '#FF3C00',
    badge: 'HJ',
    description: 'Heatmaps, user feedback polls, and funnel drop-off analytics.',
    fields: [
      { key: 'siteId', label: 'Hotjar Site ID (Numeric)', type: 'text', required: true, secret: false, placeholder: '3849201' }
    ]
  },
  {
    id: 'linkedin_insight',
    name: 'LinkedIn Insight Tag',
    category: 'analytics',
    kind: 'Ad Pixel',
    driver: 'script',
    popular: false,
    color: '#0A66C2',
    badge: 'in',
    description: 'B2B conversion tracking and retargeting for LinkedIn Ads.',
    fields: [
      { key: 'partnerId', label: 'LinkedIn Partner ID (Numeric)', type: 'text', required: true, secret: false, placeholder: '5123456' }
    ]
  },
  {
    id: 'posthog',
    name: 'PostHog',
    category: 'analytics',
    kind: 'Product Analytics',
    driver: 'script',
    popular: false,
    color: '#F9BD2B',
    badge: 'PH',
    description: 'Open-source product analytics, funnels, and session replay.',
    fields: [
      { key: 'projectToken', label: 'Project API Key (phc_...)', type: 'text', required: true, secret: false, placeholder: 'phc_...' },
      { key: 'apiHost', label: 'Ingest Host', type: 'url', required: false, secret: false, placeholder: 'https://us.i.posthog.com' }
    ]
  },

  // ─── Live Chat & Support (5) ───────────────────────────────────────────────
  {
    id: 'crisp',
    name: 'Crisp Chat',
    category: 'chat',
    kind: 'Live Chat Widget',
    driver: 'script',
    popular: true,
    color: '#1972F5',
    badge: 'CR',
    description: 'Inject the Crisp live chat bubble across all public pages instantly.',
    fields: [
      { key: 'websiteId', label: 'Crisp Website ID (UUID)', type: 'text', required: true, secret: false, placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' }
    ]
  },
  {
    id: 'tawk',
    name: 'Tawk.to',
    category: 'chat',
    kind: 'Free Live Chat',
    driver: 'script',
    popular: false,
    color: '#03A84E',
    badge: 'TK',
    description: 'Embed Tawk.to live chat widget with Property ID and Widget ID.',
    fields: [
      { key: 'propertyId', label: 'Property ID', type: 'text', required: true, secret: false, placeholder: '64f...' },
      { key: 'widgetId', label: 'Widget ID', type: 'text', required: true, secret: false, placeholder: '1h9... or default' }
    ]
  },
  {
    id: 'intercom',
    name: 'Intercom',
    category: 'chat',
    kind: 'Customer Messenger',
    driver: 'script',
    popular: false,
    color: '#286EFA',
    badge: 'IC',
    description: 'Connect Intercom Messenger to capture and qualify website visitors.',
    fields: [
      { key: 'appId', label: 'Intercom App ID', type: 'text', required: true, secret: false, placeholder: 'a1b2c3d4' }
    ]
  },
  {
    id: 'freshchat',
    name: 'Freshchat',
    category: 'chat',
    kind: 'Support Widget',
    driver: 'config',
    popular: false,
    color: '#00A76F',
    badge: 'FC',
    description: 'Store Freshchat widget token and host configuration.',
    fields: [
      { key: 'token', label: 'Widget Token', type: 'text', required: true, secret: false, placeholder: 'Freshchat token' },
      { key: 'host', label: 'Widget Host', type: 'url', required: true, secret: false, placeholder: 'https://wchat.in.freshchat.com' }
    ]
  },
  {
    id: 'zendesk',
    name: 'Zendesk',
    category: 'chat',
    kind: 'Support API / Widget',
    driver: 'config',
    popular: false,
    color: '#03363D',
    badge: 'ZD',
    description: 'Sync support requests or configure your Zendesk Web Widget key.',
    fields: [
      { key: 'subdomain', label: 'Zendesk Subdomain', type: 'text', required: true, secret: false, placeholder: 'cloutgency' },
      { key: 'apiKey', label: 'API Token / Key', type: 'password', required: false, secret: true, placeholder: 'Optional API token' }
    ]
  },

  // ─── Email & Marketing (6) ─────────────────────────────────────────────────
  {
    id: 'resend',
    name: 'Resend',
    category: 'email',
    kind: 'Transactional Email API',
    driver: 'resend',
    popular: true,
    color: '#111111',
    badge: 'RE',
    description: 'Modern developer email API for high-deliverability transactional emails.',
    fields: [
      { key: 'apiKey', label: 'Resend API Key', type: 'password', required: true, secret: true, placeholder: 're_...' },
      { key: 'fromEmail', label: 'Verified From Email', type: 'email', required: true, secret: false, placeholder: 'hello@cloutgency.com' }
    ]
  },
  {
    id: 'sendgrid',
    name: 'SendGrid',
    category: 'email',
    kind: 'Email API',
    driver: 'config',
    popular: false,
    color: '#1A82E2',
    badge: 'SG',
    description: 'Cloud email delivery and marketing campaign lists.',
    fields: apiKeyFields('SG....')
  },
  {
    id: 'brevo',
    name: 'Brevo (Sendinblue)',
    category: 'email',
    kind: 'CRM & Email Marketing',
    driver: 'brevo',
    popular: true,
    color: '#0B996E',
    badge: 'BR',
    description: 'Automatically add new contact inquiries into your Brevo CRM contact list.',
    fields: [
      { key: 'apiKey', label: 'Brevo API v3 Key', type: 'password', required: true, secret: true, placeholder: 'xkeysib-...' },
      { key: 'listId', label: 'Contact List ID (Optional)', type: 'text', required: false, secret: false, placeholder: '2' }
    ]
  },
  {
    id: 'mailchimp',
    name: 'Mailchimp',
    category: 'email',
    kind: 'Audience Sync',
    driver: 'config',
    popular: false,
    color: '#FFE01B',
    badge: 'MC',
    description: 'Add opt-in agency leads to Mailchimp marketing audiences.',
    fields: [
      { key: 'apiKey', label: 'Mailchimp API Key', type: 'password', required: true, secret: true, placeholder: 'xxxx-us21' },
      { key: 'audienceId', label: 'Audience / List ID', type: 'text', required: true, secret: false, placeholder: 'a1b2c3d4e5' }
    ]
  },
  {
    id: 'kit',
    name: 'Kit (ConvertKit)',
    category: 'email',
    kind: 'Newsletter API',
    driver: 'config',
    popular: false,
    color: '#FB6970',
    badge: 'KT',
    description: 'Grow newsletter subscribers from blog readers and inbound inquiries.',
    fields: apiKeyFields('Kit API key')
  },
  {
    id: 'postmark',
    name: 'Postmark',
    category: 'email',
    kind: 'Transactional Email',
    driver: 'config',
    popular: false,
    color: '#FFDE00',
    badge: 'PM',
    description: 'Ultra-fast transactional email server token.',
    fields: apiKeyFields('Postmark Server Token')
  },

  // ─── Forms & Consent (4) ───────────────────────────────────────────────────
  {
    id: 'recaptcha',
    name: 'Google reCAPTCHA v3',
    category: 'consent',
    kind: 'Spam Protection',
    driver: 'config',
    popular: false,
    color: '#4285F4',
    badge: 'RC',
    description: 'Store Google reCAPTCHA v3 site & secret keys for form anti-spam checks.',
    fields: [
      { key: 'siteKey', label: 'Site Key (Public)', type: 'text', required: true, secret: false, placeholder: '6Lc...' },
      { key: 'secretKey', label: 'Secret Key', type: 'password', required: true, secret: true, placeholder: '6Lc...' }
    ]
  },
  {
    id: 'turnstile',
    name: 'Cloudflare Turnstile',
    category: 'consent',
    kind: 'Bot Protection',
    driver: 'config',
    popular: false,
    color: '#F38020',
    badge: 'CF',
    description: 'Privacy-preserving CAPTCHA alternative keys for contact & career forms.',
    fields: [
      { key: 'siteKey', label: 'Site Key', type: 'text', required: true, secret: false, placeholder: '0x4AAA...' },
      { key: 'secretKey', label: 'Secret Key', type: 'password', required: true, secret: true, placeholder: '0x4AAA...' }
    ]
  },
  {
    id: 'cookieyes',
    name: 'CookieYes',
    category: 'consent',
    kind: 'Cookie Consent Banner',
    driver: 'script',
    popular: false,
    color: '#1863DC',
    badge: 'CY',
    description: 'GDPR / DPDP cookie consent banner loaded cleanly across all public pages.',
    fields: [
      { key: 'scriptId', label: 'CookieYes Client Key', type: 'text', required: true, secret: false, placeholder: '32-char client key from CookieYes URL' }
    ]
  },
  {
    id: 'custom_head',
    name: 'Custom Tracking / Verification',
    category: 'consent',
    kind: 'Meta Tag / ID',
    driver: 'config',
    popular: false,
    color: '#64748B',
    badge: '</>',
    description: 'Store verification tokens (Google Search Console, Bing, Pinterest) safely.',
    fields: [
      { key: 'googleVerification', label: 'Google Site Verification Code', type: 'text', required: false, secret: false, placeholder: 'FkezPYLI8j...' },
      { key: 'bingVerification', label: 'Bing Webmaster Verification Code', type: 'text', required: false, secret: false, placeholder: 'Optional Bing msvalidate.01 code' }
    ]
  },

  // ─── Payments & Billing (4) ────────────────────────────────────────────────
  {
    id: 'razorpay',
    name: 'Razorpay',
    category: 'payments',
    kind: 'Payment Gateway (India)',
    driver: 'config',
    popular: true,
    color: '#072654',
    badge: 'RP',
    description: 'Connect Razorpay Key ID & Secret for retainers, invoices, and payment links.',
    fields: [
      { key: 'keyId', label: 'Razorpay Key ID', type: 'text', required: true, secret: false, placeholder: 'rzp_live_...' },
      { key: 'keySecret', label: 'Razorpay Key Secret', type: 'password', required: true, secret: true, placeholder: 'Razorpay secret' }
    ]
  },
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'payments',
    kind: 'Global Payments',
    driver: 'config',
    popular: true,
    color: '#635BFF',
    badge: 'S',
    description: 'Accept international client retainers & subscriptions via Stripe keys.',
    fields: [
      { key: 'publishableKey', label: 'Publishable Key', type: 'text', required: true, secret: false, placeholder: 'pk_live_...' },
      { key: 'secretKey', label: 'Secret Key', type: 'password', required: true, secret: true, placeholder: 'sk_live_...' }
    ]
  },
  {
    id: 'cashfree',
    name: 'Cashfree Payments',
    category: 'payments',
    kind: 'Payment Gateway',
    driver: 'config',
    popular: false,
    color: '#5B21B6',
    badge: 'CF',
    description: 'Indian UPI, cards, and netbanking payment gateway credentials.',
    fields: [
      { key: 'appId', label: 'App ID', type: 'text', required: true, secret: false, placeholder: 'Cashfree App ID' },
      { key: 'secretKey', label: 'Secret Key', type: 'password', required: true, secret: true, placeholder: 'Cashfree Secret Key' }
    ]
  },
  {
    id: 'paypal',
    name: 'PayPal Business',
    category: 'payments',
    kind: 'Global Checkout',
    driver: 'config',
    popular: false,
    color: '#003087',
    badge: 'PP',
    description: 'Cross-border client invoicing and PayPal REST API credentials.',
    fields: [
      { key: 'clientId', label: 'Client ID', type: 'text', required: true, secret: false, placeholder: 'PayPal Client ID' },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', required: true, secret: true, placeholder: 'PayPal Secret' }
    ]
  }
];

const fs = require('fs');
const path = require('path');

const LOGOS_DIR = path.join(__dirname, '..', 'public', 'images', 'integrations');
const LOGO_EXTS = ['.svg', '.png', '.webp', '.jpg'];

for (const item of INTEGRATIONS) {
  for (const ext of LOGO_EXTS) {
    if (fs.existsSync(path.join(LOGOS_DIR, item.id + ext))) {
      item.logo = `/images/integrations/${item.id}${ext}`;
      break;
    }
  }
}

const INTEGRATIONS_BY_ID = new Map(INTEGRATIONS.map(item => [item.id, item]));

module.exports = {
  CATEGORIES,
  INTEGRATIONS,
  INTEGRATIONS_BY_ID
};
