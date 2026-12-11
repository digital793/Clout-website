'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const cmsStore = require('../db/cmsStore');
const { requireAuth, requirePrivilege } = require('../middleware/auth');
const workCategories = require('../constants/workCategories');
const { getEdits, getDraft, readFields, SHARED_SLUG } = require('../middleware/pageContent');
const readyToWinDefaults = require('../constants/readyToWin');
const { CATEGORIES: INTEGRATION_CATEGORIES, INTEGRATIONS: INTEGRATION_CATALOG } = require('../constants/integrationsCatalog');
const mailer = require('../services/mailer');
const router = express.Router();

// ─── Login & Session ─────────────────────────────────────────────────────────

router.get('/login', (req, res) => {
  if (req.session && req.session.user) {
    return res.redirect('/admin/dashboard');
  }
  res.render('admin/login', {
    title: 'Admin Login — Cloutgency Studio',
    error: req.query.error || null,
    returnUrl: req.query.returnUrl || '/admin/dashboard'
  });
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, returnUrl } = req.body;
    if (!email || !password) {
      return res.render('admin/login', {
        title: 'Admin Login — Cloutgency Studio',
        error: 'Please enter both email and password.',
        returnUrl: returnUrl || '/admin/dashboard'
      });
    }

    const user = await cmsStore.getUserByEmail(email);
    if (!user) {
      return res.render('admin/login', {
        title: 'Admin Login — Cloutgency Studio',
        error: 'Invalid email credentials.',
        returnUrl: returnUrl || '/admin/dashboard'
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.render('admin/login', {
        title: 'Admin Login — Cloutgency Studio',
        error: 'Invalid password. Please check and retry.',
        returnUrl: returnUrl || '/admin/dashboard'
      });
    }

    // Set user session
    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      privileges: user.privileges || []
    };

    res.redirect(returnUrl || '/admin/dashboard');
  } catch (err) {
    console.error('Login error:', err);
    res.render('admin/login', {
      title: 'Admin Login — Cloutgency Studio',
      error: 'An unexpected authentication error occurred.',
      returnUrl: '/admin/dashboard'
    });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/admin/login');
  });
});

// ─── Dashboard Overview ──────────────────────────────────────────────────────

router.get('/', requireAuth, (req, res) => res.redirect('/admin/dashboard'));

router.get('/dashboard', requireAuth, requirePrivilege('dashboard'), async (req, res) => {
  const traffic = cmsStore.getTrafficStats();
  const submissions = await cmsStore.getSubmissions();
  const users = await cmsStore.getUsers();

  const totalServices = cmsStore.getCollection('serviceCube').length;
  const totalWorks = cmsStore.getCollection('works').length;
  const totalBlogs = cmsStore.getCollection('blogs').length;
  const totalTeam = cmsStore.getCollection('team').length;
  const totalCaseStudies = cmsStore.getCollection('caseStudies').length;
  const totalCareers = cmsStore.getCollection('careers').length;

  res.render('admin/dashboard', {
    title: 'Executive Dashboard — Cloutgency CMS',
    activeTab: 'dashboard',
    user: req.session.user,
    traffic,
    submissions,
    usersCount: users.length,
    stats: {
      totalServices,
      totalWorks,
      totalBlogs,
      totalTeam,
      totalCaseStudies,
      totalCareers,
      totalCollectionEntries: totalServices + totalWorks + totalBlogs + totalTeam + totalCaseStudies + totalCareers,
      totalSubmissions: (submissions.contact?.length || 0) + (submissions.careers?.length || 0)
    }
  });
});


// ─── Pages Editor — Home and About Us only ───────────────────────────────────
const editablePages = [
  { slug: 'home', name: 'Home Page', path: '/', description: 'Hero, services, works, testimonials and newsletter text and images.' },
  { slug: 'about', name: 'About Us', path: '/about-us', description: 'Story, values, team intro and page text and images.' }
];

router.get('/pages', requireAuth, requirePrivilege('pages'), (req, res) => {
  res.render('admin/pages', {
    title: 'Pages Editor — Cloutgency CMS',
    activeTab: 'pages',
    user: req.session.user,
    pages: editablePages,
    studioPage: null
  });
});

