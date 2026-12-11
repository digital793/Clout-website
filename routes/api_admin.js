'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');
const cmsStore = require('../db/cmsStore');
const { requireAuth, requirePrivilege } = require('../middleware/auth');
const upload = require('../middleware/upload');
const workCategories = require('../constants/workCategories');
const mailer = require('../services/mailer');
const integrationsService = require('../services/integrations');
const router = express.Router();

// ─── Save Page Section Content ───────────────────────────────────────────────
router.post('/pages/:slug/:section', requireAuth, requirePrivilege('pages'), async (req, res) => {
  try {
    const { slug, section } = req.params;
    const content = req.body;

    const updated = await cmsStore.updatePageSection(slug, section, content);
    res.json({ success: true, message: `Section [${section}] updated successfully`, data: updated });
  } catch (err) {
    console.error('Section update error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Page Studio: publish text/image edits ──────────────────────────────────
const { studioSlug, SHARED_SLUG, isSharedKey, readFields, safeHref, saveDraft, clearDraft, getHistory, pushHistory, restoreHistory } = require('../middleware/pageContent');
const STUDIO_PAGES = ['home', 'about'];

// shared check for publish and draft saves: "section.field" keys, string or null values
function readStudioFields(body) {
  const input = (body && body.fields) || {};
  const fields = {};
  for (const [key, value] of Object.entries(input)) {
    if (!/^[A-Za-z0-9_]+\.[A-Za-z0-9_]+$/.test(key)) return { error: `Invalid field: ${key}` };
    if (value !== null && (typeof value !== 'string' || value.length > 20000)) return { error: `Invalid value for ${key}` };
    fields[key] = value; // null = back to the original text
  }
  return { fields };
}

router.post('/studio/:page', requireAuth, requirePrivilege('pages'), async (req, res) => {
  try {
    const { page } = req.params;
    if (!STUDIO_PAGES.includes(page)) return res.status(404).json({ success: false, error: 'Unknown page' });
    const { fields, error } = readStudioFields(req.body);
    if (error) return res.status(400).json({ success: false, error });
    if (!Object.keys(fields).length) return res.status(400).json({ success: false, error: 'Nothing to publish' });
    await pushHistory(page, req.session.user && (req.session.user.username || req.session.user.email), 'Before publish');
    // shared sections (Ready to Win) are saved once for every page
    const pageFields = {}, sharedFields = {};
    for (const [key, value] of Object.entries(fields)) (isSharedKey(key) ? sharedFields : pageFields)[key] = value;
    const saved = {};
    if (Object.keys(pageFields).length) Object.assign(saved, await cmsStore.updatePageSection(studioSlug(page), 'fields', pageFields));
    if (Object.keys(sharedFields).length) Object.assign(saved, await cmsStore.updatePageSection(SHARED_SLUG, 'fields', sharedFields));
    await clearDraft(page); // the draft is now live
    res.json({ success: true, message: 'Published', fields: saved });
  } catch (err) {
    console.error('Studio publish error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Page Studio: drafts (saved on the server, not live) ─────────────────────
router.post('/studio/:page/draft', requireAuth, requirePrivilege('pages'), async (req, res) => {
  try {
    const { page } = req.params;
    if (!STUDIO_PAGES.includes(page)) return res.status(404).json({ success: false, error: 'Unknown page' });
    const { fields, error } = readStudioFields(req.body);
    if (error) return res.status(400).json({ success: false, error });
    const user = req.session.user && (req.session.user.username || req.session.user.email);
    const draft = await saveDraft(page, fields, user);
    res.json({ success: true, message: 'Draft saved', draft });
  } catch (err) {
    console.error('Studio draft error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Page Studio: version history ────────────────────────────────────────────
router.get('/studio/:page/history', requireAuth, requirePrivilege('pages'), (req, res) => {
  const { page } = req.params;
  if (!STUDIO_PAGES.includes(page)) return res.status(404).json({ success: false, error: 'Unknown page' });
  res.json({ success: true, versions: getHistory(page).map(v => ({ id: v.id, at: v.at, by: v.by, note: v.note, changes: Object.keys(v.fields || {}).length })) });
});

router.post('/studio/:page/history/:id/restore', requireAuth, requirePrivilege('pages'), async (req, res) => {
  try {
    const { page, id } = req.params;
    if (!STUDIO_PAGES.includes(page)) return res.status(404).json({ success: false, error: 'Unknown page' });
    const user = req.session.user && (req.session.user.username || req.session.user.email);
    const v = await restoreHistory(page, String(id), user);
    if (!v) return res.status(404).json({ success: false, error: 'Version not found' });
    res.json({ success: true, message: 'Version restored' });
  } catch (err) {
    console.error('Studio restore error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/studio/:page/draft', requireAuth, requirePrivilege('pages'), async (req, res) => {
  try {
    const { page } = req.params;
    if (!STUDIO_PAGES.includes(page)) return res.status(404).json({ success: false, error: 'Unknown page' });
    await clearDraft(page);
    res.json({ success: true, message: 'Draft discarded' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Ready to Win (shared by Home, About Us, Our Works) ──────────────────────
const readyToWinDefaults = require('../constants/readyToWin');
router.post('/ready-to-win', requireAuth, requirePrivilege('pages'), async (req, res) => {
  try {
    const input = (req.body && req.body.fields) || {};
    const fields = {};
    for (const [key, original] of Object.entries(readyToWinDefaults)) {
      if (!Object.prototype.hasOwnProperty.call(input, key)) continue;
      const value = input[key] === null ? null : String(input[key]).trim();
      if (value === null || value === '' || value === original) { fields[key] = null; continue; } // back to the built-in value
      if ((key === 'cta.heading' || key === 'cta.button') && value.length > 200) {
        return res.status(400).json({ success: false, error: 'Keep the heading and button text under 200 characters.' });
      }
      if (key === 'cta.link' && !safeHref(value)) {
        return res.status(400).json({ success: false, error: 'Button link must be a site page like /contact-us, an https:// link, or mailto:/tel:.' });
      }
      if ((key === 'cta.image' || key.startsWith('cta.card')) && !/^(\/(?!\/)|https?:\/\/)[^"<>\s]+$/i.test(value)) {
        return res.status(400).json({ success: false, error: 'Images must be a site path like /images/photo.webp or an https:// link.' });
      }
      fields[key] = value;
    }
    if (!Object.keys(fields).length) return res.status(400).json({ success: false, error: 'Nothing to save' });
    const saved = await cmsStore.updatePageSection(SHARED_SLUG, 'fields', fields);
    res.json({ success: true, message: 'Saved', fields: saved });
  } catch (err) {
    console.error('Ready to Win save error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Page Studio: image upload ───────────────────────────────────────────────
router.post('/studio-upload', requireAuth, requirePrivilege('pages'), (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, error: err.message });
    if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });
    if (!/^image\//.test(req.file.mimetype)) {
      fs.unlink(req.file.path, () => {});
      return res.status(400).json({ success: false, error: 'Please upload an image file' });
    }
    res.json({ success: true, url: `/images/uploads/${req.file.filename}` });
  });
});

// ─── Update Global SEO ───────────────────────────────────────────────────────
router.post('/seo/global', requireAuth, requirePrivilege('seo'), async (req, res) => {
  try {
    const updated = await cmsStore.updateGlobalSeo(req.body);
    res.json({ success: true, message: 'Global SEO settings updated successfully', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Update Page-wise SEO ────────────────────────────────────────────────────
router.post('/seo/page', requireAuth, requirePrivilege('seo'), async (req, res) => {
  try {
    const { pagePath, ...seoData } = req.body;
    if (!pagePath) return res.status(400).json({ success: false, error: 'pagePath is required' });

    const updated = await cmsStore.updatePageSeo(pagePath, seoData);
    res.json({ success: true, message: `SEO for page [${pagePath}] updated successfully`, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Collections CRUD ────────────────────────────────────────────────────────
const keyToPrivilege = {
  services: 'services',
  works: 'works',
  caseStudies: 'case_studies',
  blogs: 'blogs',
  team: 'team',
  testimonials: 'testimonials',
  serviceCube: 'services',
  careers: 'careers'
};

// Reorder Our Works cards: ids in the new order (sortOrder = position)
router.post('/collections/:key/order', requireAuth, async (req, res) => {
  const key = req.params.key;
  if (key !== 'works') return res.status(400).json({ success: false, error: 'This collection cannot be reordered here' });
  return requirePrivilege(keyToPrivilege[key])(req, res, async () => {
    try {
      const ids = Array.isArray(req.body.ids) ? req.body.ids.map(String) : [];
      const existing = cmsStore.getCollection(key);
      const known = new Set(existing.map(item => String(item.id)));
      if (!ids.length || new Set(ids).size !== ids.length || ids.length !== known.size || !ids.every(id => known.has(id))) {
        return res.status(400).json({ success: false, error: 'The list is out of date. Reload the page and try again.' });
      }
      for (let i = 0; i < ids.length; i++) {
        const item = existing.find(it => String(it.id) === ids[i]);
        if (Number(item.sortOrder) !== i + 1) await cmsStore.saveItem(key, { id: item.id, sortOrder: i + 1 });
      }
      res.json({ success: true, message: 'Order saved' });
    } catch (err) {
      console.error('Reorder error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });
});

// Video: a file in /videos/ or a full https link. Cover image: /images/ or /videos/ path, or https link.
const isVideoRef = v => /^\/videos\/[^"<>\s]+$/.test(v) || /^https:\/\/[^"<>\s]+$/.test(v);
const isPosterRef = v => /^\/(images|videos)\/[^"<>\s]+$/.test(v) || /^https:\/\/[^"<>\s]+$/.test(v);

router.post('/collections/:key', requireAuth, async (req, res, next) => {
  const key = req.params.key;
  const priv = keyToPrivilege[key];
  if (!priv) return res.status(400).json({ success: false, error: 'Invalid collection key' });

  return requirePrivilege(priv)(req, res, async () => {
    try {
      let itemData = req.body;
      if (key === 'works') {
        const categoryValues = new Set(workCategories.map(category => category.value));
        const title = String(req.body.title || '').trim();
        const client = String(req.body.client || '').trim();
        const category = String(req.body.category || '');
        const image = String(req.body.image || '');
        const videoUrl = String(req.body.videoUrl || '');
        const highlightText = String(req.body.highlightText || '').trim();
        const shortDesc = String(req.body.shortDesc || '').trim();
        const tags = Array.isArray(req.body.tags)
          ? req.body.tags.map(tag => String(tag).trim()).filter(Boolean)
          : [];

        if (!title || !client || !image || !shortDesc) {
          return res.status(400).json({
            success: false,
            error: 'Brand, title, image, and subtext are required.'
          });
        }
        if (!categoryValues.has(category)) {
          return res.status(400).json({ success: false, error: 'Choose a valid work filter category.' });
        }
        if (highlightText && !title.includes(highlightText)) {
          return res.status(400).json({ success: false, error: 'Highlighted text must appear in the title.' });
        }
        if (!image.startsWith('/images/')) {
          return res.status(400).json({ success: false, error: 'Choose an image stored in the public images folder.' });
        }
        if (videoUrl && !videoUrl.startsWith('/videos/')) {
          return res.status(400).json({ success: false, error: 'Choose a video stored in the public videos folder.' });
        }

        itemData = {
          id: req.body.id || undefined,
          client,
          title,
          highlightText,
          category,
          tags,
          shortDesc,
          image,
          videoUrl,
          link: String(req.body.link || '#').trim() || '#',
          showOnHome: req.body.showOnHome === true || req.body.showOnHome === 'true',
          isActive: req.body.isActive !== false && req.body.isActive !== 'false'
        };
        if (!itemData.id) {
          itemData.sortOrder = cmsStore.getCollection('works')
            .reduce((max, item) => Math.max(max, Number(item.sortOrder) || 0), 0) + 1;
        }
      } else if (key === 'blogs') {
        const title = String(req.body.title || '').trim();
        const slug = String(req.body.slug || '').trim();
        const author = String(req.body.author || '').trim();
        const publishedAt = String(req.body.publishedAt || '').trim();
        const readTime = String(req.body.readTime || '').trim();
        const excerpt = String(req.body.excerpt || '').trim();
        const content = String(req.body.content || '').trim();
        const coverImage = String(req.body.coverImage || '').trim();
        const tags = Array.isArray(req.body.tags)
          ? req.body.tags.map(tag => String(tag).trim()).filter(Boolean)
          : [];
        const existingBlogs = cmsStore.getCollection('blogs');

        if (!title || !slug || !publishedAt || !excerpt || !coverImage) {
          return res.status(400).json({
            success: false,
            error: 'Title, slug, published date, excerpt, and cover image are required.'
          });
        }
        if (!req.body.id && !content) {
          return res.status(400).json({
            success: false,
            error: 'Add the article body before creating a new blog post.'
          });
        }
        if (title.length > 200 || excerpt.length > 500 || content.length > 500000) {
          return res.status(400).json({
            success: false,
            error: 'Title must be under 200 characters, excerpt under 500, and article body under 500,000.'
          });
        }
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
          return res.status(400).json({ success: false, error: 'Use a lowercase URL slug with hyphens only.' });
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt) ||
          Number.isNaN(Date.parse(`${publishedAt}T00:00:00Z`)) ||
          new Date(`${publishedAt}T00:00:00Z`).toISOString().slice(0, 10) !== publishedAt) {
          return res.status(400).json({ success: false, error: 'Enter a valid published date.' });
        }
        if (existingBlogs.some(blog =>
          blog.slug === slug && String(blog.id) !== String(req.body.id || '')
        )) {
          return res.status(409).json({ success: false, error: 'That article URL slug is already in use.' });
        }
        const exportedArticle = path.join(__dirname, '..', 'public', 'blogs', `${slug}.html`);
        if (!req.body.id && fs.existsSync(exportedArticle)) {
          return res.status(409).json({
            success: false,
            error: 'That URL belongs to an original published article. Choose another slug to avoid replacing its full page.'
          });
        }
        if (!coverImage.startsWith('/images/')) {
          return res.status(400).json({ success: false, error: 'Choose a cover image from the public images folder.' });
        }

        itemData = {
          id: req.body.id || undefined,
          title,
          slug,
          author,
          readTime,
          publishedAt,
          excerpt,
          coverImage,
          tags,
          content,
          isPublished: req.body.isPublished !== false && req.body.isPublished !== 'false'
        };
        if (!itemData.id) {
          itemData.sortOrder = existingBlogs
            .reduce((max, blog) => Math.max(max, Number(blog.sortOrder) || Number(blog.id) || 0), 0) + 1;
        }
      } else if (key === 'team') {
        const name = String(req.body.name || req.body.title || '').trim();
        const role = String(req.body.role || req.body.category || '').trim();
        const department = String(req.body.department || 'managers').trim();
        const image = String(req.body.image || '').trim();
        const altImage = String(req.body.altImage || '').trim();
        const altName = String(req.body.altName || name).trim();
        const bio = String(req.body.bio || req.body.shortDesc || '').trim();
        const linkedinUrl = String(req.body.linkedinUrl || req.body.link || '').trim();

        if (!name) {
          return res.status(400).json({ success: false, error: 'Team member name is required.' });
        }
        if (!image) {
          return res.status(400).json({ success: false, error: 'Default front image is required.' });
        }

        itemData = {
          id: req.body.id ? Number(req.body.id) : undefined,
          name,
          title: name,
          role,
          category: role,
          department,
          image,
          altImage: altImage || image,
          altName,
          bio,
          shortDesc: bio || role,
          linkedinUrl,
          link: linkedinUrl,
          isActive: req.body.isActive !== false && req.body.isActive !== 'false'
        };

        if (!itemData.id) {
          const existingTeam = cmsStore.getCollection('team');
          itemData.sortOrder = existingTeam.reduce((max, m) => Math.max(max, Number(m.sortOrder) || Number(m.id) || 0), 0) + 1;
        }
      }
      if (key === 'serviceCube') {
        const name = String(req.body.name || '').trim();
        const line = String(req.body.line || '').trim();
        const media = String(req.body.media || '').trim();
        const poster = String(req.body.poster || '').trim();
        const alt = String(req.body.alt || '').trim();
        const points = (Array.isArray(req.body.points) ? req.body.points : String(req.body.points || '').split(/\r?\n/))
          .map(p => String(p).trim()).filter(Boolean);

        if (!name) return res.status(400).json({ success: false, error: 'Service name is required.' });
        if (!media || !(/^\/(videos|images)\/[^"<>\s]+$/.test(media) || /^https:\/\/[^"<>\s]+$/.test(media))) {
          return res.status(400).json({ success: false, error: 'Add a video or image: upload one, or use a /videos/ or /images/ path or https link.' });
        }
        if (poster && !isPosterRef(poster)) {
          return res.status(400).json({ success: false, error: 'Cover image must be an /images/ or /videos/ path, or an https link.' });
        }
        if (name.length > 60 || line.length > 200 || points.length > 8 || points.some(p => p.length > 40)) {
          return res.status(400).json({ success: false, error: 'Keep the name under 60 characters, the line under 200, and up to 8 points of 40 characters each.' });
        }

        itemData = {
          id: req.body.id ? Number(req.body.id) : undefined,
          name, line, points, media, poster, alt,
          isActive: req.body.isActive !== false && req.body.isActive !== 'false'
        };
        const order = Number(req.body.sortOrder);
        if (Number.isFinite(order) && order > 0) itemData.sortOrder = order;
        if (!itemData.id && !itemData.sortOrder) {
          itemData.sortOrder = cmsStore.getCollection('serviceCube')
            .reduce((max, s) => Math.max(max, Number(s.sortOrder) || 0), 0) + 1;
        }
      }
      if (key === 'testimonials') {
        const page = String(req.body.page || '');
        const name = String(req.body.name || '').trim();
        const role = String(req.body.role || '').trim();
        const text = String(req.body.text || '').trim();
        const video = String(req.body.video || '').trim();
        const poster = String(req.body.poster || '').trim();

        if (page !== 'home' && page !== 'about') {
          return res.status(400).json({ success: false, error: 'Choose which page this testimonial is for.' });
        }
        if (!name) return res.status(400).json({ success: false, error: 'Name is required.' });
        if (!video || !isVideoRef(video)) {
          return res.status(400).json({ success: false, error: 'Add a video: upload one, or use a /videos/ path or https link.' });
        }
        if (poster && !isPosterRef(poster)) {
          return res.status(400).json({ success: false, error: 'Cover image must be an /images/ or /videos/ path, or an https link.' });
        }
        if (name.length > 120 || role.length > 200 || text.length > 1000) {
          return res.status(400).json({ success: false, error: 'Keep the name under 120 characters, role under 200 and quote under 1000.' });
        }

        itemData = {
          id: req.body.id ? Number(req.body.id) : undefined,
          page, name, role, text, video, poster,
          isActive: req.body.isActive !== false && req.body.isActive !== 'false'
        };
        const order = Number(req.body.sortOrder);
        if (Number.isFinite(order) && order > 0) itemData.sortOrder = order;
        if (!itemData.id && !itemData.sortOrder) {
          itemData.sortOrder = cmsStore.getCollection('testimonials')
            .filter(t => t.page === page)
            .reduce((max, t) => Math.max(max, Number(t.sortOrder) || 0), 0) + 1;
        }
      } else if (key === 'careers') {
        const title = String(req.body.title || '').trim();
        let slug = String(req.body.slug || '').trim().toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
        if (!slug && title) {
          slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        }
        const category = String(req.body.category || 'General').trim();
        const employmentType = String(req.body.employmentType || 'Full Time').trim();
        const location = String(req.body.location || 'Chennai').trim();
        const openRoles = String(req.body.openRoles || '1 Open Role').trim();
        const experience = String(req.body.experience || '').trim();
        const shortDesc = String(req.body.shortDesc || req.body.overview || '').trim();
        const overview = String(req.body.overview || req.body.shortDesc || '').trim();
        const applyUrl = String(req.body.applyUrl || (employmentType === 'Internship' ? '/careers/apply-web-internship' : '/careers/apply-job')).trim();

        if (!title) {
          return res.status(400).json({ success: false, error: 'Position title is required.' });
        }
        if (!slug) {
          return res.status(400).json({ success: false, error: 'Valid URL slug is required.' });
        }

        const parseList = val => {
          if (Array.isArray(val)) return val.map(s => String(s).trim()).filter(Boolean);
          if (typeof val === 'string') {
            return val.split(/\r?\n/)
              .map(s => s.replace(/^[-*•\d.)\s]+/, '').trim())
              .filter(Boolean);
          }
          return [];
        };

        const requirements = parseList(req.body.requirements);
        const responsibilities = parseList(req.body.responsibilities);
        const benefits = parseList(req.body.benefits);

        // Check unique slug across careers except self
        const existing = cmsStore.getCollection('careers');
        if (existing.some(c => c.slug === slug && String(c.id) !== String(req.body.id || ''))) {
          return res.status(409).json({ success: false, error: `A position with URL slug "${slug}" already exists.` });
        }

        itemData = {
          id: req.body.id ? Number(req.body.id) : undefined,
          title,
          slug,
          category,
          employmentType,
          location,
          openRoles,
          experience,
          shortDesc,
          overview,
          requirements,
          responsibilities,
          benefits,
          applyUrl,
          isActive: req.body.isActive !== false && req.body.isActive !== 'false',
          featured: req.body.featured === true || req.body.featured === 'true'
        };

        const order = Number(req.body.sortOrder);
        if (Number.isFinite(order) && order > 0) itemData.sortOrder = order;
        if (!itemData.id && !itemData.sortOrder) {
          itemData.sortOrder = existing.reduce((max, c) => Math.max(max, Number(c.sortOrder) || 0), 0) + 1;
        }
      }

      // Standardize Live / Draft status across all collections
      const isExplicitDraft = req.body.status === 'draft' || req.body.isDraft === true || req.body.isDraft === 'true';
      const isExplicitLive = req.body.status === 'published' || req.body.status === 'live' || req.body.isPublished === true || req.body.isActive === true;
      let finalDraft = false;
      if (isExplicitDraft) {
        finalDraft = true;
      } else if (isExplicitLive) {
        finalDraft = false;
      } else {
        finalDraft = itemData.isActive === false || itemData.isPublished === false || itemData.status === 'draft';
      }
      itemData.status = finalDraft ? 'draft' : 'published';
      itemData.isActive = !finalDraft;
      itemData.isPublished = !finalDraft;

      const saved = await cmsStore.saveItem(key, itemData);
      res.json({ success: true, message: finalDraft ? 'Saved as Draft' : 'Published Live', data: saved });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });
});

router.patch('/collections/:key/:id/toggle', requireAuth, async (req, res) => {
  const { key, id } = req.params;
  const priv = keyToPrivilege[key];
  if (!priv) return res.status(400).json({ success: false, error: 'Invalid collection key' });
  return requirePrivilege(priv)(req, res, async () => {
    try {
      const item = cmsStore.getItem(key, id);
      if (!item) return res.status(404).json({ success: false, error: 'Item not found' });

      const currentlyDraft = item.status === 'draft' || item.isActive === false || item.isPublished === false;
      let targetDraft;
      if (req.body && req.body.status) {
        targetDraft = req.body.status === 'draft';
      } else {
        targetDraft = !currentlyDraft;
      }
      const newStatus = targetDraft ? 'draft' : 'published';
      const updated = await cmsStore.saveItem(key, {
        ...item,
        status: newStatus,
        isActive: !targetDraft,
        isPublished: !targetDraft
      });
      res.json({
        success: true,
        message: targetDraft ? 'Moved to Drafts (Hidden from site)' : 'Published Live to the site! ✦',
        data: updated
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });
});

router.post('/works/upload/:type', requireAuth, requirePrivilege('works'), (req, res, next) => {
  const { type } = req.params;
  if (type !== 'image' && type !== 'video') {
    return res.status(400).json({ success: false, error: 'Upload type must be image or video.' });
  }

  upload.createWorkUpload(type).single('file')(req, res, error => {
    if (error) {
      return res.status(400).json({ success: false, error: error.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Choose a file to upload.' });
    }

    const folder = type === 'image' ? 'images' : 'videos';
    res.json({
      success: true,
      url: `/${folder}/works/${req.file.filename}`,
      filename: req.file.filename,
      size: req.file.size
    });
  });
});

router.post('/testimonials/upload/:type', requireAuth, requirePrivilege('testimonials'), (req, res) => {
  const { type } = req.params;
  if (type !== 'image' && type !== 'video') {
    return res.status(400).json({ success: false, error: 'Upload type must be image or video.' });
  }
  upload.createWorkUpload(type, 'testimonials').single('file')(req, res, error => {
    if (error) return res.status(400).json({ success: false, error: error.message });
    if (!req.file) return res.status(400).json({ success: false, error: 'Choose a file to upload.' });
    const folder = type === 'image' ? 'images' : 'videos';
    res.json({ success: true, url: `/${folder}/testimonials/${req.file.filename}`, size: req.file.size });
  });
});

router.post('/services/upload/:type', requireAuth, requirePrivilege('services'), (req, res) => {
  const { type } = req.params;
  if (type !== 'image' && type !== 'video') {
    return res.status(400).json({ success: false, error: 'Upload type must be image or video.' });
  }
  upload.createWorkUpload(type, 'services').single('file')(req, res, error => {
    if (error) return res.status(400).json({ success: false, error: error.message });
    if (!req.file) return res.status(400).json({ success: false, error: 'Choose a file to upload.' });
    const folder = type === 'image' ? 'images' : 'videos';
    res.json({ success: true, url: `/${folder}/services/${req.file.filename}`, size: req.file.size });
  });
});

function handleBlogImageUpload(req, res) {
  upload.createBlogImageUpload().single('file')(req, res, error => {
    if (error) {
      return res.status(400).json({ success: false, error: error.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Choose a cover image to upload.' });
    }
    res.json({
      success: true,
      url: `/images/blogs/${req.file.filename}`,
      filename: req.file.filename,
      size: req.file.size
    });
  });
}

router.post('/blogs/upload/image', requireAuth, requirePrivilege('blogs'), handleBlogImageUpload);
router.post('/blogs/upload/inline-image', requireAuth, requirePrivilege('blogs'), handleBlogImageUpload);

router.delete('/collections/:key/:id', requireAuth, async (req, res) => {
  const { key, id } = req.params;
  const priv = keyToPrivilege[key];
  if (!priv) return res.status(400).json({ success: false, error: 'Invalid collection key' });

  return requirePrivilege(priv)(req, res, async () => {
    try {
      const success = await cmsStore.deleteItem(key, id);
      res.json({ success, message: success ? 'Item deleted successfully' : 'Item not found' });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });
});

// ─── User Management & Privileges (Super Admin Only) ────────────────────────
router.post('/users', requireAuth, requirePrivilege('users'), async (req, res) => {
  try {
    const { username, email, password, role, privileges } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, error: 'Username, email and password are required' });
    }

    const existing = await cmsStore.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ success: false, error: 'A user with this email already exists' });
    }

    const user = await cmsStore.createUser({
      username,
      email,
      password,
      role: role || 'editor',
      privileges: privileges || []
    });

    res.json({ success: true, message: 'User created successfully', data: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/users/:id/privileges', requireAuth, requirePrivilege('users'), async (req, res) => {
  try {
    const { id } = req.params;
    const { privileges, role } = req.body;

    const updated = await cmsStore.updateUserPrivileges(id, privileges, role);
    res.json({ success: true, message: 'User privileges updated successfully', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/users/:id', requireAuth, requirePrivilege('users'), async (req, res) => {
  try {
    const { id } = req.params;
    if (String(id) === String(req.session.user.id)) {
      return res.status(400).json({ success: false, error: 'You cannot delete your own account' });
    }

    const success = await cmsStore.deleteUser(id);
    res.json({ success, message: success ? 'User removed' : 'User not found or cannot delete superadmin' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── SMTP Email Configuration ──────────────────────────────────────────────
router.post('/smtp', requireAuth, requirePrivilege('smtp'), async (req, res) => {
  try {
    const body = req.body || {};
    const enabled = body.enabled === true || body.enabled === 'true';
    const host = String(body.host || '').trim();
    const port = parseInt(body.port, 10) || 465;
    const user = String(body.user || '').trim();
    const fromEmail = String(body.fromEmail || '').trim();
    const leadReceiver = String(body.leadReceiver || '').trim();

    if (enabled && !host) {
      return res.status(400).json({ success: false, error: 'SMTP host is required (e.g., smtp.gmail.com).' });
    }
    if (enabled && !user) {
      return res.status(400).json({ success: false, error: 'SMTP / Gmail address is required when SMTP is enabled.' });
    }
    if (user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address for SMTP Username / Gmail.' });
    }
    if (fromEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fromEmail)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid Sender From Email address.' });
    }
    if (port < 1 || port > 65535) {
      return res.status(400).json({ success: false, error: 'Port must be between 1 and 65535 (usually 465 or 587).' });
    }

    const existing = cmsStore.getSmtpConfig();
    const hasIncomingPass = typeof body.pass === 'string' && body.pass.trim().length > 0;
    const isClearingPass = body.clearPassword === true || body.clearPassword === 'true';
    if (enabled && !hasIncomingPass && (!existing || !existing.pass || isClearingPass)) {
      return res.status(400).json({ success: false, error: 'Please enter your Gmail App Password / SMTP password.' });
    }

    if (leadReceiver) {
      const invalidReceivers = leadReceiver.split(/[,;]+/).map(s => s.trim()).filter(Boolean)
        .filter(email => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
      if (invalidReceivers.length) {
        return res.status(400).json({ success: false, error: `Invalid lead receiver email(s): ${invalidReceivers.join(', ')}` });
      }
    }

    const updatedBy = req.session.user && (req.session.user.username || req.session.user.email);
    const saved = await cmsStore.updateSmtpConfig({
      ...body,
      updatedBy
    });

    let updatedLeadSettings = cmsStore.getLeadSettings();
    if (body.formReceivers !== undefined || body.senderReceivesAll !== undefined) {
      updatedLeadSettings = await cmsStore.updateLeadSettings({
        senderReceivesAll: body.senderReceivesAll,
        formReceivers: body.formReceivers,
        clearLegacyLeadReceiver: true,
        updatedBy
      });
    }

    res.json({
      success: true,
      message: 'SMTP & per-form lead routing saved successfully!',
      data: saved,
      leadSettings: updatedLeadSettings,
      effective: mailer.getEffectiveSmtpConfig()
    });
  } catch (err) {
    console.error('SMTP save error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/smtp/test', requireAuth, requirePrivilege('smtp'), async (req, res) => {
  try {
    const body = req.body || {};
    const to = String(body.testTo || body.leadReceiver || body.user || '').trim();
    const result = await mailer.sendTestEmail({
      to,
      draftConfig: body.draftConfig || null
    });
    res.json({
      success: true,
      message: `Test email sent successfully to ${result.to}!`,
      data: result
    });
  } catch (err) {
    console.error('SMTP test error:', err.message);
    res.status(400).json({
      success: false,
      error: err.message || 'SMTP connection failed. Verify your Gmail address, App Password, host, and port.'
    });
  }
});

// ─── Integrations Marketplace ────────────────────────────────────────────────
router.post('/integrations/:id', requireAuth, requirePrivilege('integrations'), async (req, res) => {
  try {
    const updated = await cmsStore.saveIntegration(req.params.id, {
      ...(req.body || {}),
      updatedBy: req.session.user && (req.session.user.username || req.session.user.email)
    });
    res.json({ success: true, message: 'Integration saved & connected!', data: updated });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

router.post('/integrations/:id/toggle', requireAuth, requirePrivilege('integrations'), async (req, res) => {
  try {
    const enabled = req.body && (req.body.enabled === true || req.body.enabled === 'true');
    const updated = await cmsStore.toggleIntegration(
      req.params.id,
      enabled,
      req.session.user && (req.session.user.username || req.session.user.email)
    );
    res.json({ success: true, message: enabled ? 'Integration enabled' : 'Integration paused', data: updated });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

router.post('/integrations/:id/test', requireAuth, requirePrivilege('integrations'), async (req, res) => {
  try {
    const result = await integrationsService.testIntegration(req.params.id, req.body && req.body.fields ? req.body.fields : null);
    res.json({ success: true, message: result.message });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message || 'Integration test failed.' });
  }
});

router.delete('/integrations/:id', requireAuth, requirePrivilege('integrations'), async (req, res) => {
  try {
    const removed = await cmsStore.disconnectIntegration(req.params.id);
    res.json({ success: true, message: removed ? 'Integration disconnected' : 'Integration was not connected' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Lead Notification Emails & Thank-You Settings ────────────────────────────
router.post('/leads/settings', requireAuth, requirePrivilege('forms'), async (req, res) => {
  try {
    const updated = await cmsStore.updateLeadSettings({
      ...(req.body || {}),
      updatedBy: req.session.user && (req.session.user.username || req.session.user.email)
    });
    res.json({
      success: true,
      message: 'Lead email recipients & thank-you message settings saved!',
      data: updated
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ─── Secret Santa Form Admin Management ──────────────────────────────────────
router.post('/secret-santa/settings', requireAuth, requirePrivilege('forms'), async (req, res) => {
  try {
    const updated = await cmsStore.updateSecretSantaSettings({
      ...(req.body || {}),
      updatedBy: req.session.user && (req.session.user.username || req.session.user.email)
    });
    res.json({
      success: true,
      message: updated.enabled ? 'Secret Santa form is now LIVE! 🎄' : 'Secret Santa form is now DISABLED.',
      data: updated
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

router.delete('/secret-santa/entries/:id', requireAuth, requirePrivilege('forms'), async (req, res) => {
  try {
    const ok = await cmsStore.deleteSecretSantaEntry(req.params.id);
    res.json({ success: ok, message: ok ? 'Wishlist entry removed' : 'Entry not found' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Media Upload ────────────────────────────────────────────────────────────
router.post('/media/upload', requireAuth, requirePrivilege('assets'), upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }
    const fileUrl = `/images/uploads/${req.file.filename}`;
    res.json({
      success: true,
      message: 'File uploaded successfully',
      url: fileUrl,
      filename: req.file.filename,
      size: (req.file.size / 1024).toFixed(1) + ' KB'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
