'use strict';

// Page Studio content: elements in a page template carry data-cms="section.field".
// Saved edits live in cmsStore page "studio-<page>" under the "fields" section as
// { "section.field": value }. A null value means "use the original from the template".
// Pages with no saved edits are sent exactly as rendered.

const cmsStore = require('../db/cmsStore');

const studioSlug = (page) => `studio-${page}`;

// Sections shared by several pages are saved once (in "studio-shared") and apply everywhere.
// Ready to Win ("cta.*") is on Home, About Us and Our Works.
const SHARED_SLUG = 'studio-shared';
const isSharedKey = (key) => key.startsWith('cta.');

function readFields(slug) {
  return (cmsStore.getPageContent(slug) || {}).fields || {};
}

function getEdits(page) {
  const edits = {};
  for (const [key, value] of Object.entries(readFields(studioSlug(page)))) {
    if (!isSharedKey(key) && value !== null && value !== undefined) edits[key] = value;
  }
  for (const [key, value] of Object.entries(readFields(SHARED_SLUG))) {
    if (isSharedKey(key) && value !== null && value !== undefined) edits[key] = value;
  }
  return edits;
}

// ─── Drafts ───────────────────────────────────────────────────────────────────
// A draft is a set of unpublished changes: { key: value } where null = back to original.
// Saved in "studio-draft-<page>" (and "studio-draft-shared" for Ready to Win) with who/when.
// The live site never reads drafts; only the studio preview (?studio=draft, admins) does.
const draftSlug = (page) => `studio-draft-${page}`;
const SHARED_DRAFT_SLUG = 'studio-draft-shared';

function readDraft(slug) {
  const d = (cmsStore.getPageContent(slug) || {}).draft;
  return d && d.fields ? d : { fields: {}, savedAt: null, savedBy: null };
}

function getDraft(page) {
  const own = readDraft(draftSlug(page));
  const shared = readDraft(SHARED_DRAFT_SLUG);
  const fields = {};
  for (const [k, v] of Object.entries(own.fields)) if (!isSharedKey(k)) fields[k] = v;
  for (const [k, v] of Object.entries(shared.fields)) if (isSharedKey(k)) fields[k] = v;
  // newest save wins for the "saved at / by" line
  const latest = [own, shared].filter(d => d.savedAt).sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)))[0];
  return { fields, savedAt: latest ? latest.savedAt : null, savedBy: latest ? latest.savedBy : null };
}

async function saveDraft(page, fields, user) {
  const own = {}, shared = {};
  for (const [k, v] of Object.entries(fields)) (isSharedKey(k) ? shared : own)[k] = v;
  const meta = { savedAt: new Date().toISOString(), savedBy: user || 'admin' };
  await cmsStore.replacePageSection(draftSlug(page), 'draft', Object.keys(own).length ? { fields: own, ...meta } : null);
  // the shared draft (Ready to Win) is only touched when this save has shared changes,
  // or when the editor removed the shared changes they had loaded
  await cmsStore.replacePageSection(SHARED_DRAFT_SLUG, 'draft', Object.keys(shared).length ? { fields: shared, ...meta } : null);
  return getDraft(page);
}

async function clearDraft(page) {
  await cmsStore.replacePageSection(draftSlug(page), 'draft', null);
  await cmsStore.replacePageSection(SHARED_DRAFT_SLUG, 'draft', null);
}

// ─── Version history ─────────────────────────────────────────────────────────
// Before each publish the page's live edits (incl. shared Ready to Win) are saved as a version.
// Restoring a version publishes it again; the version replaced is saved first, so nothing is lost.
const historySlug = (page) => `studio-history-${page}`;
const HISTORY_MAX = 25;

function liveSnapshot(page) {
  const fields = {};
  for (const [k, v] of Object.entries(readFields(studioSlug(page)))) if (!isSharedKey(k) && v !== null && v !== undefined) fields[k] = v;
  for (const [k, v] of Object.entries(readFields(SHARED_SLUG))) if (isSharedKey(k) && v !== null && v !== undefined) fields[k] = v;
  return fields;
}

function getHistory(page) {
  const list = (cmsStore.getPageContent(historySlug(page)) || {}).versions;
  return Array.isArray(list) ? list : [];
}

async function pushHistory(page, user, note) {
  const list = getHistory(page);
  list.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: new Date().toISOString(), by: user || 'admin', note: note || '', fields: liveSnapshot(page) });
  await cmsStore.replacePageSection(historySlug(page), 'versions', list.slice(0, HISTORY_MAX));
}