// Full-screen studio for pages that are ready; others show a placeholder.
const studioReady = ['home', 'about'];
router.get('/pages/:slug', requireAuth, requirePrivilege('pages'), (req, res) => {
  const page = editablePages.find(p => p.slug === req.params.slug);
  if (!page) return res.redirect('/admin/pages');
  if (studioReady.includes(page.slug)) {
    return res.render('admin/studio', {
      title: `${page.name} Studio — Cloutgency CMS`,
      user: req.session.user,
      page,
      pages: editablePages,
      edits: getEdits(page.slug),
      draft: getDraft(page.slug)
    });
  }
  res.render('admin/pages', {
    title: `${page.name} Studio — Cloutgency CMS`,
    activeTab: 'pages',
    user: req.session.user,
    pages: editablePages,
    studioPage: page
  });
});


// ─── SEO Settings ────────────────────────────────────────────────────────────

router.get('/seo', requireAuth, requirePrivilege('seo'), (req, res) => {
  const seo = cmsStore.getSeo();
  res.render('admin/seo', {
    title: 'SEO & Meta Strategy — Cloutgency CMS',
    activeTab: 'seo',
    user: req.session.user,
    seo
  });
});

// ─── Collections Manager ─────────────────────────────────────────────────────

const collectionMap = {
  services: { title: 'Services Management', key: 'services', priv: 'services' },
  works: { title: 'Portfolio & Works', key: 'works', priv: 'works' },
  case_studies: { title: 'Case Studies', key: 'caseStudies', priv: 'case_studies' },
  blogs: { title: 'Blogs & Articles', key: 'blogs', priv: 'blogs' },
  team: { title: 'Team Members', key: 'team', priv: 'team' }
};

// Services = the homepage services cube (the old services list is kept but no longer shown)
router.get('/collections/services', requireAuth, requirePrivilege('services'), (req, res) => {
  const items = cmsStore.getCollection('serviceCube')
    .slice()
    .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));
  res.render('admin/services', {
    title: 'Services Management — Cloutgency CMS',
    activeTab: 'services',
    user: req.session.user,
    items
  });
});

// Ready to Win — one shared section on Home, About Us and Our Works
router.get('/ready-to-win', requireAuth, requirePrivilege('pages'), (req, res) => {
  const saved = readFields(SHARED_SLUG);
  const values = {};
  for (const [key, original] of Object.entries(readyToWinDefaults)) {
    values[key] = saved[key] !== null && saved[key] !== undefined ? saved[key] : original;
  }
  res.render('admin/ready-to-win', {
    title: 'Ready to Win — Cloutgency CMS',
    activeTab: 'ready_to_win',
    user: req.session.user,
    values,
    defaults: readyToWinDefaults
  });
});

// Testimonials (Customer Stories) have their own page with Home / About Us tabs
router.get('/collections/testimonials', requireAuth, requirePrivilege('testimonials'), (req, res) => {
  const items = cmsStore.getCollection('testimonials')
    .slice()
    .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));
  res.render('admin/testimonials', {
    title: 'Testimonials — Cloutgency CMS',
    activeTab: 'testimonials',
    user: req.session.user,
    items,
    tab: req.query.page === 'about' ? 'about' : 'home'
  });
});

// Careers & Hiring Opportunities
router.get('/collections/careers', requireAuth, requirePrivilege('careers'), (req, res) => {
  const items = cmsStore.getCollection('careers')
    .slice()
    .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));
  res.render('admin/careers', {
    title: 'Careers & Hiring Management — Cloutgency CMS',
    activeTab: 'careers',
    user: req.session.user,
    items
  });
});

router.get('/collections/:type', requireAuth, (req, res, next) => {
  const type = req.params.type;
  const config = collectionMap[type];
  if (!config) return res.status(404).render('404', { title: 'Collection Not Found' });

  // Check specific privilege
  return requirePrivilege(config.priv)(req, res, () => {
    const items = cmsStore.getCollection(config.key).slice();
    // Our Works: list cards in the order they show on the site
    if (config.key === 'works') items.sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));
    res.render('admin/collections', {
      title: `${config.title} — Cloutgency CMS`,
      activeTab: type,
      user: req.session.user,
      collectionType: type,
      collectionKey: config.key,
      config,
      items,
      workCategories
    });
  });
});

