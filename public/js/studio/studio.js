/* Cloutgency Studio — Pages Editor (browser side)
 * Edits are kept as { key: value } in `pending` until they are saved as a draft or published.
 *   "<section>.<field>"     text / image / link value
 *   "<key>__style"          style settings (JSON, see /js/cms-css.js); desktop at the top, "tablet"/"phone" overrides
 *   "<key>__css"            custom CSS from the Code tab
 *   "<key>__alt"            image alt text
 * "<section>.section__…" belongs to the whole section (the tag with data-cms-sec).
 */
(() => {
  'use strict';
  const CFG = window.STUDIO_CFG, Css = window.CmsCss;
  const PAGE = CFG.page;
  let SAVED = CFG.saved || {};
  let DRAFT = CFG.draft || { fields: {} };
  let pending = JSON.parse(JSON.stringify(DRAFT.fields || {}));
  const SECTION_NAMES = PAGE === 'about' ? {
    hero: 'Hero', story: 'Our Story', principles: 'Guiding Principles', team: 'Meet Our Team', stories: 'Customer Stories', cta: 'Ready to Win'
  } : {
    hero: 'Hero (desktop)', heroMobile: 'Hero (phone)', clients: 'Our Clients', services: 'Our Services',
    stories: 'Customer Stories', work: 'Our Work', cta: 'Ready to Win', newsletter: 'Newsletter'
  };
  const DEVICE_W = { desktop: 1280, tablet: 768, phone: 390 };
  const DEVICE_NAME = { desktop: 'Desktop', tablet: 'Tablet', phone: 'Phone' };
  const MOTION_PROPS = ['anim', 'dur', 'delay', 'ease', 'hover'];

  const $ = (id) => document.getElementById(id);
  const frame = $('preview'), navList = $('navList'), stage = $('stage'), frameWrap = $('frameWrap');
  const inspHead = $('inspHead'), inspTabs = $('inspTabs'), inspBody = $('inspBody');
  const floatBar = $('floatBar'), hoverTag = $('hoverTag');
  const publishBtn = $('publishBtn'), draftBtn = $('draftBtn'), discardBtn = $('discardBtn'), editDraftBtn = $('editDraftBtn');
  const mainAction = $('mainAction'), menuToggle = $('menuToggle'), actionMenu = $('actionMenu'), statusEl = $('status');

  let fields = {}, order = [], doc = null, selected = null, editingEl = null;
  let device = 'desktop', scale = 1, busyLabel = '', previewing = false, RAW = null;
  const ORIGINALS = {}, ORIG_ALT = {};
  const tabFor = { item: 'content', section: 'design' };

  // ───────────────────────── small helpers ─────────────────────────
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const hasPending = (k) => has(pending, k);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const stable = (o) => JSON.stringify(Object.keys(o).sort().reduce((a, k) => { a[k] = o[k]; return a; }, {}));
  const relatedKeys = (key) => [key, key + '__style', key + '__alt', key + '__css'];
  const extraBase = (k) => { const m = /^(.+)__(style|alt|css)$/.exec(k); return m ? m[1] : null; };
  const isSec = (key) => /\.section$/.test(key || '');
  const secOf = (key) => key.split('.')[0];
  const store = {
    get(k, d) { try { const v = localStorage.getItem('studio.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('studio.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  let draftSnapshot = stable(pending);
  const draftDirty = () => stable(pending) !== draftSnapshot;
  const hasServerDraft = () => !!DRAFT.savedAt && Object.keys(DRAFT.fields || {}).length > 0;
  const inDraft = (key) => DRAFT.fields && has(DRAFT.fields, key) && DRAFT.fields[key] === pending[key];
  function fmtTime(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const ICONS = {
    text: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    gallery: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 2h12a2 2 0 0 1 2 2v12"/>',
    cube: '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/>',
    section: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    chev: '<path d="M9 6l6 6-6 6"/>', chevDown: '<path d="M6 9l6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    check: '<path d="M5 12l5 5L20 7"/>', alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    play: '<path d="M7 4l13 8-13 8z"/>', code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>',
    design: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/><path d="M12 21a2.5 2.5 0 0 1 0-5h2a3 3 0 0 0 3-3"/>',
    motion: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', content: '<path d="M4 6h16M4 12h10M4 18h7"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', wand: '<path d="M15 4V2M15 10V8M11 6h2M17 6h2M4 20L14 10"/>',
    desktop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    tablet: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    alignL: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>', alignC: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',
    alignR: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>', alignJ: '<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>',
    strike: '<path d="M5 12h14"/><path d="M16 7a4 4 0 0 0-4-2c-2.2 0-4 1.2-4 3"/><path d="M8 17a4 4 0 0 0 4 2c2.2 0 4-1.2 4-3"/>',
    underline: '<path d="M7 4v6a5 5 0 0 0 10 0V4M5 20h14"/>', overline: '<path d="M5 4h14M7 8v4a5 5 0 0 0 10 0V8"/>',
    ltr: '<path d="M10 4v9M14 4v9M9 4h7M10 4a3 3 0 0 0 0 6"/><path d="M5 18h14M16 15l3 3-3 3"/>',
    rtl: '<path d="M10 4v9M14 4v9M9 4h7M10 4a3 3 0 0 0 0 6"/><path d="M19 18H5M8 15l-3 3 3 3"/>',
    scroll: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>', crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2"/>',
    boxB: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="7" y="9" width="10" height="6" rx="1" stroke-dasharray="2 2"/>',
    boxC: '<rect x="3" y="5" width="18" height="14" rx="2" stroke-dasharray="2 2"/><rect x="7" y="9" width="10" height="6" rx="1"/>',
    rocket: '<path d="M12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    history: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    pipette: '<path d="M2 22l1-1h3l9-9M3 21v-3l9-9"/><path d="M15 6l3-3a2.1 2.1 0 0 1 3 3l-3 3 1 1-2 2-6-6 2-2z"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', page: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    cursor: '<path d="M4 4l7 17 2.5-7.5L21 11z"/>'
  };
  const ico = (n, style) => '<svg class="i" viewBox="0 0 24 24"' + (style ? ' style="' + style + '"' : '') + '>' + (ICONS[n] || '') + '</svg>';
  const typeIcon = (t) => ({ image: 'image', bg: 'image', gallery: 'gallery', list: 'list', link: 'cube', href: 'link' }[t] || 'text');
  const typeName = (t) => ({ image: 'Image', bg: 'Background image', gallery: 'Image slider', list: 'List', link: 'From Content Collections', href: 'Link' }[t] || 'Text');

  // ───────────────────────── toasts + confetti ─────────────────────────
  function toast(msg, kind) {
    if (kind === true) kind = 'error';
    const host = $('toasts'), t = document.createElement('div');
    t.className = 'toast ' + (kind || 'ok');
    t.innerHTML = '<span class="ti">' + ico(kind === 'error' ? 'alert' : kind === 'info' ? 'info' : 'check') + '</span><span>' + esc(msg) + '</span>';
    host.appendChild(t);
    while (host.children.length > 3) host.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, kind === 'error' ? 5000 : 3400);
  }
  function confetti() {
    const cv = $('confetti'), ctx = cv.getContext('2d');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cv.width = innerWidth; cv.height = innerHeight;
    const colors = ['#FFD700', '#FFB300', '#FF6A9A', '#FFF8DB', '#9B8CFF', '#ffffff'];
    const bits = Array.from({ length: 160 }, () => ({
      x: innerWidth - 160 + (Math.random() - 0.5) * 120, y: 40, vx: (Math.random() - 0.75) * 16, vy: Math.random() * -6 - 2,
      s: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colors[(Math.random() * colors.length) | 0]
    }));
    let frameNo = 0;
    (function tick() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      bits.forEach((b) => {
        b.vy += 0.32; b.vx *= 0.985; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); ctx.restore();
      });
      if (++frameNo < 170) requestAnimationFrame(tick); else ctx.clearRect(0, 0, cv.width, cv.height);
    })();
  }

  // ───────────────────────── splash ─────────────────────────
  const splash = $('splash'), splashStart = Date.now();
  (function greet() {
    const h = new Date().getHours();
    const name = String(CFG.user || '').split(/[@\s.]/)[0];
    $('splashHi').textContent = (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + (name ? ', ' + name : '');
  })();
  function hideSplash() {
    const wait = Math.max(0, 1100 - (Date.now() - splashStart));
    setTimeout(() => { splash.classList.add('out'); setTimeout(() => splash.remove(), 600); }, wait);
  }
  splash.addEventListener('click', () => { splash.classList.add('out'); setTimeout(() => splash.remove(), 600); });

  // ───────────────────────── reading / writing values ─────────────────────────
  function readText(el) {
    function walk(node) {
      let out = '';
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) out += n.nodeValue.replace(/[ \t\r\n]+/g, ' ');
        else if (n.nodeName === 'BR') out += '\n';
        else if (n.nodeType === 1) {
          const inner = walk(n), tag = n.nodeName;
          if (!inner.trim()) out += inner;
          else if (tag === 'A' && n.getAttribute('href') && !n.hasAttribute('data-cms')) out += '[' + inner + '](' + n.getAttribute('href') + ')';
          else if (tag === 'STRONG' || tag === 'B') out += '**' + inner + '**';
          else if (tag === 'EM' || tag === 'I') out += '*' + inner + '*';
          else out += inner;
        }
      });
      return out;
    }
    return walk(el).replace(/ *\n */g, '\n').replace(/^ +| +$/g, '');
  }
  const SAFE_HREF = /^(\/(?!\/)[^"<>\s]*|https?:\/\/[^"<>\s]+|mailto:[^"<>\s]+|tel:[+0-9() -]+|#[\w-]*)$/i;
  function fmtInline(text) {
    return esc(text)
      .replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (m, label, url) => {
        const u = url.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
        if (!SAFE_HREF.test(u)) return m;
        return '<a href="' + esc(u) + '"' + (/^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + label + '</a>';
      })
      .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }
  function readValue(f) {
    const el = f.els[0];
    if (f.type === 'image') return el.getAttribute('src') || '';
    if (f.type === 'href') return el.getAttribute('href') || '';
    if (f.type === 'bg') { const m = /url\(["']?([^"')]+)["']?\)/.exec(el.getAttribute('style') || ''); return m ? m[1] : ''; }
    if (f.type === 'gallery') return Array.prototype.filter.call(el.querySelectorAll('img'), (img) => !img.closest('.splide__slide--clone'))
      .map((img) => img.getAttribute('src') || '').filter(Boolean).join('\n');
    if (f.type === 'list') return Array.prototype.map.call(el.querySelectorAll('li'), (li) => readText(li)).join('\n');
    return readText(el);
  }
  function currentValue(key) {
    if (has(pending, key)) return pending[key] === null ? fields[key].original : pending[key];
    return readValue(fields[key]);
  }
  function paint(key, value) {
    const f = fields[key];
    if (!f || f.type === 'gallery') return; // the slider is rebuilt by the page after saving
    f.els.forEach((el) => {
      if (f.type === 'href') el.setAttribute('href', value);
      else if (f.type === 'bg') el.style.backgroundImage = "url('" + String(value).replace(/'/g, '%27') + "')";
      else if (f.type === 'image') { el.removeAttribute('srcset'); el.removeAttribute('sizes'); el.setAttribute('src', value); }
      else if (f.type === 'list') el.innerHTML = String(value).split('\n').map((s) => s.trim()).filter(Boolean).map((s) => '<li>' + fmtInline(s) + '</li>').join('');
      else el.innerHTML = fmtInline(value);
    });
  }
  function isVisible(el) {
    if (!el || !el.getClientRects().length) return false;
    const cs = doc.defaultView.getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none';
  }
  const secEls = (sec) => doc ? Array.from(doc.querySelectorAll('[data-cms-sec="' + sec + '"]')) : [];
  const elsOf = (key) => isSec(key) ? secEls(key.slice(0, -8)) : (fields[key] ? fields[key].els : []);
  const visibleEl = (key) => elsOf(key).filter(isVisible)[0] || null;

  // ───────────────────────── styles ─────────────────────────
  const extraValue = (k) => has(pending, k) ? (pending[k] === null ? '' : pending[k]) : (has(SAVED, k) ? SAVED[k] : '');
  function getStyle(key) { try { const o = JSON.parse(extraValue(key + '__style') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  const layersOf = (st) => device === 'desktop' ? [st] : device === 'tablet' ? [st, st.tablet || {}] : [st, st.tablet || {}, st.phone || {}];
  const pget = (o, p) => p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
  function effVal(key, p, root) {
    const st = getStyle(key);
    if (root) return pget(st, p);
    let v; layersOf(st).forEach((l) => { const x = pget(l, p); if (x !== undefined) v = x; });
    return v;
  }
  function stateOf(key, p, root) {
    const st = getStyle(key);
    if (root || device === 'desktop') return pget(st, p) !== undefined ? 'set' : '';
    if (pget(st[device] || {}, p) !== undefined) return 'set';
    return layersOf(st).slice(0, -1).some((l) => pget(l, p) !== undefined) ? 'inh' : '';
  }
  function setVal(key, p, v, root) {
    const st = getStyle(key);
    const layer = (root || device === 'desktop') ? st : (st[device] = st[device] || {});
    const parts = p.split('.');
    const empty = (x) => x === '' || x === null || x === undefined || (Array.isArray(x) && !x.length);
    if (parts.length === 2) {
      const cur = Object.assign({}, effVal(key, parts[0], root) || {});
      if (empty(v)) delete cur[parts[1]]; else cur[parts[1]] = v;
      if (Object.keys(cur).length) layer[parts[0]] = cur; else delete layer[parts[0]];
    } else if (empty(v)) delete layer[p];
    else layer[p] = v;
    commitStyle(key, st);
  }
  function commitStyle(key, st) {
    ['tablet', 'phone'].forEach((b) => { if (st[b] && !Object.keys(st[b]).length) delete st[b]; });
    if (st.scale !== undefined && Number(st.scale) === 1) delete st.scale;
    if (st.hidden === true) { st.hideOn = ['desktop', 'tablet', 'phone']; delete st.hidden; }
    if (Array.isArray(st.hideOn) && !st.hideOn.length) delete st.hideOn;
    setExtra(key + '__style', Object.keys(st).length ? stable(st) : '');
    syncControls();
  }
  function setExtra(k, value) {
    recordUndo(k);
    const live = has(SAVED, k) ? SAVED[k] : '';
    if (value === live) delete pending[k];
    else pending[k] = value === '' ? null : value;
    const base = extraBase(k);
    refreshCss();
    if (/__alt$/.test(k) && fields[base]) paintAlt(base);
    updateStatus();
    refreshBadge();
  }
  function paintAlt(key) {
    const f = fields[key]; if (!f || f.type !== 'image') return;
    const alt = extraValue(key + '__alt');
    f.els.forEach((el) => el.setAttribute('alt', alt || ORIG_ALT[key] || ''));
  }
  function mergedEdits() {
    const m = Object.assign({}, SAVED);
    Object.keys(pending).forEach((k) => { if (pending[k] === null) delete m[k]; else m[k] = pending[k]; });
    return m;
  }
  // the preview gets the same stylesheet as the live page, except hidden items show faded so they can still be edited
  function refreshCss() {
    if (!doc || !doc.head) return;
    const m = mergedEdits(), forCss = {}, faded = [];
    Object.keys(m).forEach((k) => {
      if (/__css$/.test(k)) forCss[k] = m[k];
      else if (/__style$/.test(k)) {
        const s = JSON.parse(JSON.stringify(Css.parse(m[k])));
        if (Css.hiddenOn(s).indexOf(device) !== -1) faded.push(Css.selectorFor(k.slice(0, -7)));
        delete s.hidden; delete s.hideOn;
        forCss[k] = s;
      }
    });
    let el = doc.getElementById('cms-studio-css');
    if (!el) { el = doc.createElement('style'); el.id = 'cms-studio-css'; doc.head.appendChild(el); }
    el.textContent = Css.build(forCss).css;
    doc.querySelectorAll('.cms-faded').forEach((e) => e.classList.remove('cms-faded'));
    faded.filter(Boolean).forEach((s) => doc.querySelectorAll(s).forEach((e) => e.classList.add('cms-faded')));
    requestAnimationFrame(positionOverlays);
  }
  function computedOf(key) {
    const el = visibleEl(key);
    return el ? doc.defaultView.getComputedStyle(el) : null;
  }

  // ───────────────────────── status + action button ─────────────────────────
  function updateStatus() {
    const n = Object.keys(pending).length, dirty = draftDirty(), pill = $('statusPill');
    publishBtn.disabled = n === 0;
    $('publishCount').textContent = n ? String(n) : '';
    draftBtn.disabled = !dirty;
    editDraftBtn.disabled = !(dirty && hasServerDraft());
    discardBtn.disabled = !(hasServerDraft() || n);
    if (dirty) {
      statusEl.textContent = 'Unsaved changes'; pill.className = 'status-pill dirty';
      pill.title = n + ' change' + (n === 1 ? '' : 's') + ' not saved yet. Save as draft to keep them.';
    } else if (hasServerDraft()) {
      statusEl.textContent = 'Draft · ' + fmtTime(DRAFT.savedAt) + (DRAFT.savedBy ? ' by ' + DRAFT.savedBy : '');
      pill.className = 'status-pill draft'; pill.title = n + ' change' + (n === 1 ? '' : 's') + ' in the draft, not live yet.';
    } else {
      statusEl.textContent = 'Live'; pill.className = 'status-pill live'; pill.title = 'Everything here is live on the website.';
    }
    if (busyLabel) { mainAction.textContent = busyLabel; mainAction.disabled = true; mainAction.dataset.act = ''; }
    else if (dirty) { mainAction.textContent = 'Save draft'; mainAction.disabled = false; mainAction.dataset.act = 'draft'; }
    else if (n) { mainAction.textContent = 'Publish live'; mainAction.disabled = false; mainAction.dataset.act = 'publish'; }
    else { mainAction.textContent = 'Up to date'; mainAction.disabled = true; mainAction.dataset.act = ''; }
    navList.querySelectorAll('[data-key]').forEach((b) => b.classList.toggle('changed', relatedKeys(b.dataset.key).some(hasPending)));
    navList.querySelectorAll('.lsec').forEach((s) => {
      const sec = s.dataset.sec;
      s.querySelector('.lsec-head').classList.toggle('changed', Object.keys(pending).some((k) => k.split('.')[0] === sec));
      const eye = s.querySelector('.lsec-eye');
      if (eye) {
        const off = Css.hiddenOn(getStyle(sec + '.section')).indexOf(device) !== -1;
        eye.classList.toggle('off', off); eye.innerHTML = ico(off ? 'eyeOff' : 'eye');
        eye.title = (off ? 'Show' : 'Hide') + ' this section on ' + DEVICE_NAME[device];
      }
    });
    refreshUndoButtons();
    refreshTabDots();
  }
  function setBusy(label) { busyLabel = label || ''; closeMenus(); updateStatus(); }

  // ───────────────────────── layers panel ─────────────────────────
  const openSecs = store.get('openSecs.' + PAGE, null);
  function buildNav() {
    const groups = {}, groupOrder = [];
    order.forEach((key) => { const sec = secOf(key); if (!groups[sec]) { groups[sec] = []; groupOrder.push(sec); } groups[sec].push(key); });
    const secs = {};
    doc.querySelectorAll('[data-cms-sec]').forEach((el) => {
      const sec = el.getAttribute('data-cms-sec'); secs[sec] = true;
      if (!groups[sec]) { groups[sec] = []; groupOrder.push(sec); }
    });
    $('layerCount').textContent = groupOrder.length + ' sections · ' + order.length + ' items';
    navList.innerHTML = groupOrder.map((sec) => {
      const open = openSecs ? openSecs.indexOf(sec) !== -1 : false;
      return '<div class="lsec' + (open ? ' open' : '') + '" data-sec="' + esc(sec) + '">' +
        '<div class="lsec-head"' + (secs[sec] ? ' data-key="' + esc(sec) + '.section"' : '') + '>' +
        '<button type="button" class="lsec-chev" aria-label="Open or close">' + ico('chev') + '</button>' +
        '<button type="button" class="lsec-name"><span class="sq">' + ico('section') + '</span><span>' + esc(SECTION_NAMES[sec] || sec) + '</span><span class="cnt">' + groups[sec].length + '</span></button>' +
        '<i class="dot"></i>' +
        (secs[sec] ? '<button type="button" class="lsec-eye" aria-label="Hide or show">' + ico('eye') + '</button>' : '') +
        '</div><div class="lsec-items">' +
        groups[sec].map((key) => {
          const f = fields[key];
          return '<button type="button" class="litem" data-key="' + esc(key) + '" title="' + esc(typeName(f.type)) + '"><span class="ti">' + ico(typeIcon(f.type)) + '</span><span class="l">' + esc(f.label) + '</span><i class="dot"></i></button>';
        }).join('') + '</div></div>';
    }).join('');
    navList.querySelectorAll('.lsec').forEach((s) => {
      const sec = s.dataset.sec, head = s.querySelector('.lsec-head');
      const toggle = (force) => {
        s.classList.toggle('open', force);
        store.set('openSecs.' + PAGE, Array.from(navList.querySelectorAll('.lsec.open')).map((x) => x.dataset.sec));
      };
      s.querySelector('.lsec-chev').addEventListener('click', () => toggle());
      s.querySelector('.lsec-name').addEventListener('click', () => {
        if (head.dataset.key) select(head.dataset.key, true); else toggle();
        toggle(true);
      });
      const eye = s.querySelector('.lsec-eye');
      if (eye) eye.addEventListener('click', (e) => { e.stopPropagation(); toggleHidden(sec + '.section'); });
    });
    navList.querySelectorAll('.litem').forEach((b) => b.addEventListener('click', () => select(b.dataset.key, true)));
    filterLayers();
    updateStatus();
  }
  function toggleHidden(key) {
    const st = getStyle(key), hide = Css.hiddenOn(st).slice(), i = hide.indexOf(device);
    if (i === -1) hide.push(device); else hide.splice(i, 1);
    delete st.hidden; st.hideOn = hide;
    commitStyle(key, st);
    toast((i === -1 ? 'Hidden on ' : 'Showing again on ') + DEVICE_NAME[device] + (i === -1 ? ' — it shows faded here so you can still edit it' : ''), 'info');
    if (selected === key) renderInspector();
  }
  function filterLayers() {
    const q = $('layerSearch').value.trim().toLowerCase();
    navList.querySelectorAll('.lsec').forEach((s) => {
      const secName = s.querySelector('.lsec-name span:nth-child(2)').textContent.toLowerCase();
      let any = false;
      s.querySelectorAll('.litem').forEach((it) => {
        const hit = !q || secName.indexOf(q) !== -1 || it.textContent.toLowerCase().indexOf(q) !== -1;
        it.style.display = hit ? '' : 'none'; any = any || hit;
      });
      s.style.display = !q || any || secName.indexOf(q) !== -1 ? '' : 'none';
      if (q && any) s.classList.add('open');
    });
  }
  $('layerSearch').addEventListener('input', filterLayers);
  function markActiveLayer() {
    navList.querySelectorAll('[data-key]').forEach((b) => b.classList.toggle('active', b.dataset.key === selected));
    const act = navList.querySelector('.litem.active, .lsec-head.active');
    if (act) {
      const s = act.closest('.lsec'); if (s && !s.classList.contains('open')) s.classList.add('open');
      const r = act.getBoundingClientRect(), nr = navList.getBoundingClientRect();
      if (r.top < nr.top || r.bottom > nr.bottom) act.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  // ───────────────────────── selection ─────────────────────────
  function select(key, scroll) {
    if (!doc) return;
    if (editingEl && editingEl.getAttribute('data-cms') !== key) stopInlineEdit();
    if (!isSec(key) && !fields[key]) return;
    if (isSec(key) && !secEls(key.slice(0, -8)).length) return;
    selected = key; hoverTag.hidden = true;
    doc.querySelectorAll('.cms-selected').forEach((el) => el.classList.remove('cms-selected'));
    elsOf(key).forEach((el) => el.classList.add('cms-selected'));
    markActiveLayer();
    const vis = visibleEl(key);
    if (scroll && vis) vis.scrollIntoView({ block: isSec(key) ? 'start' : 'center', behavior: 'smooth' });
    renderInspector();
    showFloatBar();
    updateCrumbs();
  }
  function deselect() {
    selected = null; stopInlineEdit();
    if (doc) doc.querySelectorAll('.cms-selected').forEach((el) => el.classList.remove('cms-selected'));
    markActiveLayer(); floatBar.hidden = true; renderInspector(); updateCrumbs();
  }
  function updateCrumbs() {
    const path = $('crumbPath');
    let html = '<button type="button" data-crumb="">' + esc(CFG.name) + '</button>';
    if (selected) {
      const sec = secOf(selected);
      html += '<i>/</i>' + (secEls(sec).length ? '<button type="button" data-crumb="' + esc(sec) + '.section">' + esc(SECTION_NAMES[sec] || sec) + '</button>' : '<span>' + esc(SECTION_NAMES[sec] || sec) + '</span>');
      if (!isSec(selected)) html += '<i>/</i><b>' + esc(fields[selected].label) + '</b>';
    }
    path.innerHTML = html;
    path.querySelectorAll('[data-crumb]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.crumb) select(b.dataset.crumb, true); else deselect(); }));
    updateDims();
  }
  function updateDims() {
    const chip = $('dimChip'), el = selected && doc ? visibleEl(selected) : null;
    if (!el) { chip.hidden = true; return; }
    const r = el.getBoundingClientRect();
    chip.hidden = false; chip.textContent = Math.round(r.width) + ' × ' + Math.round(r.height);
  }

  // ───────────────────────── inspector ─────────────────────────
  function kindOf(key) { return isSec(key) ? 'section' : fields[key].type; }
  function tabsFor(kind) {
    if (kind === 'link') return ['content'];
    if (kind === 'section') return ['design', 'motion', 'code'];
    return ['content', 'design', 'motion', 'code'];
  }
  const TAB_META = { content: ['Content', 'content'], design: ['Design', 'design'], motion: ['Motion', 'motion'], code: ['Code', 'code'] };
  function badgeFor(key) {
    const ks = relatedKeys(key), pend = ks.filter(hasPending);
    if (pend.length) return pend.every(inDraft) ? '<span class="badge draft">Draft</span>' : '<span class="badge pending">Unsaved</span>';
    return ks.some((k) => has(SAVED, k)) ? '<span class="badge saved">Live edit</span>' : '';
  }
  function refreshBadge() { const b = inspHead.querySelector('.badge-host'); if (b && selected) b.innerHTML = badgeFor(selected); }

  function renderInspector() {
    flushCode();
    closeColorPop();
    if (!selected) {
      inspTabs.hidden = true; inspHead.innerHTML = '';
      inspBody.innerHTML = '<div class="empty-state"><div class="big">' + ico('cursor') + '</div><h3>Pick something to edit</h3>' +
        'Click any text, image or section on the page, or choose it in Layers.' +
        '<div class="tips"><div>' + ico('text') + '<span><b>Double-click</b> text to type straight on the page</span></div>' +
        '<div>' + ico('section') + '<span><b>Shift + click</b> to select the whole section</span></div>' +
        '<div>' + ico('design') + '<span>Style it in <b>Design</b>, animate it in <b>Motion</b>, write CSS in <b>Code</b></span></div>' +
        '<div>' + ico('phone') + '<span>Switch to <b>Phone</b> to give phones their own sizes</span></div></div></div>';
      return;
    }
    const key = selected, kind = kindOf(key), sec = secOf(key);
    const kindTabs = tabsFor(kind), group = kind === 'section' ? 'section' : 'item';
    let tab = tabFor[group]; if (kindTabs.indexOf(tab) === -1) tab = kindTabs[0];
    const title = kind === 'section' ? (SECTION_NAMES[sec] || sec) : fields[key].label;
    inspHead.innerHTML = '<div class="insp-title"><span class="ti">' + ico(kind === 'section' ? 'section' : typeIcon(kind)) + '</span><div style="min-width:0;flex:1">' +
      '<h2>' + esc(title) + '</h2><div class="sub">' + esc(kind === 'section' ? 'Section' : typeName(kind)) + ' · <span class="field-key">' + esc(key) + '</span> <span class="badge-host">' + badgeFor(key) + '</span></div></div></div>';
    inspTabs.hidden = kindTabs.length < 2;
    inspTabs.innerHTML = '<i class="tab-ind"></i>' + kindTabs.map((t) => '<button type="button" data-tab="' + t + '" class="' + (t === tab ? 'active' : '') + '">' + ico(TAB_META[t][1]) + TAB_META[t][0] + '<i class="tdot"></i></button>').join('');
    inspTabs.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tabFor[group] = b.dataset.tab; renderInspector(); }));
    requestAnimationFrame(moveTabInd);
    refreshTabDots();
    if (tab === 'content') renderContent(key);
    else if (tab === 'design') renderDesign(key, kind);
    else if (tab === 'motion') renderMotion(key);
    else renderCode(key, kind);
    syncControls();
  }
  function moveTabInd() {
    const a = inspTabs.querySelector('button.active'), ind = inspTabs.querySelector('.tab-ind');
    if (!a || !ind) return;
    ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px';
  }
  function refreshTabDots() {
    if (!selected || inspTabs.hidden) return;
    const st = getStyle(selected), keys = Object.keys(st).filter((k) => k !== 'tablet' && k !== 'phone');
    const deep = keys.concat(Object.keys(st.tablet || {}), Object.keys(st.phone || {}));
    const dots = {
      content: [selected, selected + '__alt'].some((k) => hasPending(k) || has(SAVED, k)),
      design: deep.some((k) => MOTION_PROPS.indexOf(k) === -1),
      motion: keys.some((k) => MOTION_PROPS.indexOf(k) !== -1),
      code: !!extraValue(selected + '__css')
    };
    inspTabs.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('has', !!dots[b.dataset.tab]));
  }
  function sect(id, title, body, opts) {
    opts = opts || {};
    const closed = store.get('sect.' + id, !!opts.closed);
    return '<div class="sect' + (closed ? ' closed' : '') + '" data-sect="' + id + '"><button type="button" class="sect-head">' + title +
      '<span class="r">' + (opts.dot ? '<i class="sdot"></i>' : '') + (opts.extra || '') + ico('chevDown').replace('class="i"', 'class="i chev"') + '</span></button><div class="sect-body">' + body + '</div></div>';
  }
  function bindSects() {
    inspBody.querySelectorAll('.sect').forEach((s) => s.querySelector('.sect-head').addEventListener('click', (e) => {
      if (e.target.closest('[data-stop]')) return;
      s.classList.toggle('closed'); store.set('sect.' + s.dataset.sect, s.classList.contains('closed'));
    }));
  }
  function footActions(key) {
    const ks = relatedKeys(key);
    const isPend = ks.some(hasPending), isSaved = ks.some((k) => has(SAVED, k));
    return '<div class="foot-actions"><button type="button" class="btn" id="undoBtn"' + (isPend ? '' : ' disabled') + ' title="Drop the changes you have not published">' + ico('reset') + 'Undo changes</button>' +
      '<button type="button" class="btn danger" id="revertBtn"' + (isSaved ? '' : ' disabled') + ' title="Back to how the page was built">' + ico('trash') + 'Restore original</button></div>';
  }
  function bindFootActions(key) {
    const u = $('undoBtn'), r = $('revertBtn');
    if (u) u.addEventListener('click', () => {
      recordUndo();
      relatedKeys(key).forEach((k) => delete pending[k]);
      if (fields[key]) { paint(key, has(SAVED, key) ? SAVED[key] : fields[key].original); paintAlt(key); }
      refreshCss(); updateStatus(); select(key, false);
    });
    if (r) r.addEventListener('click', () => {
      if (!confirm('Bring back the original for "' + (fields[key] ? fields[key].label : key) + '"? Its text, image, styles and code go back to how the page was built (after you publish).')) return;
      recordUndo();
      relatedKeys(key).forEach((k) => { if (has(SAVED, k)) pending[k] = null; else delete pending[k]; });
      if (fields[key]) { paint(key, fields[key].original); paintAlt(key); }
      refreshCss(); updateStatus(); select(key, false);
    });
  }

  // ───────── Content tab ─────────
  function renderContent(key) {
    const f = fields[key];
    const value = currentValue(key);
    let html = '';
    if (key.indexOf('cta.') === 0) html += '<div class="note">' + ico('info', 'width:14px;height:14px;vertical-align:-2px') + ' Ready to Win is shared: changes here also show on Home, About Us and Our Works, and in <a href="/admin/ready-to-win">Content Collections → Ready to Win</a>.</div>';
    if (f.type === 'link') {
      const name = f.linkName || 'Services';
      inspBody.innerHTML = html + '<div class="pad16"><div class="note" style="margin:0">These cards are managed in <b>Content Collections → ' + esc(name) + '</b>. Changes you save there show on the page here.</div>' +
        '<div class="row"><a class="btn gold" href="' + esc(f.link) + '">Edit ' + esc(name.toLowerCase()) + ' ' + ico('chev') + '</a></div></div>';
      return;
    }
    html += '<div class="pad16">';
    if (f.type === 'gallery') {
      const imgs = String(value).split('\n').filter(Boolean);
      html += '<div class="lbl-row"><b>Images in the slider</b><small>' + imgs.length + '</small></div><div class="gallery">' + imgs.map((u, i) =>
        '<div class="g-item"><img src="' + esc(u) + '" alt=""><span class="g-num">' + (i + 1) + '</span><div class="g-tools">' +
        '<button type="button" class="g-btn" data-g="up" data-i="' + i + '" title="Move left"' + (i === 0 ? ' disabled' : '') + '>&larr;</button>' +
        '<button type="button" class="g-btn" data-g="down" data-i="' + i + '" title="Move right"' + (i === imgs.length - 1 ? ' disabled' : '') + '>&rarr;</button>' +
        '<button type="button" class="g-btn g-del" data-g="del" data-i="' + i + '" title="Remove"' + (imgs.length <= 2 ? ' disabled' : '') + '>&#10005;</button></div></div>').join('') + '</div>' +
        dropZone('Add images', 'Drop pictures here or click to choose. Square ones look best.', true) +
        '<div class="lbl-row" style="margin-top:14px"><b>Or add by link</b></div><div class="row" style="margin-top:0"><input class="url-input" id="addUrl" placeholder="/images/photo.webp or https://…" style="flex:1"><button type="button" class="btn" id="addUrlBtn">Add</button></div>' +
        '<div class="hint">The slider keeps at least 2 images, and updates on the preview after you save.</div>';
    } else if (f.type === 'href') {
      html += '<div class="lbl-row"><b>Link goes to</b></div><input class="url-input" id="valueInput" value="' + esc(value) + '">' +
        '<div class="hint">A site page like <code>/contact-us</code>, a full <code>https://</code> link, or <code>mailto:</code> / <code>tel:</code>.</div>';
    } else if (f.type === 'image' || f.type === 'bg') {
      html += '<div class="lbl-row"><b>Image</b>' + (f.type === 'image' ? '<small>click to set focus point</small>' : '') + '</div>' +
        (f.type === 'image' ? '<div class="focal" id="focalBox"><img id="imgPreview" src="' + esc(value) + '" alt=""><i class="focal-dot" id="focalDot"></i></div>' : '<img class="img-preview" id="imgPreview" src="' + esc(value) + '" alt="">') +
        dropZone('Replace image', 'Drop a picture here or click to choose. Big photos are shrunk for you.', false) +
        '<div class="lbl-row" style="margin-top:14px"><b>Or image link</b></div><input class="url-input" id="valueInput" value="' + esc(value) + '">';
      if (f.type === 'image') {
        html += '<div class="row"><button type="button" class="btn small" id="focalReset">' + ico('cursor') + 'Centre focus</button></div>' +
          '<div class="lbl-row" style="margin-top:16px"><b>Alt text</b><small>for Google + screen readers</small></div>' +
          '<input class="url-input" id="altInput" placeholder="' + esc(ORIG_ALT[key] || 'Describe the picture') + '" value="' + esc(extraValue(key + '__alt')) + '">';
      }
    } else {
      html += '<div class="lbl-row"><b>' + (f.type === 'list' ? 'Points' : 'Text') + '</b><small id="charCount"></small></div>' +
        '<textarea class="content" id="valueInput" spellcheck="true">' + esc(value) + '</textarea>' +
        '<div class="hint">' + (f.type === 'list' ? 'Each line becomes one point.' : 'Enter = new line. <code>**bold**</code> <code>*italic*</code> <code>[words](/contact-us)</code> for a link. Or double-click the text on the page and use B, I and Link.') + '</div>';
    }
    html += '</div>';
    if (!visibleEl(key)) {
      html += '<div class="note">This item isn\'t visible on the preview at this size' +
        (PAGE !== 'home' ? '.' : key.indexOf('services.') === 0 ? ' — the services cube builds itself from this text when the page loads. Publish, then the cube shows the new text.' :
          key.indexOf('heroMobile.') === 0 ? '. Switch to Phone to see it.' : key.indexOf('hero.') === 0 ? '. Switch to Desktop to see it.' : '.') + '</div>';
    }
    inspBody.innerHTML = html + footActions(key);
    bindFootActions(key);

    if (f.type === 'gallery') {
      const list = String(value).split('\n').filter(Boolean);
      const commit = (next) => { setPending(key, next.join('\n')); renderInspector(); };
      inspBody.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.i), next = list.slice();
        if (b.dataset.g === 'up' && i > 0) next.splice(i - 1, 0, next.splice(i, 1)[0]);
        if (b.dataset.g === 'down' && i < next.length - 1) next.splice(i + 1, 0, next.splice(i, 1)[0]);
        if (b.dataset.g === 'del' && next.length > 2) next.splice(i, 1);
        commit(next);
      }));
      bindDrop(true, (files) => {
        const z = $('dropZone'); z.querySelector('b').textContent = 'Uploading…';
        files.reduce((p, file) => p.then((urls) => uploadFile(file).then((u) => urls.concat(u))), Promise.resolve([]))
          .then((urls) => { commit(list.concat(urls)); toast(urls.length + ' image' + (urls.length > 1 ? 's' : '') + ' added — save to see the slider update'); })
          .catch((e) => { toast(e.message, 'error'); renderInspector(); });
      });
      const addUrl = $('addUrl');
      const addByLink = () => {
        const u = addUrl.value.trim();
        if (!/^(\/(?!\/)|https?:\/\/)[^"<>\s]+$/i.test(u)) { toast('Use a site path like /images/photo.webp or an https:// link', 'error'); return; }
        commit(list.concat(u));
      };
      $('addUrlBtn').addEventListener('click', addByLink);
      addUrl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addByLink(); } });
      return;
    }
    const input = $('valueInput');
    const counter = () => { const c = $('charCount'); if (c) c.textContent = input.value.length + ' characters'; };
    counter();
    input.addEventListener('input', () => {
      setPending(key, input.value); counter();
      if (f.type === 'image' || f.type === 'bg') $('imgPreview').src = input.value;
    });
    if (f.type === 'image' || f.type === 'bg') {
      bindDrop(false, (files) => {
        const z = $('dropZone'); z.querySelector('b').textContent = 'Uploading…';
        uploadFile(files[0]).then((url) => {
          input.value = url; $('imgPreview').src = url; setPending(key, url);
          toast('Image uploaded — save as draft or publish to keep it');
        }).catch((e) => toast(e.message, 'error')).finally(() => { z.querySelector('b').textContent = 'Replace image'; });
      });
    }
    if (f.type === 'image') {
      const box = $('focalBox'), dot = $('focalDot');
      const place = () => { const st = getStyle(key); dot.style.left = (st.fx !== undefined ? st.fx : 50) + '%'; dot.style.top = (st.fy !== undefined ? st.fy : 50) + '%'; };
      place();
      box.addEventListener('click', (e) => {
        const r = box.querySelector('img').getBoundingClientRect(), clamp = (v) => Math.round(Math.max(0, Math.min(100, v)));
        const st = getStyle(key); st.fx = clamp((e.clientX - r.left) / r.width * 100); st.fy = clamp((e.clientY - r.top) / r.height * 100);
        commitStyle(key, st); place();
      });
      $('focalReset').addEventListener('click', () => { const st = getStyle(key); delete st.fx; delete st.fy; commitStyle(key, st); place(); });
      const alt = $('altInput');
      alt.addEventListener('input', () => setExtra(key + '__alt', alt.value.trim() ? alt.value : ''));
    }
  }
  function dropZone(title, sub, multi) {
    return '<label class="drop" id="dropZone"><span class="ico">' + ico('upload') + '</span><span><b>' + esc(title) + '</b>' + esc(sub) + '</span>' +
      '<input type="file" id="fileInput" accept="image/*"' + (multi ? ' multiple' : '') + ' hidden></label>';
  }
  function bindDrop(multi, onFiles) {
    const z = $('dropZone'), input = $('fileInput');
    input.addEventListener('change', () => { const fl = Array.from(input.files); if (fl.length) onFiles(multi ? fl : [fl[0]]); });
    ['dragenter', 'dragover'].forEach((ev) => z.addEventListener(ev, (e) => { e.preventDefault(); z.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => z.addEventListener(ev, () => z.classList.remove('over')));
    z.addEventListener('drop', (e) => {
      e.preventDefault();
      const fl = Array.from(e.dataTransfer.files || []).filter((x) => /^image\//.test(x.type));
      if (!fl.length) { toast('Drop an image file', 'error'); return; }
      onFiles(multi ? fl : [fl[0]]);
    });
  }
  function uploadFile(file) {
    return compressImage(file).then((f) => {
      const fd = new FormData(); fd.append('file', f);
      return fetch('/api/admin/studio-upload', { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
        .then((r) => r.json()).then((res) => { if (!res.success) throw new Error(res.error || 'Upload failed'); return res.url; });
    });
  }
  // big photos are resized (max 2000px) and saved as WebP before upload; GIF/SVG are left alone
  function compressImage(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return Promise.resolve(file);
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 2000 / Math.max(w, h));
        const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((b) => {
          if (!b || (k === 1 && b.size >= file.size)) return resolve(file);
          resolve(new File([b], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' }));
        }, 'image/webp', 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }
  function setPending(key, value, noPaint) {
    recordUndo(key);
    const live = has(SAVED, key) ? SAVED[key] : fields[key].original;
    if (value === live) delete pending[key]; else pending[key] = value;
    if (!noPaint) paint(key, value);
    updateStatus(); refreshBadge();
    requestAnimationFrame(positionOverlays);
  }

  // ───────── generic style controls ─────────
  // every control has data-p (setting name, "grad.a" for nested) and data-ctl (its kind); data-root = applies to all sizes
  const lab = (p, text, scrub, root) => '<span class="pl' + (scrub ? ' scrub' : '') + '" data-l="' + p + '"' + (root ? ' data-root="1"' : '') + ' title="' + (scrub ? 'Drag left/right to change. ' : '') + 'Highlighted = set here; click to reset">' + text + '</span>';
  const selCtl = (p, items, ph, root) => '<select class="sel" data-ctl="sel" data-p="' + p + '"' + (root ? ' data-root="1"' : '') + '><option value="">' + (ph || '—') + '</option>' +
    items.map((it) => '<option value="' + esc(it[0]) + '">' + esc(it[1]) + '</option>').join('') + '</select>';
  const uinCtl = (p, units, kws) => '<div class="uin" data-ctl="uin" data-p="' + p + '" data-units="' + units.join(',') + '" data-kw="' + (kws || []).join(',') + '"><input inputmode="decimal" autocomplete="off" spellcheck="false"><button type="button" tabindex="-1" title="Change unit (' + units.join(', ') + ')">' + units[0].toUpperCase() + '</button></div>';
  const segCtl = (p, items, root) => '<div class="seg" data-ctl="seg" data-p="' + p + '"' + (root ? ' data-root="1"' : '') + '>' +
    items.map((it) => '<button type="button" data-v="' + esc(it[0]) + '" title="' + esc(it[2] || it[0]) + '">' + it[1] + '</button>').join('') + '</div>';
  const colorCtl = (p) => '<button type="button" class="colorbtn" data-ctl="color" data-p="' + p + '"><span class="cc"><i></i></span><span class="none">None</span></button>';
  const rangeCtl = (p, label, min, max, step, unit, root) => '<div class="range-row">' + lab(p, label, false, root) + '<input type="range" data-ctl="range" data-p="' + p + '"' + (root ? ' data-root="1"' : '') + ' min="' + min + '" max="' + max + '" step="' + step + '" data-unit="' + unit + '"><output data-out="' + p + '"></output></div>';
  const row = (l, c) => '<div class="prow">' + l + c + '</div>';
  const row2 = (l1, c1, l2, c2) => '<div class="prow two">' + l1 + c1 + l2 + c2 + '</div>';
  const isRoot = (el) => !!(el && el.dataset && el.dataset.root);
  const ctxKey = () => selected;

  // what the page shows now (used as grey placeholder values)
  const COMPUTED = {
    size: 'fontSize', lh: 'lineHeight', ls: 'letterSpacing', indent: 'textIndent', w: 'width', h: 'height', minw: 'minWidth', minh: 'minHeight',
    maxw: 'maxWidth', maxh: 'maxHeight', radius: 'borderTopLeftRadius', strokeW: 'webkitTextStrokeWidth',
    mt: 'marginTop', mr: 'marginRight', mb: 'marginBottom', ml: 'marginLeft', pt: 'paddingTop', pr: 'paddingRight', pb: 'paddingBottom', pl: 'paddingLeft'
  };
  function placeholderFor(p, cs) {
    if (!cs || !COMPUTED[p]) return '';
    const v = cs[COMPUTED[p]] || '';
    if (/^-?[\d.]+px$/.test(v)) return String(Math.round(parseFloat(v) * 100) / 100);
    return v === 'none' || v === 'auto' || v === 'normal' ? v : '';
  }
  function splitLen(v) {
    if (v === undefined || v === null || v === '') return null;
    if (typeof v === 'number') return { n: v, u: '' };
    const m = /^(-?[\d.]+)([a-z%]*)$/i.exec(String(v));
    return m ? { n: parseFloat(m[1]), u: m[2] } : { kw: String(v) };
  }
  function syncControls() {
    const key = ctxKey(); if (!key) return;
    const cs = computedOf(key), active = document.activeElement;
    inspBody.querySelectorAll('[data-ctl]').forEach((el) => {
      const p = el.dataset.p, root = isRoot(el), v = effVal(key, p, root), kind = el.dataset.ctl;
      if (kind === 'sel') { if (el !== active) el.value = v === undefined ? '' : String(v); }
      else if (kind === 'seg') el.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('on', v !== undefined && String(v) === b.dataset.v));
      else if (kind === 'uin') {
        const input = el.querySelector('input'), btn = el.querySelector('button'), sl = splitLen(v);
        const units = el.dataset.units.split(',');
        if (input !== active) input.value = !sl ? '' : sl.kw ? sl.kw : String(sl.n);
        if (sl && !sl.kw) el.dataset.u = sl.u === '' && units.indexOf('×') !== -1 ? '×' : (sl.u || 'px');
        else if (!el.dataset.u) el.dataset.u = units[0];
        btn.textContent = sl && sl.kw ? '–' : el.dataset.u.toUpperCase();
        input.placeholder = placeholderFor(p, cs);
      } else if (kind === 'color') {
        const swatch = el.querySelector('.cc i'), txt = el.querySelector('span:last-child');
        swatch.style.background = v || 'transparent';
        txt.textContent = v || (cs && p === 'color' ? 'Original' : 'None'); txt.className = v ? '' : 'none';
      } else if (kind === 'range') {
        const def = Number(el.dataset.def || el.min);
        const n = v === undefined ? def : Number(v);
        if (el !== active) el.value = n;
        el.style.setProperty('--p', ((n - el.min) / (el.max - el.min) * 100) + '%');
        const out = inspBody.querySelector('[data-out="' + p + '"]'); if (out) out.textContent = (v === undefined ? (el.dataset.ph || '—') : n + el.dataset.unit);
      }
    });
    inspBody.querySelectorAll('[data-l]').forEach((l) => { const s = stateOf(key, l.dataset.l, isRoot(l)); l.classList.toggle('set', s === 'set'); l.classList.toggle('inh', s === 'inh'); });
    inspBody.querySelectorAll('[data-sp]').forEach((b) => {
      if (b.querySelector('input')) return;
      const p = b.dataset.sp, v = effVal(key, p), sl = splitLen(v), s = stateOf(key, p);
      b.textContent = !sl ? (placeholderFor(p, cs) || '0') : sl.kw ? sl.kw : (sl.n + (sl.u && sl.u !== 'px' ? sl.u : ''));
      b.className = 'spv ' + p.slice(1) + ' ' + p + (s ? ' ' + s : '');
      b.title = (p[0] === 'm' ? 'Margin ' : 'Padding ') + ({ t: 'top', r: 'right', b: 'bottom', l: 'left' })[p[1]] + (s === 'inh' ? ' (from a bigger screen)' : '');
    });
    inspBody.querySelectorAll('[data-show]').forEach((c) => { c.checked = Css.hiddenOn(getStyle(key)).indexOf(c.dataset.show) === -1; });
    inspBody.querySelectorAll('[data-anim]').forEach((c) => c.classList.toggle('on', (getStyle(key).anim || '') === c.dataset.anim));
    inspBody.querySelectorAll('[data-hover]').forEach((c) => c.classList.toggle('on', (getStyle(key).hover || '') === c.dataset.hover));
    refreshTabDots();
    updateDims();
    const warn = $('stWarn');
    if (warn) { const r = effVal(key, 'color') ? contrastFor(key) : null; warn.textContent = r && r < 3 ? 'Hard to read: this colour is close to the background behind it (' + r.toFixed(1) + ':1).' : ''; }
  }
  function bindControls() {
    const key = ctxKey();
    inspBody.querySelectorAll('[data-ctl="sel"]').forEach((el) => el.addEventListener('change', () => {
      const v = el.value; setVal(key, el.dataset.p, v === '' ? '' : (/^\d+$/.test(v) && el.dataset.num ? Number(v) : v), isRoot(el));
    }));
    inspBody.querySelectorAll('[data-ctl="seg"]').forEach((el) => el.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
      const p = el.dataset.p, root = isRoot(el), cur = effVal(key, p, root);
      setVal(key, p, String(cur) === b.dataset.v && stateOf(key, p, root) === 'set' ? '' : b.dataset.v, root);
    })));
    inspBody.querySelectorAll('[data-ctl="color"]').forEach((el) => el.addEventListener('click', () => {
      openColorPop(el, effVal(key, el.dataset.p), (c) => setVal(key, el.dataset.p, c, isRoot(el)));
    }));
    inspBody.querySelectorAll('[data-ctl="range"]').forEach((el) => {
      el.addEventListener('input', () => setVal(key, el.dataset.p, Number(el.value), isRoot(el)));
    });
    inspBody.querySelectorAll('[data-ctl="uin"]').forEach((el) => bindUnitInput(key, el));
    inspBody.querySelectorAll('[data-l]').forEach((l) => bindLabel(key, l));
  }
  function parseUin(el, text) {
    const t = String(text).trim().toLowerCase(), kws = (el.dataset.kw || '').split(',').filter(Boolean);
    if (t === '') return { ok: true, v: '' };
    if (kws.indexOf(t) !== -1) return { ok: true, v: t };
    if (/^-?(\d+\.?\d*|\.\d+)$/.test(t)) { const u = el.dataset.u || 'px'; return { ok: true, v: u === '×' ? parseFloat(t) : parseFloat(t) + u }; }
    if (/^-?(\d+\.?\d*|\.\d+)(px|%|em|rem|vw|vh|ch)$/.test(t)) return { ok: true, v: t.replace(/^(-?)\./, '$10.') };
    return { ok: false };
  }
  function bindUnitInput(key, el) {
    const input = el.querySelector('input'), btn = el.querySelector('button'), p = el.dataset.p;
    const apply = () => { const r = parseUin(el, input.value); el.style.borderColor = r.ok ? '' : 'rgba(255,84,104,.6)'; if (r.ok) setVal(key, p, r.v); };
    input.addEventListener('input', () => { if (/[\d%a-z]$/i.test(input.value) || input.value === '') apply(); });
    input.addEventListener('change', apply);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { apply(); input.blur(); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const step = (e.shiftKey ? 10 : e.altKey ? 0.1 : 1) * (e.key === 'ArrowUp' ? 1 : -1);
        const cur = parseFloat(input.value || input.placeholder) || 0;
        input.value = String(Math.round((cur + step) * 100) / 100); apply();
      }
    });
    btn.addEventListener('click', () => {
      const units = el.dataset.units.split(','), i = units.indexOf(el.dataset.u);
      el.dataset.u = units[(i + 1) % units.length]; btn.textContent = el.dataset.u.toUpperCase();
      if (input.value && /^-?[\d.]+$/.test(input.value)) apply();
    });
  }
  // labels: drag to change numbers, click a highlighted label to reset it
  function bindLabel(key, l) {
    const p = l.dataset.l, root = isRoot(l);
    const uin = inspBody.querySelector('[data-ctl="uin"][data-p="' + p + '"]');
    if (uin) l.classList.add('scrub');
    l.addEventListener('mousedown', (e) => {
      if (!uin) return;
      e.preventDefault();
      const input = uin.querySelector('input'), x0 = e.clientX;
      const start = parseFloat(input.value || input.placeholder) || 0;
      let moved = false;
      const move = (ev) => {
        const dx = ev.clientX - x0; if (Math.abs(dx) > 2) moved = true;
        if (!moved) return;
        const step = ev.shiftKey ? 10 : ev.altKey ? 0.1 : 1;
        input.value = String(Math.round((start + Math.round(dx / 2) * step) * 100) / 100);
        const r = parseUin(uin, input.value); if (r.ok) setVal(key, p, r.v, root);
      };
      const up = () => {
        document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
        document.body.style.cursor = '';
        if (!moved && stateOf(key, p, root) === 'set') setVal(key, p, '', root);
      };
      document.body.style.cursor = 'ew-resize';
      document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
    });
    l.addEventListener('click', () => { if (!uin && stateOf(key, p, root) === 'set') setVal(key, p, '', root); });
  }

  // ───────── colour popover ─────────
  const pop = $('colorPop');
  let popAnchor = null;
  const PALETTE = ['#FFD700', '#FFB300', '#FF8A00', '#FF6A9A', '#9B8CFF', '#6CC4FF', '#31D67B', '#FF5468', '#060505', '#1C1C25', '#4A4A55', '#8E8D99', '#FFFFFF', '#FFF8DB', '#F5F4EF', '#00000000'];
  function usedColors() {
    const set = {};
    Object.keys(mergedEdits()).forEach((k) => {
      if (!/__style$/.test(k)) return;
      const s = JSON.stringify(Css.parse(mergedEdits()[k]));
      (s.match(/#[0-9a-fA-F]{3,8}\b/g) || []).forEach((c) => { set[c.toUpperCase()] = 1; });
    });
    return Object.keys(set).slice(0, 8);
  }
  function openColorPop(anchor, current, onPick) {
    if (popAnchor === anchor && !pop.hidden) { closeColorPop(); return; }
    popAnchor = anchor;
    const cur = current || '', used = usedColors();
    const sw = (c) => '<button type="button" class="sw' + (cur.toUpperCase() === c.toUpperCase() ? ' active' : '') + '" style="background:' + c + '" data-c="' + c + '" title="' + c + '"></button>';
    pop.innerHTML = '<h5>Brand &amp; vibes</h5><div class="sws"><button type="button" class="sw none' + (!cur ? ' active' : '') + '" data-c="" title="None (original)"></button>' + PALETTE.slice(0, 15).map(sw).join('') + '</div>' +
      (used.length ? '<h5>Used on this page</h5><div class="sws">' + used.map(sw).join('') + '</div>' : '') +
      '<h5>Custom</h5><div class="pick-row"><input type="color" value="' + (/^#[0-9a-fA-F]{6}$/.test(cur) ? cur : '#ffd700') + '"><input class="txt" maxlength="9" placeholder="#FFD700" value="' + esc(cur) + '">' +
      (window.EyeDropper ? '<button type="button" class="icon-btn" data-eye title="Pick a colour from the screen">' + ico('pipette') + '</button>' : '') + '</div>';
    const r = anchor.getBoundingClientRect();
    pop.hidden = false;
    const ph = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(innerWidth - 256, r.right - 248)) + 'px';
    pop.style.top = (r.bottom + 6 + ph > innerHeight ? Math.max(8, r.top - ph - 6) : r.bottom + 6) + 'px';
    const pick = (c) => { onPick(c); pop.querySelectorAll('.sw').forEach((b) => b.classList.toggle('active', (b.dataset.c || '').toUpperCase() === (c || '').toUpperCase())); };
    pop.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { pick(b.dataset.c); const t = pop.querySelector('.txt'); t.value = b.dataset.c; }));
    const nat = pop.querySelector('input[type=color]'), txt = pop.querySelector('.txt');
    nat.addEventListener('input', () => { txt.value = nat.value.toUpperCase(); pick(nat.value.toUpperCase()); });
    txt.addEventListener('input', () => { let v = txt.value.trim(); if (v && v[0] !== '#') v = '#' + v; if (Css.isColor(v)) { pick(v); txt.style.borderColor = ''; } else txt.style.borderColor = 'rgba(255,84,104,.6)'; });
    const eye = pop.querySelector('[data-eye]');
    if (eye) eye.addEventListener('click', () => { new window.EyeDropper().open().then((res) => { const c = res.sRGBHex.toUpperCase(); txt.value = c; pick(c); }).catch(() => {}); });
  }
  function closeColorPop() { pop.hidden = true; popAnchor = null; }
  document.addEventListener('mousedown', (e) => { if (!pop.hidden && !pop.contains(e.target) && !(popAnchor && popAnchor.contains(e.target))) closeColorPop(); });

  // ───────── Design tab ─────────
  const FONT_ITEMS = [['lufga', 'Lufga'], ['outfit', 'Outfit'], ['familjen', 'Familjen Grotesk'], ['montserrat', 'Montserrat'], ['poppins', 'Poppins'], ['jakarta', 'Plus Jakarta Sans'], ['anton', 'Anton'], ['tiltwarp', 'Tilt Warp'], ['system', 'System UI'], ['serif', 'Serif (Georgia)'], ['mono', 'Monospace']];
  const WEIGHT_ITEMS = [[100, '100 · Thin'], [200, '200 · Extra light'], [300, '300 · Light'], [400, '400 · Regular'], [500, '500 · Medium'], [600, '600 · Semi bold'], [700, '700 · Bold'], [800, '800 · Extra bold'], [900, '900 · Black']];
  function bpBanner() {
    if (device === 'desktop') return '<div class="bp-banner">' + ico('desktop') + '<span>Styling <b>Desktop</b> — also used on tablet and phone unless you change them there.</span></div>';
    return '<div class="bp-banner sky">' + ico(device) + '<span>Styling <b>' + DEVICE_NAME[device] + '</b> only. <span style="color:var(--sky)">Blue</span> labels come from ' + (device === 'phone' ? 'Tablet/Desktop' : 'Desktop') + '.</span></div>';
  }
  function renderDesign(key, kind) {
    const textual = ['text', 'list', 'href', 'section', 'gallery'].indexOf(kind) !== -1;
    const isImg = kind === 'image';
    let html = bpBanner();
    if (key.indexOf('cta.') === 0) html += '<div class="note" style="margin-top:8px">Ready to Win is shared: styles here also apply on About Us and Our Works.</div>';

    if (textual) {
      const more = store.get('moreType', false);
      html += sect('type', 'Typography',
        row(lab('font', 'Font'), selCtl('font', FONT_ITEMS, 'Original')) +
        row(lab('weight', 'Weight'), selCtl('weight', WEIGHT_ITEMS, 'Original').replace('data-ctl="sel"', 'data-ctl="sel" data-num="1"')) +
        row2(lab('size', 'Size', true), uinCtl('size', ['px', 'rem', 'em', 'vw', '%']), lab('lh', 'Height', true), uinCtl('lh', ['%', 'px', 'em', '×'], ['normal'])) +
        row(lab('color', 'Color'), colorCtl('color')) +
        '<div class="hint warn" id="stWarn"></div>' +
        row(lab('align', 'Align'), segCtl('align', [['left', ico('alignL'), 'Left'], ['center', ico('alignC'), 'Centre'], ['right', ico('alignR'), 'Right'], ['justify', ico('alignJ'), 'Justify']])) +
        row(lab('deco', 'Decor'), segCtl('deco', [['none', ico('x'), 'None'], ['line-through', ico('strike'), 'Strikethrough'], ['underline', ico('underline'), 'Underline'], ['overline', ico('overline'), 'Overline']])) +
        '<button type="button" class="more' + (more ? ' open' : '') + '" id="moreType">' + ico('chevDown') + (more ? 'Fewer type options' : 'More type options') + '</button>' +
        '<div id="moreTypeBody"' + (more ? '' : ' hidden') + '>' +
          '<div class="grid3"><div>' + uinCtl('ls', ['px', 'em'], ['normal']) + '<div class="cap">' + lab('ls', 'Letter spacing', true) + '</div></div>' +
          '<div>' + uinCtl('indent', ['px', 'em', '%']) + '<div class="cap">' + lab('indent', 'Text indent', true) + '</div></div>' +
          '<div>' + uinCtl('cols', ['cols']) + '<div class="cap">' + lab('cols', 'Columns', true) + '</div></div></div>' +
          '<div class="grid3"><div>' + segCtl('fstyle', [['normal', '<span style="font-weight:700">I</span>', 'Regular'], ['italic', '<i style="font-family:Georgia;font-weight:700">I</i>', 'Italic']]) + '<div class="cap">' + lab('fstyle', 'Italicize') + '</div></div>' +
          '<div>' + segCtl('tt', [['none', ico('x'), 'None'], ['uppercase', 'AA', 'UPPERCASE'], ['capitalize', 'Aa', 'Capitalize'], ['lowercase', 'aa', 'lowercase']]) + '<div class="cap">' + lab('tt', 'Capitalize') + '</div></div>' +
          '<div>' + segCtl('dir', [['ltr', ico('ltr'), 'Left to right'], ['rtl', ico('rtl'), 'Right to left']]) + '<div class="cap">' + lab('dir', 'Direction') + '</div></div></div>' +
          '<div class="grid2"><div>' + selCtl('wb', [['normal', 'Normal'], ['break-all', 'Break all'], ['keep-all', 'Keep all'], ['break-word', 'Break word']], 'Normal') + '<div class="cap">' + lab('wb', 'Word breaking') + '</div></div>' +
          '<div>' + selCtl('lb', [['auto', 'Auto'], ['loose', 'Loose'], ['normal', 'Normal'], ['strict', 'Strict'], ['anywhere', 'Anywhere']], 'Normal') + '<div class="cap">' + lab('lb', 'Line breaking') + '</div></div></div>' +
          '<div style="margin-top:10px">' + row(lab('ws', 'Wrap'), selCtl('ws', [['normal', 'Normal'], ['nowrap', 'No wrap'], ['pre', 'Pre'], ['pre-wrap', 'Pre wrap'], ['pre-line', 'Pre line'], ['break-spaces', 'Break spaces']], 'Normal')) +
          row(lab('trunc', 'Truncate'), segCtl('trunc', [['clip', 'Clip', 'Cut off overflowing text'], ['ellipsis', 'Ellipsis', 'Show … where text is cut']])) +
          row2(lab('strokeW', 'Stroke', true), uinCtl('strokeW', ['px']), lab('strokeC', 'Color'), colorCtl('strokeC')) + '</div>' +
          '<div class="mini-h">Text shadows<button type="button" id="addShadow" title="Add a shadow">' + ico('plus') + '</button></div><div id="shadowList"></div>' +
        '</div>', { dot: false });
    }

    html += sect('spacing', 'Spacing',
      '<div class="spbox"><span class="lbl">MARGIN</span>' +
      '<button type="button" class="spv t mt" data-sp="mt"></button><button type="button" class="spv r mr" data-sp="mr"></button><button type="button" class="spv b mb" data-sp="mb"></button><button type="button" class="spv l ml" data-sp="ml"></button>' +
      '<div class="pad"><span class="lbl">PADDING</span>' +
      '<button type="button" class="spv t pt" data-sp="pt"></button><button type="button" class="spv r pr" data-sp="pr"></button><button type="button" class="spv b pb" data-sp="pb"></button><button type="button" class="spv l pl" data-sp="pl"></button>' +
      '<div class="core"></div></div></div>' +
      '<div class="sp-tools"><span>Drag a number up/down, or click to type</span><label style="display:flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" id="spLink" style="accent-color:var(--gold)"' + (store.get('spLink', false) ? ' checked' : '') + '>All sides</label></div>');

    const moreSize = store.get('moreSize', false);
    html += sect('size', 'Size',
      row2(lab('w', 'Width', true), uinCtl('w', ['px', '%', 'vw', 'em', 'rem'], ['auto']), lab('h', 'Height', true), uinCtl('h', ['px', '%', 'vh', 'em', 'rem'], ['auto'])) +
      row2(lab('minw', 'Min W', true), uinCtl('minw', ['px', '%', 'vw', 'em', 'rem'], ['auto']), lab('minh', 'Min H', true), uinCtl('minh', ['px', '%', 'vh', 'em', 'rem'], ['auto'])) +
      row2(lab('maxw', 'Max W', true), uinCtl('maxw', ['px', '%', 'vw', 'em', 'rem'], ['none']), lab('maxh', 'Max H', true), uinCtl('maxh', ['px', '%', 'vh', 'em', 'rem'], ['none'])) +
      row(lab('overflow', 'Overflow'), segCtl('overflow', [['visible', ico('eye'), 'Visible'], ['hidden', ico('eyeOff'), 'Hidden'], ['clip', ico('crop'), 'Clip'], ['scroll', ico('scroll'), 'Scroll'], ['auto', 'Auto', 'Auto']])) +
      '<button type="button" class="more' + (moreSize ? ' open' : '') + '" id="moreSize">' + ico('chevDown') + (moreSize ? 'Fewer size options' : 'More size options') + '</button>' +
      '<div id="moreSizeBody"' + (moreSize ? '' : ' hidden') + ' style="margin-top:10px">' +
        row(lab('ratio', 'Ratio'), selCtl('ratio', [['auto', 'Auto'], ['1/1', '1:1 Square'], ['16/9', '16:9 Widescreen'], ['4/3', '4:3 Landscape'], ['3/2', '3:2 Photo'], ['2/1', '2:1 Banner'], ['3/4', '3:4 Portrait'], ['9/16', '9:16 Story']], 'Original')) +
        row(lab('box', 'Box size'), segCtl('box', [['border-box', ico('boxB'), 'Border box: padding inside the size'], ['content-box', ico('boxC'), 'Content box: padding added to the size']])) +
        (isImg ? row(lab('fit', 'Fit'), selCtl('fit', [['cover', 'Cover (fill, crop)'], ['contain', 'Contain (whole image)'], ['fill', 'Stretch'], ['none', 'Actual size'], ['scale-down', 'Scale down']], 'Original')) : '') +
      '</div>');

    if (!isImg) {
      html += sect('bg', 'Backgrounds',
        row(lab('bg', kind === 'section' ? 'Color' : 'Highlight'), colorCtl('bg')) +
        '<div class="mini-h">Gradient' + (kind !== 'section' ? '<span style="text-transform:none;letter-spacing:0;font-weight:500">works great as gradient text ✦</span>' : '') + '</div>' +
        row2(lab('grad.a', 'From'), colorCtl('grad.a'), lab('grad.b', 'To'), colorCtl('grad.b')) +
        rangeCtl('grad.angle', 'Angle', 0, 360, 5, '°') +
        (kind !== 'section' ? '<label class="switch" style="margin-top:10px"><span><b>Gradient text</b><small>Fill the letters with the gradient</small></span><input type="checkbox" id="gradText"></label>' : '') +
        '<div class="hint">' + (kind === 'section' ? 'Colour or gradient covers a background picture (videos stay).' : 'Pick both colours to turn the gradient on.') + '</div>', { closed: kind !== 'section' });
    }

    html += sect('fx', 'Effects',
      rangeCtl('opacity', 'Opacity', 0, 100, 1, '%') +
      '<div style="margin-top:10px">' + row(lab('radius', 'Corners', true), uinCtl('radius', ['px', '%', 'em'])) +
      row(lab('bshadow', 'Shadow'), selCtl('bshadow', [['sm', 'Soft'], ['md', 'Medium'], ['lg', 'Large'], ['glow', 'Gold glow'], ['neon', 'Neon outline']], 'None')) + '</div>' +
      (kind === 'section' || kind === 'gallery' ? rangeCtl('blur', 'Glass blur', 0, 30, 1, 'px') : '') +
      '<div class="mini-h">Show on</div>' +
      '<div class="grid3" style="margin-top:0">' + ['desktop', 'tablet', 'phone'].map((b) => '<label class="switch" style="flex-direction:column;align-items:center;gap:8px;padding:10px 6px">' + ico(b) + '<span style="font-size:11.5px;font-weight:600">' + DEVICE_NAME[b] + '</span><input type="checkbox" data-show="' + b + '"></label>').join('') + '</div>' +
      '<div class="hint">Switch a size off to hide this ' + (kind === 'section' ? 'section' : 'item') + ' there. Hidden items show faded in the editor.</div>');

    html += '<div class="foot-actions"><button type="button" class="btn" id="resetBp">' + ico('reset') + 'Reset ' + DEVICE_NAME[device] + ' styles</button></div>';
    html += footActions(key);
    inspBody.innerHTML = html;
    bindSects(); bindControls(); bindFootActions(key);
    inspBody.querySelectorAll('[data-ctl="range"][data-p="opacity"]').forEach((r) => { r.dataset.def = 100; r.dataset.ph = '100%'; });
    inspBody.querySelectorAll('[data-ctl="range"][data-p="grad.angle"]').forEach((r) => { r.dataset.def = 90; r.dataset.ph = '90°'; });
    inspBody.querySelectorAll('[data-ctl="range"][data-p="blur"]').forEach((r) => { r.dataset.ph = 'Off'; });

    const toggleMore = (btnId, bodyId, storeKey, label) => {
      const b = $(btnId); if (!b) return;
      b.addEventListener('click', () => {
        const body = $(bodyId), open = body.hidden; body.hidden = !open; b.classList.toggle('open', open);
        b.innerHTML = ico('chevDown') + (open ? 'Fewer ' : 'More ') + label; store.set(storeKey, open);
      });
    };
    toggleMore('moreType', 'moreTypeBody', 'moreType', 'type options');
    toggleMore('moreSize', 'moreSizeBody', 'moreSize', 'size options');
    if ($('shadowList')) renderShadows(key);
    if ($('addShadow')) $('addShadow').addEventListener('click', () => {
      const arr = (effVal(key, 'shadows') || []).slice(); if (arr.length >= 4) { toast('Up to 4 shadows', 'info'); return; }
      arr.push({ x: 0, y: 4, b: 16, c: '#000000' }); setVal(key, 'shadows', arr); renderShadows(key);
    });
    const gt = $('gradText');
    if (gt) { gt.checked = !!(effVal(key, 'grad') || {}).text; gt.addEventListener('change', () => setVal(key, 'grad.text', gt.checked ? true : '')); }
    inspBody.querySelectorAll('[data-show]').forEach((c) => {
      c.checked = Css.hiddenOn(getStyle(key)).indexOf(c.dataset.show) === -1;
      c.addEventListener('change', () => {
        const st = getStyle(key), hide = Css.hiddenOn(st).filter((b) => b !== c.dataset.show);
        if (!c.checked) hide.push(c.dataset.show);
        delete st.hidden; st.hideOn = hide; commitStyle(key, st); updateStatus();
      });
    });
    $('resetBp').addEventListener('click', () => {
      const st = getStyle(key);
      if (device === 'desktop') { Object.keys(st).forEach((k) => { if (MOTION_PROPS.indexOf(k) === -1 && k !== 'tablet' && k !== 'phone' && k !== 'hideOn' && k !== 'fx' && k !== 'fy') delete st[k]; }); }
      else delete st[device];
      commitStyle(key, st); renderInspector(); toast(DEVICE_NAME[device] + ' styles reset', 'info');
    });
    bindSpacing(key);
  }
  function renderShadows(key) {
    const list = $('shadowList'); if (!list) return;
    const arr = effVal(key, 'shadows') || [];
    list.innerHTML = arr.length ? arr.map((s, i) =>
      '<div class="shadow-row" data-i="' + i + '">' + ['x', 'y', 'b'].map((p) => '<div class="uin" title="' + ({ x: 'Across', y: 'Down', b: 'Blur' })[p] + '"><input data-sh="' + p + '" value="' + esc(parseFloat(s[p]) || 0) + '"><button type="button" tabindex="-1">' + p.toUpperCase() + '</button></div>').join('') +
      '<button type="button" class="swatch-btn" data-shc title="Colour"><i style="background:' + esc(s.c) + '"></i></button><button type="button" class="del" data-shdel title="Remove">' + ico('trash') + '</button></div>').join('') :
      '<div class="hint" style="margin-top:0">No shadows. Press + to add one — try a gold glow: 0 0 20 #FFD700.</div>';
    const update = (i, patch) => { const a = (effVal(key, 'shadows') || []).map((x) => Object.assign({}, x)); a[i] = Object.assign(a[i], patch); setVal(key, 'shadows', a); };
    list.querySelectorAll('.shadow-row').forEach((r) => {
      const i = Number(r.dataset.i);
      r.querySelectorAll('[data-sh]').forEach((inp) => {
        inp.addEventListener('input', () => { if (/^-?\d*\.?\d+$/.test(inp.value.trim())) update(i, { [inp.dataset.sh]: Number(inp.value) }); });
        inp.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); inp.value = (Number(inp.value) || 0) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1); update(i, { [inp.dataset.sh]: Number(inp.value) }); } });
      });
      r.querySelector('[data-shc]').addEventListener('click', (e) => openColorPop(e.currentTarget, arr[i].c, (c) => { if (c) { update(i, { c }); r.querySelector('[data-shc] i').style.background = c; } }));
      r.querySelector('[data-shdel]').addEventListener('click', () => { const a = (effVal(key, 'shadows') || []).slice(); a.splice(i, 1); setVal(key, 'shadows', a); renderShadows(key); });
    });
  }
  function bindSpacing(key) {
    const link = $('spLink');
    if (link) link.addEventListener('change', () => store.set('spLink', link.checked));
    const sides = (p) => (p[0] === 'm' ? ['mt', 'mr', 'mb', 'ml'] : ['pt', 'pr', 'pb', 'pl']);
    const setSp = (p, v) => {
      const targets = link && link.checked ? sides(p) : [p];
      const st = getStyle(key), layer = device === 'desktop' ? st : (st[device] = st[device] || {});
      targets.forEach((t) => { if (v === '' || v === null) delete layer[t]; else layer[t] = v; });
      commitStyle(key, st);
    };
    inspBody.querySelectorAll('[data-sp]').forEach((b) => {
      const p = b.dataset.sp;
      b.addEventListener('mousedown', (e) => {
        if (b.querySelector('input')) return;
        e.preventDefault();
        const y0 = e.clientY, x0 = e.clientX, cur = splitLen(effVal(key, p));
        const start = cur && !cur.kw ? cur.n : (parseFloat(placeholderFor(p, computedOf(key))) || 0);
        const unit = cur && !cur.kw && cur.u ? cur.u : 'px';
        const horiz = p === 'ml' || p === 'mr' || p === 'pl' || p === 'pr';
        let moved = false;
        const move = (ev) => {
          const d = horiz ? (p[1] === 'l' ? x0 - ev.clientX : ev.clientX - x0) : (y0 - ev.clientY);
          if (Math.abs(d) > 2) moved = true; if (!moved) return;
          let n = Math.round(start + Math.round(d / 2) * (ev.shiftKey ? 10 : 1));
          if (p[0] === 'p') n = Math.max(0, n);
          setSp(p, n + unit);
        };
        const up = () => {
          document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); document.body.style.cursor = '';
          if (!moved) editSpacing(b, p, setSp);
        };
        document.body.style.cursor = horiz ? 'ew-resize' : 'ns-resize';
        document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
      });
    });
  }
  function editSpacing(b, p, setSp) {
    const v = effVal(selected, p), sl = splitLen(v);
    b.innerHTML = '<input value="' + esc(!sl ? '' : sl.kw || (sl.n + (sl.u && sl.u !== 'px' ? sl.u : ''))) + '" placeholder="0">';
    const input = b.querySelector('input'); input.focus(); input.select();
    let done = false;
    const finish = (save) => {
      if (done) return; done = true;
      const t = input.value.trim().toLowerCase();
      b.innerHTML = '';
      if (save) {
        if (t === '') setSp(p, '');
        else if (t === 'auto' && p[0] === 'm') setSp(p, 'auto');
        else if (/^-?(\d+\.?\d*|\.\d+)$/.test(t)) setSp(p, (p[0] === 'p' ? Math.max(0, parseFloat(t)) : parseFloat(t)) + 'px');
        else if (/^-?(\d+\.?\d*|\.\d+)(px|%|em|rem|vw|vh)$/.test(t)) setSp(p, t);
        else toast('Type a number like 24, 2rem, 5% or auto', 'error');
      }
      syncControls();
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') finish(true);
      if (e.key === 'Escape') finish(false);
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); input.value = (parseFloat(input.value) || 0) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1); }
    });
    input.addEventListener('blur', () => finish(true));
    input.addEventListener('mousedown', (e) => e.stopPropagation());
  }

  // ───────── Motion tab ─────────
  const ENTRANCES = [['', 'None'], ['fadeIn', 'Fade'], ['fadeUp', 'Fade up'], ['fadeDown', 'Fade down'], ['slideLeft', 'Slide in ←'], ['slideRight', 'Slide in →'], ['zoomIn', 'Zoom in'], ['zoomOut', 'Zoom out'], ['blurIn', 'Blur in'], ['flipUp', 'Flip up'], ['popIn', 'Pop'], ['rise', 'Rise']];
  const LOOP_LIST = [['float', 'Float'], ['pulse', 'Pulse'], ['glow', 'Glow'], ['wiggle', 'Wiggle'], ['spin', 'Spin'], ['bounce', 'Bounce']];
  const HOVER_LIST = [['', 'None'], ['lift', 'Lift'], ['grow', 'Grow'], ['shrink', 'Press'], ['glow', 'Glow'], ['tilt', 'Tilt'], ['dim', 'Dim'], ['underline', 'Underline']];
  (function demoCss() {
    const s = document.createElement('style');
    s.textContent = Object.keys(Css.ANIMS).map((n) => '@keyframes cms-' + n + '{' + Css.ANIMS[n] + '}').join('\n') + '\n' +
      Object.keys(Css.ANIMS).map((n) => '.card[data-anim="' + n + '"]:hover .demo i,.card.on[data-anim="' + n + '"] .demo i{animation-name:cms-' + n + '}').join('\n') + '\n' +
      '.card[data-hover] .demo i{transition:transform .3s cubic-bezier(.2,.8,.2,1),filter .3s,opacity .3s}' +
      '.card[data-hover="lift"]:hover .demo i{transform:translateY(-6px)}.card[data-hover="grow"]:hover .demo i{transform:scale(1.25)}' +
      '.card[data-hover="shrink"]:hover .demo i{transform:scale(.8)}.card[data-hover="glow"]:hover .demo i{filter:drop-shadow(0 0 8px #FFD700)}' +
      '.card[data-hover="tilt"]:hover .demo i{transform:rotate(-10deg)}.card[data-hover="dim"]:hover .demo i{opacity:.4}' +
      '.card[data-hover="underline"] .demo i{height:4px;width:22px;border-radius:2px;transform:scaleX(.3)}.card[data-hover="underline"]:hover .demo i{transform:none}';
    document.head.appendChild(s);
  })();
  function renderMotion(key) {
    const st = getStyle(key), isLoop = !!Css.LOOPS[st.anim];
    const card = (attr, v, l) => '<button type="button" class="card" data-' + attr + '="' + v + '">' +
      '<span class="demo">' + (v ? '<i></i>' : ico('x').replace('class="i"', 'class="i none-ico"')) + '</span>' + esc(l) + '</button>';
    inspBody.innerHTML =
      '<div class="bp-banner">' + ico('motion') + '<span>Motion plays on <b>every screen size</b>. Entrances start when the ' + (isSec(key) ? 'section' : 'item') + ' scrolls into view.</span></div>' +
      sect('enter', 'Entrance', '<div class="cards">' + ENTRANCES.map((a) => card('anim', a[0], a[1])).join('') + '</div>', { extra: '<span class="replay" data-stop id="replayBtn">' + ico('play', 'width:12px;height:12px') + 'Replay</span>' }) +
      sect('loop', 'Loop', '<div class="cards">' + LOOP_LIST.map((a) => card('anim', a[0], a[1])).join('') + '</div><div class="hint">Loops keep moving. Use them lightly — one per section looks premium, five looks busy.</div>') +
      sect('timing', 'Timing',
        rangeCtl('dur', 'Duration', 0.2, isLoop ? 10 : 4, 0.1, 's', true) +
        rangeCtl('delay', 'Delay', 0, 3, 0.05, 's', true) +
        '<div style="margin-top:12px">' + row(lab('ease', 'Easing', false, true), segCtl('ease', [['smooth', 'Smooth', 'Smooth: starts fast, lands soft'], ['snappy', 'Snappy', 'Snappy: quick and sharp'], ['bouncy', 'Bouncy', 'Bouncy: overshoots a little'], ['linear', 'Linear', 'Linear: same speed']], true)) + '</div>') +
      sect('hover', 'On hover', '<div class="cards">' + HOVER_LIST.map((a) => card('hover', a[0], a[1])).join('') + '</div><div class="hint">Plays when a visitor points at it on a computer.</div>') +
      '<div class="foot-actions"><button type="button" class="btn" id="clearMotion">' + ico('reset') + 'Remove all motion</button></div>';
    bindSects(); bindControls();
    inspBody.querySelectorAll('[data-ctl="range"][data-p="dur"]').forEach((r) => { r.dataset.def = isLoop ? 3 : 0.8; r.dataset.ph = (isLoop ? 3 : 0.8) + 's'; });
    inspBody.querySelectorAll('[data-ctl="range"][data-p="delay"]').forEach((r) => { r.dataset.ph = '0s'; });
    inspBody.querySelectorAll('[data-anim]').forEach((c) => c.addEventListener('click', () => {
      const v = c.dataset.anim, cur = getStyle(key);
      const switchKind = !!Css.LOOPS[v] !== !!Css.LOOPS[cur.anim];
      cur.anim = v; if (!v) delete cur.anim;
      if (switchKind) delete cur.dur;
      commitStyle(key, cur); replay(key);
      if (switchKind) renderInspector();
    }));
    inspBody.querySelectorAll('[data-hover]').forEach((c) => c.addEventListener('click', () => {
      const cur = getStyle(key); if (c.dataset.hover) cur.hover = c.dataset.hover; else delete cur.hover; commitStyle(key, cur);
      if (c.dataset.hover) toast('Point at it on the preview to try it', 'info');
    }));
    $('replayBtn').addEventListener('click', (e) => { e.stopPropagation(); replay(key); });
    $('clearMotion').addEventListener('click', () => { const cur = getStyle(key); MOTION_PROPS.forEach((p) => delete cur[p]); commitStyle(key, cur); renderInspector(); });
    inspBody.querySelectorAll('[data-ctl="range"]').forEach((r) => r.addEventListener('change', () => replay(key)));
    inspBody.querySelectorAll('[data-ctl="seg"] [data-v]').forEach((b) => b.addEventListener('click', () => replay(key)));
  }
  function replay(key) {
    elsOf(key).forEach((el) => {
      el.classList.add('cms-in');
      el.style.setProperty('animation-name', 'none', 'important');
      void el.offsetWidth;
      el.style.removeProperty('animation-name');
    });
    const vis = visibleEl(key);
    if (vis) { const r = vis.getBoundingClientRect(), h = doc.defaultView.innerHeight; if (r.bottom < 0 || r.top > h) vis.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }

  // ───────── Code tab ─────────
  const SNIPPETS = [
    ['Gradient text', 'background: linear-gradient(90deg, #FFD700, #FF6A9A);\n-webkit-background-clip: text;\nbackground-clip: text;\ncolor: transparent !important;'],
    ['Glass', 'background: rgba(255, 255, 255, 0.06) !important;\nbackdrop-filter: blur(16px);\nborder: 1px solid rgba(255, 255, 255, 0.12);\nborder-radius: 24px;'],
    ['Neon glow', 'text-shadow: 0 0 10px #FFD700, 0 0 30px rgba(255, 215, 0, 0.6);'],
    ['Rounded', 'border-radius: 28px;\noverflow: hidden;'],
    ['Soft shadow', 'box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);'],
    ['Hover lift', 'transition: transform .35s cubic-bezier(.2,.8,.2,1);\n&:hover { transform: translateY(-6px); }'],
    ['Shimmer', 'background: linear-gradient(110deg, #FFD700 40%, #FFF8DB 50%, #FFD700 60%);\nbackground-size: 250% 100%;\n-webkit-background-clip: text;\nbackground-clip: text;\ncolor: transparent !important;\nanimation: shimmer 3s linear infinite;\n@keyframes shimmer { to { background-position: -150% 0; } }'],
    ['Phone only', '@media (max-width: 767px) {\n  /* styles for phones */\n  \n}'],
    ['Hide on phone', '@media (max-width: 767px) {\n  display: none !important;\n}']
  ];
  let codeTimer = null, codePending = null;
  // apply whatever was typed in the code box right now (used before saving, switching or undoing)
  function flushCode() {
    clearTimeout(codeTimer); codeTimer = null;
    const run = codePending; codePending = null;
    if (run) run();
  }
  function itemName(key) {
    if (isSec(key)) { const s = key.slice(0, -8); return SECTION_NAMES[s] || s; }
    return fields[key] ? fields[key].label : key;
  }
  // custom CSS in this batch that has an error (it would be skipped on the page)
  function brokenCode() {
    return Object.keys(pending).filter((k) => /__css$/.test(k) && pending[k] && !Css.checkCustom(pending[k]).ok).map((k) => itemName(k.slice(0, -5)));
  }
  function renderCode(key, kind) {
    const cssKey = key + '__css', value = extraValue(cssKey);
    const rawEl = RAW ? RAW.querySelector(isSec(key) ? '[data-cms-sec="' + key.slice(0, -8) + '"]' : '[data-cms="' + key + '"]') : null;
    const classes = rawEl ? innerClasses(rawEl) : [];
    const gen = Css.build({ [key + '__style']: Css.parse(extraValue(key + '__style')) }).css.replace(/^@keyframes[^\n]*\n|^\.cms-anim-on[^\n]*\n|^@media \(prefers-reduced[^\n]*\n/gm, '');
    inspBody.innerHTML =
      sect('css', 'Custom CSS', '<div class="hint" style="margin:0 0 10px">Only affects this ' + (kind === 'section' ? 'section' : 'item') + '. Write properties to style it, or rules like <code>h2 { … }</code> and <code>&amp;:hover { … }</code> for what\'s inside. <code>@keyframes</code> work too.</div>' +
        codeBox('cssEd', value, 'css', 'custom.css', true) +
        '<div class="mini-h" style="margin-top:14px">Snippets</div><div class="snips">' + SNIPPETS.map((s, i) => '<button type="button" class="snip" data-snip="' + i + '">' + ico('sparkle', 'width:12px;height:12px') + esc(s[0]) + '</button>').join('') + '</div>' +
        (classes.length ? '<div class="mini-h">Classes inside</div><div class="snips">' + classes.map((c) => '<button type="button" class="snip cls" data-cls="' + esc(c) + '" title="Add a rule for .' + esc(c) + '">.' + esc(c) + '</button>').join('') + '</div>' : ''), { dot: !!value }) +
      sect('gen', 'From your Design &amp; Motion settings', gen.trim() ? codeBox('genEd', gen.trim(), 'css', 'generated.css', false) + '<div class="hint">Read-only. This is what the Design and Motion tabs write for you.</div>' : '<div class="hint" style="margin:0">Nothing yet — styles you set in Design and Motion show up here as CSS.</div>', { closed: true }) +
      sect('html', 'HTML', rawEl ? codeBox('htmlEd', prettyHtml(rawEl), 'html', (kind === 'section' ? 'section' : 'element') + '.html', false) +
        '<div class="hint">Read-only, so the page layout stays exactly as built. Style anything here with Custom CSS above.</div>' : '<div class="hint" style="margin:0">The original HTML isn\'t available.</div>', { closed: true });
    bindSects();
    bindCodeBox('cssEd', (v) => {
      clearTimeout(codeTimer);
      const check = Css.checkCustom(v);
      setCodeStatus('cssEd', check);
      codePending = () => setExtra(cssKey, v.trim() ? v : '');
      codeTimer = setTimeout(flushCode, 220);
    });
    setCodeStatus('cssEd', Css.checkCustom(value));
    ['genEd', 'htmlEd'].forEach((id) => { if ($(id)) bindCodeBox(id, null); });
    const insert = (text) => {
      const ta = $('cssEd').querySelector('textarea');
      const v = ta.value, add = (v && !/\n$/.test(v) ? '\n' : '') + text + '\n';
      ta.focus(); ta.setSelectionRange(v.length, v.length);
      if (!document.execCommand('insertText', false, add)) { ta.value = v + add; }
      ta.dispatchEvent(new Event('input'));
    };
    inspBody.querySelectorAll('[data-snip]').forEach((b) => b.addEventListener('click', () => insert(SNIPPETS[Number(b.dataset.snip)][1])));
    inspBody.querySelectorAll('[data-cls]').forEach((b) => b.addEventListener('click', () => {
      insert('.' + b.dataset.cls + ' {\n  \n}');
      const ta = $('cssEd').querySelector('textarea'), pos = ta.value.lastIndexOf('\n}') ; if (pos > 0) ta.setSelectionRange(pos, pos);
    }));
  }
  function innerClasses(el) {
    const seen = {};
    [el].concat(Array.from(el.querySelectorAll('[class]'))).forEach((n) => {
      String(n.getAttribute('class') || '').split(/\s+/).forEach((c) => { if (c && !/^(w-|cms-|splide__slide--)/.test(c) && /^[A-Za-z_][\w-]*$/.test(c)) seen[c] = (seen[c] || 0) + 1; });
    });
    return Object.keys(seen).slice(0, 28);
  }
  function codeBox(id, value, lang, name, editable) {
    return '<div class="code-wrap" id="' + id + '" data-lang="' + lang + '"><div class="code-top"><span class="dots"><i></i><i></i><i></i></span><span>' + esc(name) + '</span><span class="sp"></span>' +
      (editable ? '<button type="button" data-fmt>' + ico('wand', 'width:12px;height:12px') + 'Tidy</button>' : '') +
      '<button type="button" data-copy>' + ico('copy', 'width:12px;height:12px') + 'Copy</button>' + (editable ? '<button type="button" data-tall>Expand</button>' : '') + '</div>' +
      '<div class="code"><div class="gut"></div><div class="ed"><pre aria-hidden="true"></pre>' +
      (editable ? '<textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Custom CSS" placeholder="/* e.g. */\nborder-radius: 24px;\nh2 { letter-spacing: -1px; }">' + esc(value) + '</textarea>' : '<textarea readonly spellcheck="false" aria-label="Code">' + esc(value) + '</textarea>') +
      '</div></div>' + (editable ? '<div class="code-status"><i></i><span></span></div>' : '') + '</div>';
  }
  function bindCodeBox(id, onChange) {
    const wrap = $(id), ta = wrap.querySelector('textarea'), pre = wrap.querySelector('pre'), gut = wrap.querySelector('.gut'), lang = wrap.dataset.lang;
    const render = () => {
      pre.innerHTML = (lang === 'css' ? hlCss(ta.value) : hlHtml(ta.value)) + '\n ';
      const n = ta.value.split('\n').length, err = Number(wrap.dataset.errLine || 0);
      gut.innerHTML = Array.from({ length: n }, (_, i) => i + 1 === err ? '<span class="e">' + (i + 1) + '</span>' : String(i + 1)).join('\n');
    };
    render();
    wrap._render = render;
    ta.addEventListener('input', () => { render(); if (onChange) onChange(ta.value); });
    ta.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (ta.readOnly) return;
      if (e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '  '); }
      if (e.key === 'Enter') {
        const before = ta.value.slice(0, ta.selectionStart), line = before.split('\n').pop(), ind = (/^\s*/.exec(line) || [''])[0];
        e.preventDefault(); document.execCommand('insertText', false, '\n' + ind + (/\{\s*$/.test(before) ? '  ' : ''));
      }
      if (e.key === '}') {
        const before = ta.value.slice(0, ta.selectionStart), line = before.split('\n').pop();
        if (/^ {2,}$/.test(line)) { ta.setSelectionRange(ta.selectionStart - 2, ta.selectionStart); }
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); flushCode(); updateStatus(); if (!draftBtn.disabled) draftBtn.click(); }
    });
    const copy = wrap.querySelector('[data-copy]');
    copy.addEventListener('click', () => { navigator.clipboard.writeText(ta.value).then(() => toast('Copied', 'ok')).catch(() => { ta.select(); document.execCommand('copy'); toast('Copied', 'ok'); }); });
    const tall = wrap.querySelector('[data-tall]');
    if (tall) tall.addEventListener('click', () => { const c = wrap.querySelector('.code'); c.classList.toggle('tall'); tall.textContent = c.classList.contains('tall') ? 'Shrink' : 'Expand'; });
    const fmt = wrap.querySelector('[data-fmt]');
    if (fmt) fmt.addEventListener('click', () => {
      if (!Css.checkCustom(ta.value).ok) { toast('Fix the error first, then tidy', 'error'); return; }
      ta.focus(); ta.select(); document.execCommand('insertText', false, tidyCss(ta.value)); ta.dispatchEvent(new Event('input'));
    });
  }
  function setCodeStatus(id, check) {
    const wrap = $(id); if (!wrap) return;
    const st = wrap.querySelector('.code-status');
    wrap.classList.toggle('err', !check.ok);
    wrap.dataset.errLine = check.ok ? '' : String(check.line || '');
    st.className = 'code-status ' + (check.ok ? 'ok' : 'bad');
    st.querySelector('span').textContent = check.ok ? 'Looks good — applied live on the preview' : check.error + ' — fix it to apply';
    if (wrap._render) wrap._render();
  }
  // re-indents CSS; leaves selectors (a:hover, ::before), strings, url(...) and comments exactly as written
  function tidyCss(css) {
    const src = css.replace(/\r/g, ''), lines = [];
    let depth = 0, buf = '', paren = 0, i = 0;
    const pad = () => '  '.repeat(depth);
    const flat = (s) => s.replace(/\s*\n\s*/g, ' ').trim();
    const decl = () => {
      const t = flat(buf); buf = '';
      if (!t) return;
      let p = 0, q = '', at = -1;
      for (let k = 0; k < t.length; k++) {
        const c = t[k];
        if (q) { if (c === '\\') k++; else if (c === q) q = ''; continue; }
        if (c === '"' || c === "'") q = c;
        else if (c === '(') p++;
        else if (c === ')') p--;
        else if (c === ':' && !p) { at = k; break; }
      }
      lines.push(pad() + (at > 0 && t[0] !== '@' && t.indexOf('/*') !== 0 ? t.slice(0, at).trim() + ': ' + t.slice(at + 1).trim() : t) + ';');
    };
    while (i < src.length) {
      const c = src[i];
      if (c === '/' && src[i + 1] === '*') {
        const end = src.indexOf('*/', i + 2), stop = end === -1 ? src.length : end + 2;
        if (buf.trim()) buf += src.slice(i, stop); else { buf = ''; lines.push(pad() + src.slice(i, stop).trim()); }
        i = stop; continue;
      }
      if (c === '"' || c === "'") {
        let j = i + 1;
        while (j < src.length && src[j] !== c && src[j] !== '\n') { if (src[j] === '\\') j++; j++; }
        buf += src.slice(i, j + 1); i = j + 1; continue;
      }
      if (c === '(') paren++;
      else if (c === ')') paren = Math.max(0, paren - 1);
      if (!paren && c === '{') { lines.push(pad() + flat(buf) + ' {'); buf = ''; depth++; }
      else if (!paren && c === ';') decl();
      else if (!paren && c === '}') { decl(); depth = Math.max(0, depth - 1); lines.push(pad() + '}'); if (!depth) lines.push(''); }
      else buf += c;
      i++;
    }
    decl();
    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }
  function hlCss(src) {
    const re = /(\/\*[\s\S]*?(?:\*\/|$))|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|(@[\w-]+)|(!important)|([^{};\n]+)(?=\{)|([\w-]+)(?=\s*:(?![\w-]*\s*\{))|(#[0-9a-fA-F]{3,8}\b)|(-?\d*\.?\d+(?:px|%|em|rem|vw|vh|s|ms|deg|fr|ch)?)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      if (m.index === re.lastIndex) { re.lastIndex++; continue; }
      out += esc(src.slice(last, m.index));
      const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'at' : m[4] ? 'imp' : m[5] ? 'sel' : m[6] ? 'p' : m[7] ? 'h' : 'n';
      out += '<span class="tok-' + cls + '">' + esc(m[0]) + '</span>';
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }
  function hlHtml(src) {
    return esc(src).replace(/(&lt;\/?)([\w-]+)((?:\s+[\w:-]+(?:=&quot;.*?&quot;)?)*)(\s*\/?&gt;)/g, (m, open, tag, attrs, close) =>
      '<span class="tok-tag">' + open + tag + '</span>' + attrs.replace(/([\w:-]+)(=)(&quot;.*?&quot;)/g, '<span class="tok-attr">$1</span>$2<span class="tok-val">$3</span>') + '<span class="tok-tag">' + close + '</span>');
  }
  function prettyHtml(root) {
    const VOID = { img: 1, br: 1, input: 1, source: 1, meta: 1, link: 1, hr: 1, wbr: 1 };
    const lines = [], MAX = 500;
    const attrs = (el) => Array.from(el.attributes).map((a) => {
      let v = a.value; if (v.length > 70) v = v.slice(0, 67) + '…';
      return ' ' + a.name + (a.value === '' ? '' : '="' + v + '"');
    }).join('');
    (function walk(node, d) {
      if (lines.length > MAX) return;
      const pad = '  '.repeat(d);
      if (node.nodeType === 3) { const t = node.nodeValue.replace(/\s+/g, ' ').trim(); if (t) lines.push(pad + (t.length > 90 ? t.slice(0, 87) + '…' : t)); return; }
      if (node.nodeType !== 1) return;
      const tag = node.nodeName.toLowerCase();
      if (VOID[tag]) { lines.push(pad + '<' + tag + attrs(node) + '>'); return; }
      if (tag === 'svg' || tag === 'script' || tag === 'style') { lines.push(pad + '<' + tag + attrs(node) + '>…</' + tag + '>'); return; }
      const kids = Array.from(node.childNodes).filter((n) => n.nodeType === 1 || (n.nodeType === 3 && n.nodeValue.trim()));
      if (!kids.length) { lines.push(pad + '<' + tag + attrs(node) + '></' + tag + '>'); return; }
      if (kids.length === 1 && kids[0].nodeType === 3) {
        const t = kids[0].nodeValue.replace(/\s+/g, ' ').trim();
        if (t.length < 70) { lines.push(pad + '<' + tag + attrs(node) + '>' + t + '</' + tag + '>'); return; }
      }
      lines.push(pad + '<' + tag + attrs(node) + '>');
      kids.forEach((k) => walk(k, d + 1));
      lines.push(pad + '</' + tag + '>');
    })(root, 0);
    if (lines.length > MAX) { lines.length = MAX; lines.push('… (cut short — this part of the page is very long)'); }
    return lines.join('\n');
  }

  // contrast check for text colours
  const parseRgb = (c) => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c || ''); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null; };
  const lum = (c) => [c.r, c.g, c.b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  function contrastFor(key) {
    const el = visibleEl(key); if (!el) return null;
    const win = doc.defaultView, fg = parseRgb(win.getComputedStyle(el).color);
    let bg = null, n = el;
    while (n && n.nodeType === 1) {
      const cs = win.getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      const c = parseRgb(cs.backgroundColor); if (c && c.a > 0.5) { bg = c; break; }
      n = n.parentElement;
    }
    if (!fg || !bg || fg.a < 0.5) return null;
    const a = lum(fg), b = lum(bg);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  // ───────────────────────── floating toolbar + hover tag ─────────────────────────
  const BRAND = [['#FFD700', 'Gold'], ['#060505', 'Black'], ['#FFF8DB', 'Cream'], ['#FFFFFF', 'White']];
  function showFloatBar() {
    const f = selected && fields[selected];
    if (!f || f.type === 'gallery' || f.type === 'link' || previewing) { floatBar.hidden = true; return; }
    const key = f.key, st = getStyle(key);
    let html;
    if (f.type === 'image' || f.type === 'bg') {
      html = '<button type="button" class="fb-btn" data-fb="replace">' + ico('upload', 'width:14px;height:14px') + 'Replace</button><span class="fb-sep"></span>' +
        '<button type="button" class="fb-btn" data-fb="tab-design">' + ico('design', 'width:14px;height:14px') + 'Style</button><button type="button" class="fb-btn" data-fb="tab-motion">' + ico('motion', 'width:14px;height:14px') + 'Animate</button>';
    } else {
      html = BRAND.map((b) => '<button type="button" class="sw" style="background:' + b[0] + '" data-fb-color="' + b[0] + '" title="' + b[1] + '" aria-label="' + b[1] + '"></button>').join('') +
        '<button type="button" class="fb-btn" data-fb="color" title="Any colour">' + ico('design', 'width:14px;height:14px') + '</button><span class="fb-sep"></span>' +
        '<select data-fb-font title="Font" aria-label="Font"><option value="">Font</option>' + FONT_ITEMS.slice(0, 8).map((x) => '<option value="' + x[0] + '">' + x[1] + '</option>').join('') + '</select>' +
        '<button type="button" class="fb-btn' + (Number(effVal(key, 'weight')) >= 700 ? ' on' : '') + '" data-fb="bold" title="Bold" aria-label="Bold"><b>B</b></button>' +
        (f.type === 'text' ? '<button type="button" class="fb-btn" data-fb="italic" title="Italic: select words while typing" aria-label="Italic"><i style="font-family:Georgia">I</i></button>' +
          '<button type="button" class="fb-btn" data-fb="link" title="Link: select words while typing" aria-label="Link">' + ico('link', 'width:14px;height:14px') + '</button>' : '') +
        '<button type="button" class="fb-btn" data-fb="smaller" title="Smaller (' + DEVICE_NAME[device] + ')" aria-label="Smaller">A&minus;</button>' +
        '<button type="button" class="fb-btn" data-fb="bigger" title="Bigger (' + DEVICE_NAME[device] + ')" aria-label="Bigger">A+</button>' +
        '<span class="fb-sep"></span><button type="button" class="fb-btn" data-fb="tab-motion" title="Animate">' + ico('motion', 'width:14px;height:14px') + '</button>' +
        (f.type === 'text' ? '<button type="button" class="fb-btn' + (editingEl ? ' on' : '') + '" data-fb="type" title="Type on the page (or double-click the text)">' + (editingEl ? ico('check', 'width:14px;height:14px') + 'Done' : '&#9998; Edit text') + '</button>' : '');
    }
    floatBar.innerHTML = html; floatBar.hidden = false;
    const ff = floatBar.querySelector('[data-fb-font]');
    if (ff) { ff.value = effVal(key, 'font') || ''; ff.addEventListener('change', () => setVal(key, 'font', ff.value)); }
    floatBar.querySelectorAll('[data-fb-color]').forEach((b) => b.addEventListener('click', () => setVal(key, 'color', b.getAttribute('data-fb-color'))));
    floatBar.querySelectorAll('[data-fb]').forEach((b) => {
      b.addEventListener('mousedown', (e) => e.preventDefault()); // keep the text cursor on the page
      b.addEventListener('click', () => {
        const act = b.getAttribute('data-fb');
        if (act === 'color') openColorPop(b, effVal(key, 'color'), (c) => setVal(key, 'color', c));
        if (act === 'bold') {
          if (editingEl && !doc.defaultView.getSelection().isCollapsed) {
            if (Number(doc.defaultView.getComputedStyle(editingEl).fontWeight) >= 600) { toast('This text is already bold. Use Weight in Design to change it.', 'info'); return; }
            editingEl.focus(); doc.execCommand('bold');
          } else setVal(key, 'weight', Number(effVal(key, 'weight')) >= 700 ? '' : 700);
          showFloatBar();
        }
        if (act === 'italic' || act === 'link') {
          if (!editingEl) { startInlineEdit(visibleEl(key)); toast('Select the words on the page, then press ' + (act === 'link' ? 'Link' : 'I') + ' again', 'info'); return; }
          const sel = doc.defaultView.getSelection();
          if (!sel.rangeCount || sel.isCollapsed) { toast('Select some words on the page first', 'error'); return; }
          const range = sel.getRangeAt(0).cloneRange();
          if (act === 'italic') { editingEl.focus(); doc.execCommand('italic'); return; }
          let url = prompt('Link to (a page like /contact-us, or a full https:// link)');
          if (url === null) return;
          url = url.trim();
          if (!SAFE_HREF.test(url)) { toast('Use a page like /contact-us, an https:// link, mailto: or tel:', 'error'); return; }
          editingEl.focus(); sel.removeAllRanges(); sel.addRange(range);
          doc.execCommand('createLink', false, url);
        }
        if (act === 'smaller' || act === 'bigger') {
          const cur = splitLen(effVal(key, 'size'));
          const base = cur && !cur.kw && (!cur.u || cur.u === 'px') ? cur.n : parseFloat((computedOf(key) || {}).fontSize) || 16;
          const n = Math.max(6, Math.round(base + (act === 'bigger' ? 2 : -2)));
          setVal(key, 'size', n + 'px');
        }
        if (act === 'type') { if (editingEl) stopInlineEdit(); else startInlineEdit(visibleEl(key)); }
        if (act === 'replace') { tabFor.item = 'content'; renderInspector(); const fi = $('fileInput'); if (fi) fi.click(); }
        if (act === 'tab-design' || act === 'tab-motion') { tabFor.item = act.slice(4); renderInspector(); }
      });
    });
    positionOverlays();
  }
  function rectInStage(el) {
    const r = el.getBoundingClientRect(), fr = frame.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const left = fr.left - sr.left + r.left * scale, top = fr.top - sr.top + r.top * scale;
    return { left, top, width: r.width * scale, height: r.height * scale, right: left + r.width * scale, bottom: top + r.height * scale };
  }
  function positionOverlays() {
    updateDims();
    if (floatBar.hidden || !doc || !selected || !fields[selected]) return;
    const el = visibleEl(selected);
    if (!el) { floatBar.style.visibility = 'hidden'; return; }
    const r = rectInStage(el), fr = frame.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const frLeft = fr.left - sr.left, frTop = fr.top - sr.top;
    floatBar.style.maxWidth = Math.max(180, fr.width - 8) + 'px';
    const h = floatBar.offsetHeight, w = floatBar.offsetWidth;
    const y = r.top - h - 10 >= frTop ? r.top - h - 10 : r.bottom + 10;
    const x = Math.max(frLeft + 4, Math.min(r.left, frLeft + fr.width - w - 4));
    floatBar.style.visibility = r.bottom < frTop || r.top > frTop + fr.height ? 'hidden' : 'visible';
    floatBar.style.top = y + 'px'; floatBar.style.left = x + 'px';
  }
  window.addEventListener('resize', () => { layoutFrame(); positionOverlays(); moveDevInd(); moveTabInd(); });
  function showHoverTag(target) {
    if (!target || previewing) { hoverTag.hidden = true; return; }
    const key = target.getAttribute('data-cms'), sec = target.getAttribute('data-cms-sec');
    if (key && key === selected) { hoverTag.hidden = true; return; }
    const label = key ? (fields[key] ? fields[key].label : key) : (SECTION_NAMES[sec] || sec);
    hoverTag.className = 'hover-tag' + (key ? '' : ' sec');
    hoverTag.innerHTML = ico(key ? typeIcon(fields[key] ? fields[key].type : 'text') : 'section', 'width:11px;height:11px') + esc(label);
    hoverTag.hidden = false;
    const r = rectInStage(target), fr = frame.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const top = Math.max(fr.top - sr.top + 2, r.top - 22);
    hoverTag.style.left = Math.max(fr.left - sr.left + 2, r.left) + 'px';
    hoverTag.style.top = (key ? top : Math.max(fr.top - sr.top + 2, r.top + 4)) + 'px';
  }

  // ───────────────────────── typing on the page ─────────────────────────
  function startInlineEdit(el) {
    if (!el) return;
    const key = el.getAttribute('data-cms'), f = fields[key];
    if (!f || f.type !== 'text') return;
    stopInlineEdit();
    if (selected !== key) select(key, false);
    editingEl = el;
    el.setAttribute('contenteditable', 'true'); el.setAttribute('spellcheck', 'true');
    el.focus();
    try { const range = doc.createRange(); range.selectNodeContents(el); range.collapse(false); const sel = doc.defaultView.getSelection(); sel.removeAllRanges(); sel.addRange(range); } catch (e) {}
    showFloatBar();
  }
  function stopInlineEdit(silent) {
    if (!editingEl) return;
    const el = editingEl, key = el.getAttribute('data-cms');
    editingEl = null;
    el.removeAttribute('contenteditable'); el.removeAttribute('spellcheck');
    if (!silent && fields[key]) paint(key, currentValue(key));
    if (selected === key) showFloatBar();
  }
  function onInlineInput() {
    const key = editingEl.getAttribute('data-cms'), v = readText(editingEl).replace(/\n+$/, '');
    setPending(key, v, true);
    fields[key].els.forEach((o) => { if (o !== editingEl) o.innerHTML = fmtInline(v); });
    const ta = $('valueInput'); if (ta && selected === key) ta.value = v;
    positionOverlays();
  }

  // ───────────────────────── undo / redo ─────────────────────────
  let undoStack = [], redoStack = [], lastRec = { key: null, t: 0 };
  function recordUndo(key) {
    const now = Date.now();
    if (key && key === lastRec.key && now - lastRec.t < 1200) { lastRec.t = now; return; }
    undoStack.push(JSON.stringify(pending)); if (undoStack.length > 150) undoStack.shift();
    redoStack = []; lastRec = { key: key || null, t: now };
  }
  function restoreSnapshot(snap) {
    const before = pending; pending = JSON.parse(snap);
    stopInlineEdit(true);
    const bases = {};
    Object.keys(before).concat(Object.keys(pending)).forEach((k) => { bases[extraBase(k) || k] = true; });
    Object.keys(bases).forEach((b) => {
      const f = fields[b];
      if (f) { paint(b, has(pending, b) ? (pending[b] === null ? f.original : pending[b]) : (has(SAVED, b) ? SAVED[b] : f.original)); paintAlt(b); }
    });
    refreshCss(); updateStatus();
    if (selected) select(selected, false);
  }
  function undoAll() { flushCode(); if (!undoStack.length) return; redoStack.push(JSON.stringify(pending)); restoreSnapshot(undoStack.pop()); lastRec = { key: null, t: 0 }; refreshUndoButtons(); }
  function redoAll() { flushCode(); if (!redoStack.length) return; undoStack.push(JSON.stringify(pending)); restoreSnapshot(redoStack.pop()); lastRec = { key: null, t: 0 }; refreshUndoButtons(); }
  function refreshUndoButtons() { $('undoAll').disabled = !undoStack.length; $('redoAll').disabled = !redoStack.length; }
  $('undoAll').addEventListener('click', undoAll);
  $('redoAll').addEventListener('click', redoAll);

  // ───────────────────────── version history ─────────────────────────
  const historyModal = $('historyModal'), hList = $('hList');
  $('historyBtn').addEventListener('click', openHistory);
  $('hClose').addEventListener('click', () => { historyModal.hidden = true; });
  historyModal.addEventListener('click', (e) => { if (e.target === historyModal) historyModal.hidden = true; });
  function openHistory() {
    closeMenus(); historyModal.hidden = false;
    hList.innerHTML = '<div class="empty-state">Loading…</div>';
    fetch('/api/admin/studio/' + PAGE + '/history', { headers: { Accept: 'application/json' } })
      .then((r) => r.json())
      .then((res) => {
        if (!res.success) throw new Error(res.error || 'Could not load the history');
        if (!res.versions.length) { hList.innerHTML = '<div class="empty-state">No versions yet. A copy is kept each time you publish.</div>'; return; }
        hList.innerHTML = res.versions.map((v) => '<div class="h-row"><span class="when">' + ico('history') + '</span><div><b>' + esc(fmtTime(v.at)) + '</b><small>' + esc(String(v.note || 'Saved version').replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, (t) => fmtTime(t))) + (v.by ? ' · by ' + esc(v.by) : '') +
          ' · ' + v.changes + ' edited item' + (v.changes === 1 ? '' : 's') + '</small></div><button type="button" class="btn small" data-restore="' + esc(v.id) + '">Restore</button></div>').join('');
        hList.querySelectorAll('[data-restore]').forEach((b) => b.addEventListener('click', () => restoreVersion(b.getAttribute('data-restore'), b)));
      })
      .catch((e) => { hList.innerHTML = '<div class="empty-state">' + esc(e.message) + '</div>'; });
  }
  function restoreVersion(id, btn) {
    const msg = 'Put this version live on the website?' + (Object.keys(pending).length || hasServerDraft() ? ' Your unpublished changes and draft will be cleared.' : '') + ' What is live now is kept in the history, so you can come back to it.';
    if (!confirm(msg)) return;
    btn.disabled = true; btn.textContent = 'Restoring…';
    fetch('/api/admin/studio/' + PAGE + '/history/' + encodeURIComponent(id) + '/restore', { method: 'POST', headers: { Accept: 'application/json' } })
      .then((r) => r.json())
      .then((res) => {
        if (!res.success) throw new Error(res.error || 'Could not restore');
        pending = {}; draftSnapshot = stable(pending);
        toast('Version restored — reloading'); setTimeout(() => location.reload(), 600);
      })
      .catch((e) => { toast(e.message, 'error'); btn.disabled = false; btn.textContent = 'Restore'; });
  }

  // ───────────────────────── publish / drafts ─────────────────────────
  publishBtn.addEventListener('click', () => {
    flushCode();
    const broken = brokenCode();
    if (broken.length) { toast('Custom CSS on "' + broken.join('", "') + '" has an error. Fix it in the Code tab before publishing.', 'error'); return; }
    setBusy('Publishing…');
    fetch('/api/admin/studio/' + PAGE, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ fields: pending }) })
      .then((r) => r.json())
      .then((res) => {
        if (!res.success) throw new Error(res.error || 'Publish failed');
        Object.keys(pending).forEach((k) => { if (pending[k] === null) delete SAVED[k]; else SAVED[k] = pending[k]; });
        pending = {}; undoStack = []; redoStack = [];
        DRAFT = { fields: {} }; draftSnapshot = stable(pending);
        toast('Published — it\'s live! ✦'); confetti();
        reloadPreview();
      })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setBusy(''));
  });
  draftBtn.addEventListener('click', () => {
    flushCode();
    const broken = brokenCode();
    if (broken.length) toast('Saved, but the custom CSS on "' + broken.join('", "') + '" has an error, so it won\'t show until it\'s fixed.', 'error');
    setBusy('Saving…');
    fetch('/api/admin/studio/' + PAGE + '/draft', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ fields: pending }) })
      .then((r) => r.json())
      .then((res) => {
        if (!res.success) throw new Error(res.error || 'Could not save the draft');
        DRAFT = res.draft; draftSnapshot = stable(pending);
        toast('Draft saved — not live yet. Publish when ready.');
        reloadPreview();
      })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setBusy(''));
  });
  discardBtn.addEventListener('click', () => {
    if (!confirm('Discard the draft? The page goes back to what is live now. This cannot be undone.')) return;
    setBusy('Discarding…');
    fetch('/api/admin/studio/' + PAGE + '/draft', { method: 'DELETE', headers: { Accept: 'application/json' } })
      .then((r) => r.json())
      .then((res) => {
        if (!res.success) throw new Error(res.error || 'Could not discard the draft');
        pending = {}; undoStack = []; redoStack = []; DRAFT = { fields: {} }; draftSnapshot = stable(pending);
        toast('Draft discarded'); reloadPreview();
      })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setBusy(''));
  });
  editDraftBtn.addEventListener('click', () => {
    closeMenus(); recordUndo();
    pending = JSON.parse(JSON.stringify(DRAFT.fields || {})); draftSnapshot = stable(pending);
    toast('Back to your saved draft', 'info'); updateStatus(); reloadPreview();
  });
  mainAction.addEventListener('click', () => {
    if (mainAction.dataset.act === 'draft') draftBtn.click();
    else if (mainAction.dataset.act === 'publish') publishBtn.click();
  });

  // ───────────────────────── menus ─────────────────────────
  const pageSwitch = $('pageSwitch'), pageMenu = $('pageMenu');
  function closeMenus() {
    actionMenu.hidden = true; menuToggle.setAttribute('aria-expanded', 'false');
    pageMenu.hidden = true; pageSwitch.setAttribute('aria-expanded', 'false');
  }
  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation(); const open = actionMenu.hidden; closeMenus();
    if (open) { actionMenu.hidden = false; menuToggle.setAttribute('aria-expanded', 'true'); const first = actionMenu.querySelector('.act-item:not(:disabled)'); if (first) first.focus(); }
  });
  pageSwitch.addEventListener('click', (e) => { e.stopPropagation(); const open = pageMenu.hidden; closeMenus(); if (open) { pageMenu.hidden = false; pageSwitch.setAttribute('aria-expanded', 'true'); } });
  actionMenu.addEventListener('click', (e) => { if (e.target.closest('.act-item')) closeMenus(); });
  document.addEventListener('click', (e) => { if (!e.target.closest('#actionWrap') && !e.target.closest('.page-switch')) closeMenus(); });

  // ───────────────────────── command palette ─────────────────────────
  const palette = $('palette'), palInput = $('palInput'), palList = $('palList');
  let palItems = [], palSel = 0;
  function paletteEntries() {
    const out = [];
    const acts = [
      ['Save as draft', 'save', 'Ctrl S', () => draftBtn.click(), () => !draftBtn.disabled],
      ['Publish live', 'rocket', '', () => publishBtn.click(), () => !publishBtn.disabled],
      ['Version history', 'history', '', openHistory],
      ['Desktop view', 'desktop', '1', () => setDevice('desktop')], ['Tablet view', 'tablet', '2', () => setDevice('tablet')], ['Phone view', 'phone', '3', () => setDevice('phone')],
      ['Preview mode', 'eye', 'P', togglePreview], ['Open the live page', 'link', '', () => window.open(CFG.path, '_blank')],
      ['Keyboard shortcuts', 'keyboard', '?', () => { $('keysModal').hidden = false; }]
    ];
    acts.forEach((a) => { if (!a[4] || a[4]()) out.push({ grp: 'Actions', label: a[0], icon: a[1], hint: a[2], run: a[3] }); });
    (CFG.pages || []).filter((p) => p.slug !== PAGE).forEach((p) => out.push({ grp: 'Pages', label: 'Edit ' + p.name, icon: 'page', hint: p.path, run: () => { location.href = '/admin/pages/' + p.slug; } }));
    const secs = {};
    doc && doc.querySelectorAll('[data-cms-sec]').forEach((el) => { secs[el.getAttribute('data-cms-sec')] = 1; });
    Object.keys(secs).forEach((s) => out.push({ grp: 'Sections', label: SECTION_NAMES[s] || s, icon: 'section', hint: 'Section', run: () => select(s + '.section', true) }));
    order.forEach((k) => out.push({ grp: 'Items', label: fields[k].label, icon: typeIcon(fields[k].type), hint: SECTION_NAMES[secOf(k)] || secOf(k), run: () => select(k, true) }));
    return out;
  }
  function openPalette() {
    closeMenus(); palette.hidden = false; palInput.value = ''; renderPalette(); palInput.focus();
  }
  function renderPalette() {
    const q = palInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    palItems = paletteEntries().filter((e) => { const t = (e.label + ' ' + e.hint + ' ' + e.grp).toLowerCase(); return q.every((w) => t.indexOf(w) !== -1); }).slice(0, 60);
    palSel = 0;
    let grp = '', html = '';
    palItems.forEach((e, i) => {
      if (e.grp !== grp) { grp = e.grp; html += '<div class="pal-grp">' + esc(grp) + '</div>'; }
      html += '<button type="button" class="pal-item' + (i === 0 ? ' sel' : '') + '" data-i="' + i + '"><span class="ti">' + ico(e.icon) + '</span><span>' + esc(e.label) + '</span><small>' + esc(e.hint || '') + '</small></button>';
    });
    palList.innerHTML = html || '<div class="empty-state">Nothing matches “' + esc(palInput.value) + '”</div>';
    palList.querySelectorAll('.pal-item').forEach((b) => {
      b.addEventListener('click', () => runPal(Number(b.dataset.i)));
      b.addEventListener('mousemove', () => { if (palSel !== Number(b.dataset.i)) { palSel = Number(b.dataset.i); markPal(); } });
    });
  }
  function markPal() { palList.querySelectorAll('.pal-item').forEach((b) => b.classList.toggle('sel', Number(b.dataset.i) === palSel)); const s = palList.querySelector('.pal-item.sel'); if (s) s.scrollIntoView({ block: 'nearest' }); }
  function runPal(i) { const e = palItems[i]; palette.hidden = true; if (e) e.run(); }
  palInput.addEventListener('input', renderPalette);
  palInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); palSel = Math.min(palItems.length - 1, palSel + 1); markPal(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); palSel = Math.max(0, palSel - 1); markPal(); }
    if (e.key === 'Enter') { e.preventDefault(); runPal(palSel); }
    if (e.key === 'Escape') { e.preventDefault(); palette.hidden = true; }
  });
  palette.addEventListener('mousedown', (e) => { if (e.target === palette) palette.hidden = true; });
  $('paletteBtn').addEventListener('click', openPalette);
  $('keysModal').addEventListener('click', (e) => { if (e.target.id === 'keysModal' || e.target.closest('[data-close]')) $('keysModal').hidden = true; });

  // ───────────────────────── keyboard ─────────────────────────
  function isTyping(t) { return t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.isContentEditable); }
  function onKey(e) {
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (mod && k === 'k') { e.preventDefault(); if (palette.hidden) openPalette(); else palette.hidden = true; return; }
    if (mod && k === 's') { e.preventDefault(); if (!draftBtn.disabled) draftBtn.click(); return; }
    if (mod && (k === 'z' || k === 'y')) {
      if (isTyping(e.target)) return; // the box undoes its own typing
      e.preventDefault(); if (k === 'y' || e.shiftKey) redoAll(); else undoAll(); return;
    }
    if (e.key === 'Escape') {
      if (!palette.hidden) { palette.hidden = true; return; }
      if (!historyModal.hidden || !$('keysModal').hidden) { historyModal.hidden = true; $('keysModal').hidden = true; return; }
      if (!pop.hidden) { closeColorPop(); return; }
      if (!actionMenu.hidden || !pageMenu.hidden) { closeMenus(); return; }
      if (previewing) { togglePreview(); return; }
      if (editingEl) { stopInlineEdit(); return; }
      if (selected && !isTyping(e.target)) { deselect(); return; }
      return;
    }
    if (!actionMenu.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      const items = Array.from(actionMenu.querySelectorAll('.act-item:not(:disabled)')), i = items.indexOf(document.activeElement);
      const next = items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
      if (next) { e.preventDefault(); next.focus(); } return;
    }
    if (mod || e.altKey || isTyping(e.target) || editingEl) return;
    if (k === '1' || k === '2' || k === '3') { setDevice(['desktop', 'tablet', 'phone'][Number(k) - 1]); return; }
    if (k === 'p') { togglePreview(); return; }
    if (e.key === '?') { $('keysModal').hidden = false; return; }
    const tabKey = { c: 'content', d: 'design', m: 'motion', e: 'code' }[k];
    if (tabKey && selected) {
      const group = isSec(selected) ? 'section' : 'item';
      if (tabsFor(kindOf(selected)).indexOf(tabKey) !== -1) { tabFor[group] = tabKey; renderInspector(); }
    }
  }
  document.addEventListener('keydown', onKey);

  // ───────────────────────── devices + preview mode + frame sizing ─────────────────────────
  function layoutFrame() {
    const availW = stage.clientWidth - (previewing ? 0 : 36), availH = stage.clientHeight - (previewing ? 0 : 18);
    let w = DEVICE_W[device];
    if (device === 'desktop' && availW > w) w = availW;
    scale = Math.min(1, availW / w);
    frameWrap.style.width = w + 'px';
    frameWrap.style.height = Math.round(availH / scale) + 'px';
    frameWrap.style.transform = scale < 1 ? 'scale(' + scale + ')' : '';
    $('zoomChip').textContent = Math.round(scale * 100) + '%';
    $('bpChip').textContent = DEVICE_NAME[device] + ' · ' + w + 'px';
    $('bpChip').className = 'chip ' + (device === 'desktop' ? 'gold' : 'sky');
    positionOverlays();
  }
  if (window.ResizeObserver) new ResizeObserver(() => layoutFrame()).observe(stage);
  function moveDevInd() {
    const a = document.querySelector('#devices button.active'), ind = $('devInd');
    if (a) { ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; }
  }
  function setDevice(d) {
    if (d === device) return;
    device = d;
    document.querySelectorAll('#devices button').forEach((x) => x.classList.toggle('active', x.dataset.device === d));
    moveDevInd();
    frameWrap.className = 'frame-wrap' + (d === 'desktop' ? '' : ' ' + d);
    layoutFrame();
    // the page sets up its layout and animations for the screen size on load, so reload at the new size
    setTimeout(reloadPreview, 200);
    if (selected) renderInspector();
    updateStatus();
  }
  document.querySelectorAll('#devices button').forEach((b) => b.addEventListener('click', () => setDevice(b.dataset.device)));
  function togglePreview() {
    previewing = !previewing;
    $('studio').classList.toggle('previewing', previewing);
    $('previewBtn').classList.toggle('on', previewing);
    if (doc) doc.documentElement.classList.toggle('cms-previewing', previewing);
    floatBar.hidden = true; hoverTag.hidden = true;
    if (!previewing) showFloatBar();
    setTimeout(layoutFrame, 360);
    if (previewing) toast('Preview mode — press P or Esc to edit again', 'info');
  }
  $('previewBtn').addEventListener('click', togglePreview);
  function reloadPreview() {
    $('loading').style.display = 'grid';
    frame.contentWindow.location.reload();
  }

  // ───────────────────────── preview frame ─────────────────────────
  // originals: the untouched page template (fetched once, never run)
  const originalsReady = fetch(CFG.path + '?studio=original', { credentials: 'same-origin' })
    .then((r) => r.text())
    .then((html) => {
      RAW = new DOMParser().parseFromString(html, 'text/html');
      RAW.querySelectorAll('[data-cms]').forEach((el) => {
        const key = el.getAttribute('data-cms');
        if (has(ORIGINALS, key)) return;
        ORIG_ALT[key] = el.getAttribute('alt') || '';
        ORIGINALS[key] = readValue({ type: el.getAttribute('data-cms-type') || 'text', els: [el] });
      });
    })
    .catch(() => {});
  frame.addEventListener('load', () => originalsReady.then(onFrameLoad));
  try { const d0 = frame.contentDocument; if (d0 && d0.readyState === 'complete' && d0.location.href !== 'about:blank') originalsReady.then(onFrameLoad); } catch (e) {}

  function onFrameLoad() {
    doc = frame.contentDocument;
    if (!doc || !doc.head) return;
    editingEl = null; floatBar.hidden = true; hoverTag.hidden = true;
    $('loading').style.display = 'none';
    hideSplash();
    const style = doc.createElement('style');
    style.textContent =
      'html:not(.cms-previewing) [data-cms]{cursor:pointer !important; pointer-events:auto !important}' +
      '.floating-visual,#floating-visual,.custom-cursor{display:none !important}' +
      'html:not(.cms-previewing) [data-cms]:hover{outline:2px dashed rgba(255,215,0,.8) !important; outline-offset:3px}' +
      'html:not(.cms-previewing) [data-cms-sec]:hover{outline:1px dashed rgba(108,196,255,.45); outline-offset:-1px}' +
      'html:not(.cms-previewing) .cms-selected{outline:2px solid #FFD700 !important; outline-offset:3px; box-shadow:0 0 0 6px rgba(255,215,0,.12) !important}' +
      'html:not(.cms-previewing) [data-cms-sec].cms-selected{outline:2px solid #6CC4FF !important; outline-offset:-2px; box-shadow:none !important}' +
      '.cms-faded{opacity:.3 !important; outline:2px dashed #ff8a95 !important; outline-offset:-3px}' +
      'html.cms-previewing .cms-faded{display:none !important}' +
      '[contenteditable=true]{outline:2px solid #6CC4FF !important; outline-offset:3px; cursor:text !important; -webkit-user-select:text !important; user-select:text !important}';
    doc.head.appendChild(style);
    doc.documentElement.classList.toggle('cms-previewing', previewing);

    fields = {}; order = [];
    const all = Array.from(doc.querySelectorAll('[data-cms]')), isCopy = (el) => !!el.closest('.splide__slide--clone');
    all.filter((el) => !isCopy(el)).concat(all.filter(isCopy)).forEach((el) => {
      const key = el.getAttribute('data-cms');
      if (!fields[key]) {
        fields[key] = { key, label: el.getAttribute('data-cms-label') || key, type: el.getAttribute('data-cms-type') || 'text', link: el.getAttribute('data-cms-link') || '', linkName: el.getAttribute('data-cms-link-name') || '', els: [] };
        order.push(key);
      }
      fields[key].els.push(el);
    });
    order.forEach((key) => { const f = fields[key]; f.original = has(ORIGINALS, key) ? ORIGINALS[key] : readValue(f); });
    Object.keys(pending).forEach((k) => { if (fields[k]) paint(k, pending[k] === null ? fields[k].original : pending[k]); });
    order.forEach(paintAlt);
    refreshCss();

    doc.addEventListener('click', (e) => {
      if (previewing) { if (e.target.closest && e.target.closest('a')) e.preventDefault(); return; }
      const target = e.target.closest ? e.target.closest('[data-cms]') : null;
      if (editingEl && editingEl.contains(e.target)) { e.preventDefault(); return; }
      if (!target && editingEl) stopInlineEdit();
      const secEl = e.target.closest ? e.target.closest('[data-cms-sec]') : null;
      if (target && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); select(target.getAttribute('data-cms'), false); closeMenus(); return; }
      if (secEl) { e.preventDefault(); e.stopPropagation(); select(secEl.getAttribute('data-cms-sec') + '.section', false); closeMenus(); return; }
      if (e.target.closest && e.target.closest('a')) e.preventDefault();
      closeMenus();
    }, true);
    doc.addEventListener('submit', (e) => e.preventDefault(), true);
    doc.addEventListener('keydown', (e) => {
      if (editingEl) {
        if (e.key === 'Enter') { e.preventDefault(); doc.execCommand('insertLineBreak'); return; }
        if (e.key === 'Escape') { e.preventDefault(); stopInlineEdit(); return; }
      }
      onKey(e);
    });
    doc.addEventListener('dblclick', (e) => {
      if (previewing) return;
      const t = e.target.closest ? e.target.closest('[data-cms]') : null;
      if (t && (t.getAttribute('data-cms-type') || 'text') === 'text') { e.preventDefault(); startInlineEdit(t); }
    }, true);
    doc.addEventListener('input', (e) => { if (editingEl && editingEl.contains(e.target)) onInlineInput(); });
    doc.addEventListener('paste', (e) => {
      if (!editingEl) return;
      e.preventDefault();
      const text = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
      text.replace(/\r/g, '').split('\n').forEach((line, i) => { if (i) doc.execCommand('insertLineBreak'); if (line) doc.execCommand('insertText', false, line); });
    });
    doc.addEventListener('drop', (e) => { if (editingEl) e.preventDefault(); }, true);
    doc.addEventListener('mouseover', (e) => {
      const t = e.target.closest ? (e.target.closest('[data-cms]') || e.target.closest('[data-cms-sec]')) : null;
      showHoverTag(t);
    });
    doc.addEventListener('mouseleave', () => { hoverTag.hidden = true; });
    doc.defaultView.addEventListener('scroll', () => { hoverTag.hidden = true; positionOverlays(); }, { passive: true });

    buildNav();
    layoutFrame();
    if (selected && (fields[selected] || (isSec(selected) && secEls(selected.slice(0, -8)).length))) select(selected, true);
    else { selected = null; renderInspector(); updateCrumbs(); }
  }

  window.addEventListener('beforeunload', (e) => { if (draftDirty()) { e.preventDefault(); e.returnValue = ''; } });

  // first paint
  moveDevInd();
  layoutFrame();
  renderInspector();
  updateStatus();
  requestAnimationFrame(moveDevInd);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveDevInd);
})();