async function restoreHistory(page, id, user) {
  const v = getHistory(page).find(x => x.id === id);
  if (!v) return null;
  await pushHistory(page, user, 'Before restoring a version from ' + v.at);
  // every key that is live now but not in the version goes back to the template original
  const now = liveSnapshot(page);
  const own = {}, shared = {};
  for (const k of new Set([...Object.keys(now), ...Object.keys(v.fields)])) {
    const val = Object.prototype.hasOwnProperty.call(v.fields, k) ? v.fields[k] : null;
    (isSharedKey(k) ? shared : own)[k] = val;
  }
  if (Object.keys(own).length) await cmsStore.updatePageSection(studioSlug(page), 'fields', own);
  if (Object.keys(shared).length) await cmsStore.updatePageSection(SHARED_SLUG, 'fields', shared);
  await clearDraft(page);
  return v;
}

// published edits with a draft on top (null in the draft = original template value)
function getDraftEdits(page) {
  const edits = getEdits(page);
  for (const [k, v] of Object.entries(getDraft(page).fields)) {
    if (v === null || v === undefined) delete edits[k];
    else edits[k] = v;
  }
  return edits;
}

// Only allow site paths, https links, or mailto/tel for button links
const safeHref = (url) => {
  const u = String(url).trim();
  return /^(\/(?!\/)[^"<>\s]*|https?:\/\/[^"<>\s]+|mailto:[^"<>\s]+|tel:[+0-9() -]+|#[\w-]*)$/i.test(u) ? u : null;
};

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Light formatting inside text: **bold**, *italic*, [words](/link). Runs on already-escaped text.
const unescapeHtml = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const inlineMarks = (escaped) => escaped
  .replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (m, label, url) => {
    const href = safeHref(unescapeHtml(url));
    if (!href) return m;
    const ext = /^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${escapeHtml(href)}"${ext}>${label}</a>`;
  })
  .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');
// Text -> HTML; new lines become <br>
const textToHtml = (text) => inlineMarks(escapeHtml(text)).replace(/\r?\n/g, '<br>');
// One item per line -> <li> items
const listToHtml = (text) => String(text).split(/\r?\n/).map(s => s.trim()).filter(Boolean)
  .map(item => `<li>${inlineMarks(escapeHtml(item))}</li>`).join('');

// Only allow site-relative image paths or http(s) URLs
const safeImageUrl = (url) => (/^(\/(?!\/)|https?:\/\/)[^"<>\s]*$/i.test(String(url).trim()) ? String(url).trim() : null);
// One image URL per line -> slider slides (same markup as the newsletter slider)
const galleryToHtml = (text) => String(text).split(/\r?\n/).map(safeImageUrl).filter(Boolean)
  .map(url => `<div class="splide__slide"><img src="${escapeHtml(url)}" loading="lazy" alt="" class="splide__img"></div>`).join('');

function applyEdits(html, edits) {
  const keys = Object.keys(edits);
  if (!keys.length) return html;

  for (const key of keys) {
    const marker = `data-cms="${key}"`;
    let from = 0;
    let idx;
    while ((idx = html.indexOf(marker, from)) !== -1) {
      const tagStart = html.lastIndexOf('<', idx);
      const openEnd = html.indexOf('>', idx);
      const tagName = (html.slice(tagStart + 1).match(/^([a-zA-Z0-9]+)/) || [])[1];
      if (tagStart === -1 || openEnd === -1 || !tagName) { from = idx + marker.length; continue; }
      const openTag = html.slice(tagStart, openEnd + 1);
      const type = (openTag.match(/data-cms-type="([^"]+)"/) || [])[1] || 'text';
      if (type === 'link') { from = openEnd + 1; continue; } // edited elsewhere in the admin, never here

      if (type === 'image' || type === 'href' || type === 'bg') {
        // these only change an attribute on the tag itself
        let newTag = openTag;
        if (type === 'image') {
          const url = safeImageUrl(edits[key]);
          if (url) newTag = openTag.replace(/\s(srcset|sizes)="[^"]*"/g, '').replace(/\ssrc="[^"]*"/, ` src="${escapeHtml(url)}"`);
        } else if (type === 'href') {
          const url = safeHref(edits[key]);
          if (url) newTag = openTag.replace(/\shref="[^"]*"/, ` href="${escapeHtml(url)}"`);
        } else {
          const url = safeImageUrl(edits[key]);
          if (url) newTag = openTag.replace(/\sstyle="[^"]*"/, ` style="background-image:url('${escapeHtml(url).replace(/'/g, '%27')}')"`);
        }
        if (newTag !== openTag) html = html.slice(0, tagStart) + newTag + html.slice(openEnd + 1);
        from = tagStart + newTag.length; // continue after this tag
        continue;
      }

      // find the matching closing tag (same tag name, counting nesting)
      const re = new RegExp(`<(/?)${tagName}\\b[^>]*>`, 'gi');
      re.lastIndex = openEnd + 1;
      let depth = 1;
      let m;
      let closeStart = -1;
      while ((m = re.exec(html))) {
        depth += m[1] ? -1 : 1;
        if (depth === 0) { closeStart = m.index; break; }
      }
      if (closeStart === -1) { from = openEnd + 1; continue; }

      if (type === 'gallery' && !galleryToHtml(edits[key])) { from = openEnd + 1; continue; } // never empty the slider
      const inner = type === 'list' ? listToHtml(edits[key])
        : type === 'gallery' ? galleryToHtml(edits[key])
        : textToHtml(edits[key]);
      html = html.slice(0, openEnd + 1) + inner + html.slice(closeStart);
      from = openEnd + 1;
    }
  }
  return applyStyleEdits(html, edits);
}

// ─── Styles, backgrounds, alt text ───────────────────────────────────────────
// "<key>__style" = JSON {color, font, weight, scale, bg, fx, fy}; "<key>__alt" = image alt text.
// "<section>.section__style" styles the section tagged data-cms-sec="<section>".
// These only ADD to a tag's style/alt attributes — the page structure never changes.
const HEX = /^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/;
const FONTS = { lufga: "Lufga, Arial, sans-serif", outfit: "Outfit, Arial, sans-serif" };
function styleToCss(raw) {
  let s; try { s = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return ''; }
  if (!s || typeof s !== 'object') return '';
  const css = [];
  if (HEX.test(s.color || '')) css.push(`color:${s.color} !important`);
  if (FONTS[s.font]) css.push(`font-family:${FONTS[s.font]} !important`);
  if ([300, 400, 500, 600, 700, 800].includes(Number(s.weight))) css.push(`font-weight:${Number(s.weight)} !important`);
  const scale = Number(s.scale);
  if (scale && scale !== 1 && scale >= 0.7 && scale <= 1.6) css.push(`zoom:${scale}`);
  if (s.hidden === true) css.push('display:none !important'); // "Hide this section"
  if (HEX.test(s.bg || '')) css.push(`background-color:${s.bg} !important`, 'background-image:none !important');
  const fx = Number(s.fx), fy = Number(s.fy);
  if (s.fx !== undefined && fx >= 0 && fx <= 100 && fy >= 0 && fy <= 100) css.push(`object-position:${fx}% ${fy}% !important`);
  return css.join(';');
}
function editOpenTags(html, marker, change) {
  let from = 0, idx;
  while ((idx = html.indexOf(marker, from)) !== -1) {
    const tagStart = html.lastIndexOf('<', idx);
    const openEnd = html.indexOf('>', idx);
    if (tagStart === -1 || openEnd === -1) break;
    const openTag = html.slice(tagStart, openEnd + 1);
    const newTag = change(openTag);
    html = html.slice(0, tagStart) + newTag + html.slice(openEnd + 1);
    from = tagStart + newTag.length;
  }
  return html;
}
function applyStyleEdits(html, edits) {
  for (const [key, value] of Object.entries(edits)) {
    if (key.endsWith('__style')) {
      const base = key.slice(0, -'__style'.length);
      const css = styleToCss(value);
      if (!css) continue;
      const marker = base.endsWith('.section') ? `data-cms-sec="${base.slice(0, -'.section'.length)}"` : `data-cms="${base}"`;
      html = editOpenTags(html, marker, tag => {
        const m = tag.match(/\sstyle="([^"]*)"/);
        if (m) return tag.replace(m[0], ` style="${m[1].replace(/;?\s*$/, ';')}${escapeHtml(css)}"`);
        return tag.replace(/(\/?>)$/, ` style="${escapeHtml(css)}"$1`);
      });
    } else if (key.endsWith('__alt')) {
      const base = key.slice(0, -'__alt'.length);
      const alt = escapeHtml(String(value).slice(0, 300));
      html = editOpenTags(html, `data-cms="${base}"`, tag =>
        /\salt="[^"]*"/.test(tag) ? tag.replace(/\salt="[^"]*"/, ` alt="${alt}"`) : tag.replace(/(\/?>)$/, ` alt="${alt}"$1`));
    }
  }
  return html;
}

// res.render replacement for pages the studio can edit
function renderWithEdits(res, view, data, page) {
  res.render(view, data, (err, html) => {
    if (err) {
      if (res.req && typeof res.req.next === 'function') return res.req.next(err);
      console.error(err);
      return res.status(500).send('Server error');
    }
    let out = html;
    // the studio asks for the untouched template (to know each item's original) — admins only
    const req = res.req || {};
    const wantsOriginal = req.query && req.query.studio === 'original' && req.session && req.session.user;
    if (wantsOriginal) return res.set('Cache-Control', 'no-store').send(html);
    // the studio preview shows the saved draft on top of the live edits — admins only
    const wantsDraft = req.query && req.query.studio === 'draft' && req.session && req.session.user;
    try { out = applyEdits(html, wantsDraft ? getDraftEdits(page) : getEdits(page)); } catch (e) { console.warn('Studio edits not applied:', e.message); }
    if (wantsDraft) res.set('Cache-Control', 'no-store');
    res.send(out);
  });
}

module.exports = {
  studioSlug, SHARED_SLUG, isSharedKey, readFields, safeHref, getEdits, applyEdits, renderWithEdits,
  getDraft, saveDraft, clearDraft, getHistory, pushHistory, restoreHistory, styleToCss
};