// ─── Form Submissions ────────────────────────────────────────────────────────

router.get('/forms', requireAuth, requirePrivilege('forms'), async (req, res) => {
  const submissions = await cmsStore.getSubmissions();
  const leadSettings = cmsStore.getLeadSettings();
  const smtpEffective = mailer.getEffectiveSmtpConfig();
  res.render('admin/forms', {
    title: 'Form Submissions & Inquiries — Cloutgency CMS',
    activeTab: 'forms',
    user: req.session.user,
    submissions,
    leadSettings,
    verifiedSenderEmail: smtpEffective.user || ''
  });
});

// ─── Temporary Secret Santa Manager ──────────────────────────────────────────

router.get('/secret-santa', requireAuth, requirePrivilege('forms'), async (req, res) => {
  const entries = await cmsStore.getSecretSantaEntries();
  const santaSettings = cmsStore.getSecretSantaSettings();
  res.render('admin/secret-santa', {
    title: 'Secret Santa Wishlist — Cloutgency CMS',
    activeTab: 'secret_santa',
    user: req.session.user,
    entries,
    santaSettings
  });
});

// ─── Media Manager ───────────────────────────────────────────────────────────

router.get('/media', requireAuth, requirePrivilege('assets'), (req, res) => {
  const fs = require('fs');
  const path = require('path');
  const imagesDir = path.join(__dirname, '..', 'public', 'images');
  const uploadsDir = path.join(imagesDir, 'uploads');

  let uploadedFiles = [];
  if (fs.existsSync(uploadsDir)) {
    uploadedFiles = fs.readdirSync(uploadsDir).map(file => ({
      name: file,
      url: `/images/uploads/${file}`,
      size: (fs.statSync(path.join(uploadsDir, file)).size / 1024).toFixed(1) + ' KB'
    }));
  }

  res.render('admin/media', {
    title: 'Media & Asset Manager — Cloutgency CMS',
    activeTab: 'assets',
    user: req.session.user,
    files: uploadedFiles
  });
});

// ─── SMTP & Email Configuration ──────────────────────────────────────────────

router.get('/smtp', requireAuth, requirePrivilege('smtp'), (req, res) => {
  const safeConfig = cmsStore.getSafeSmtpConfig();
  const effective = mailer.getEffectiveSmtpConfig();
  const smtpStatus = cmsStore.getSmtpStatus();
  const leadSettings = cmsStore.getLeadSettings();
  res.render('admin/smtp', {
    title: 'SMTP Email Setup — Cloutgency CMS',
    activeTab: 'smtp',
    user: req.session.user,
    smtpConfig: safeConfig,
    leadSettings,
    effectiveSource: effective.source,
    effectiveHost: effective.host || process.env.SMTP_HOST || '',
    effectiveUser: effective.user || '',
    envConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS && !process.env.SMTP_USER.includes('your_') && process.env.SMTP_PASS !== 'your_email_password'),
    smtpStatus
  });
});

// ─── Integrations Marketplace ────────────────────────────────────────────────

router.get('/integrations', requireAuth, requirePrivilege('integrations'), (req, res) => {
  const savedIntegrations = cmsStore.getSafeIntegrations();
  const smtpEffective = mailer.getEffectiveSmtpConfig();
  res.render('admin/integrations', {
    title: 'Integrations Marketplace — Cloutgency CMS',
    activeTab: 'integrations',
    user: req.session.user,
    categories: INTEGRATION_CATEGORIES,
    catalog: INTEGRATION_CATALOG,
    savedIntegrations,
    smtpConnected: Boolean(smtpEffective && smtpEffective.configured)
  });
});

// ─── User Management & Privileges ───────────────────────────────────────────

router.get('/users', requireAuth, requirePrivilege('users'), async (req, res) => {
  const users = await cmsStore.getUsers();
  res.render('admin/users', {
    title: 'User Access & Privileges — Cloutgency CMS',
    activeTab: 'users',
    user: req.session.user,
    users
  });
});

module.exports = router;
