/* Cloutgency Studio: turns saved style settings into CSS.
 * Used by the server (middleware/pageContent.js) to style the live page and by the
 * Pages Editor (public/js/studio/studio.js) for the live preview, so both always match.
 *
 * Saved values:
 *   "<key>__style"  JSON of style settings for one item ("<section>.section__style" for a whole section).
 *                   Desktop settings at the top level; "tablet" and "phone" hold overrides for smaller screens.
 *   "<key>__css"    custom CSS written in the editor's Code tab, only applied inside that item/section.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CmsCss = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var COLOR = /^(#[0-9a-fA-F]{3,4}|#[0-9a-fA-F]{6}|#[0-9a-fA-F]{8}|transparent|currentColor)$/;
  var LEN = /^-?(\d+\.?\d*|\.\d+)(px|%|em|rem|vw|vh|svh|dvh|ch)?$/;
  var FONTS = {
    lufga: 'Lufga, Arial, sans-serif',
    outfit: 'Outfit, Arial, sans-serif',
    familjen: '"Familjen Grotesk", Arial, sans-serif',
    montserrat: 'Montserrat, Arial, sans-serif',
    poppins: 'Poppins, Arial, sans-serif',
    jakarta: '"Plus Jakarta Sans", Arial, sans-serif',
    anton: 'Anton, Impact, sans-serif',
    tiltwarp: '"Tilt Warp", Arial, sans-serif',
    system: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: 'ui-monospace, Consolas, monospace'
  };
  var BREAKPOINTS = { tablet: 991, phone: 767 };

  // entrance animations play once when the item scrolls into view; loops keep going
  var ANIMS = {
    fadeIn: 'from{opacity:0}to{opacity:1}',
    fadeUp: 'from{opacity:0;transform:translate3d(0,40px,0)}to{opacity:1;transform:none}',
    fadeDown: 'from{opacity:0;transform:translate3d(0,-40px,0)}to{opacity:1;transform:none}',
    slideLeft: 'from{opacity:0;transform:translate3d(70px,0,0)}to{opacity:1;transform:none}',
    slideRight: 'from{opacity:0;transform:translate3d(-70px,0,0)}to{opacity:1;transform:none}',
    zoomIn: 'from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}',
    zoomOut: 'from{opacity:0;transform:scale(1.15)}to{opacity:1;transform:none}',
    blurIn: 'from{opacity:0;filter:blur(14px)}to{opacity:1;filter:none}',
    flipUp: 'from{opacity:0;transform:perspective(800px) rotateX(65deg)}to{opacity:1;transform:none}',
    popIn: '0%{opacity:0;transform:scale(.5)}70%{opacity:1;transform:scale(1.06)}100%{transform:none}',
    rise: 'from{clip-path:inset(100% 0 0 0);transform:translate3d(0,30px,0)}to{clip-path:inset(0 0 0 0);transform:none}',
    float: '0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(0,-12px,0)}',
    pulse: '0%,100%{transform:scale(1)}50%{transform:scale(1.05)}',
    glow: '0%,100%{filter:drop-shadow(0 0 0 rgba(255,215,0,0))}50%{filter:drop-shadow(0 0 18px rgba(255,215,0,.75))}',
    wiggle: '0%,100%{transform:rotate(0)}25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}',
    spin: 'from{transform:rotate(0)}to{transform:rotate(360deg)}',
    bounce: '0%,100%{transform:translate3d(0,0,0)}40%{transform:translate3d(0,-18px,0)}60%{transform:translate3d(0,-8px,0)}'
  };
  var LOOPS = { float: 1, pulse: 1, glow: 1, wiggle: 1, spin: 1, bounce: 1 };
  var EASES = {
    smooth: 'cubic-bezier(.2,.8,.2,1)', snappy: 'cubic-bezier(.7,0,.2,1)', bouncy: 'cubic-bezier(.34,1.56,.64,1)',
    linear: 'linear', ease: 'ease-in-out'
  };
  var HOVERS = {
    lift: 'transform:translate3d(0,-6px,0) !important',
    grow: 'transform:scale(1.05) !important',
    shrink: 'transform:scale(.96) !important',
    glow: 'filter:drop-shadow(0 0 16px rgba(255,215,0,.7)) !important',
    tilt: 'transform:rotate(-2deg) scale(1.02) !important',
    dim: 'opacity:.7 !important',
    underline: 'text-decoration:underline !important;text-underline-offset:6px !important'
  };
  var SHADOWS = {
    sm: '0 2px 10px rgba(0,0,0,.25)', md: '0 10px 30px rgba(0,0,0,.35)', lg: '0 24px 60px rgba(0,0,0,.45)',
    glow: '0 0 40px rgba(255,215,0,.45)', neon: '0 0 0 1px rgba(255,215,0,.6), 0 0 30px rgba(255,215,0,.5)'
  };
  var ENUMS = {
    align: ['left', 'center', 'right', 'justify', 'start', 'end'],
    deco: ['none', 'underline', 'line-through', 'overline'],
    fstyle: ['normal', 'italic'],
    tt: ['none', 'uppercase', 'capitalize', 'lowercase'],
    dir: ['ltr', 'rtl'],
    wb: ['normal', 'break-all', 'keep-all', 'break-word'],
    lb: ['auto', 'loose', 'normal', 'strict', 'anywhere'],
    ws: ['normal', 'nowrap', 'pre', 'pre-wrap', 'pre-line', 'break-spaces'],
    trunc: ['clip', 'ellipsis'],
    overflow: ['visible', 'hidden', 'scroll', 'auto', 'clip'],
    box: ['border-box', 'content-box'],
    fit: ['fill', 'contain', 'cover', 'none', 'scale-down']
  };

  function isColor(v) { return typeof v === 'string' && COLOR.test(v); }
  function len(v, keywords) {
    if (typeof v === 'number' && isFinite(v) && Math.abs(v) <= 10000) return v + 'px';
    if (typeof v !== 'string') return null;
    v = v.trim();
    if (keywords && keywords.indexOf(v) !== -1) return v;
    if (!LEN.test(v) || Math.abs(parseFloat(v)) > 10000) return null;
    return /[a-z%]$/i.test(v) ? v : v + 'px';
  }
  function num(v, min, max) { var n = Number(v); return v !== '' && v !== null && isFinite(n) && n >= min && n <= max ? n : null; }
  function oneOf(name, v) { return ENUMS[name].indexOf(v) !== -1 ? v : null; }

  // one layer of settings (desktop, tablet or phone) -> "prop:value !important" list
  function decls(s) {
    var out = [];
    var add = function (p, v, plain) { if (v !== null && v !== undefined) out.push(p + ':' + v + (plain ? '' : ' !important')); };
    if (!s || typeof s !== 'object') return out;
    // typography
    if (isColor(s.color)) add('color', s.color);
    if (FONTS[s.font]) add('font-family', FONTS[s.font]);
    var w = num(s.weight, 100, 900); if (w && w % 100 === 0) add('font-weight', w);
    add('font-size', len(s.size));
    if (s.lh !== undefined) { var lh = num(s.lh, 0.1, 10); add('line-height', lh !== null ? lh : len(s.lh, ['normal'])); }
    var sc = num(s.scale, 0.5, 2); if (sc && sc !== 1) add('zoom', sc, true);
    add('text-align', oneOf('align', s.align));
    add('text-decoration-line', oneOf('deco', s.deco));
    add('letter-spacing', len(s.ls, ['normal']));
    add('text-indent', len(s.indent));
    var cols = num(s.cols, 1, 8); if (cols) add('column-count', Math.round(cols));
    add('font-style', oneOf('fstyle', s.fstyle));
    add('text-transform', oneOf('tt', s.tt));
    add('direction', oneOf('dir', s.dir));
    var wb = oneOf('wb', s.wb);
    if (wb === 'break-word') add('overflow-wrap', 'anywhere'); else add('word-break', wb);
    add('line-break', oneOf('lb', s.lb));
    add('white-space', oneOf('ws', s.ws));
    var tr = oneOf('trunc', s.trunc);
    if (tr) { add('text-overflow', tr); if (tr === 'ellipsis') add('overflow', 'hidden'); }
    var sw = len(s.strokeW); if (sw && parseFloat(sw) > 0) { add('-webkit-text-stroke-width', sw); if (isColor(s.strokeC)) add('-webkit-text-stroke-color', s.strokeC); }
    if (Array.isArray(s.shadows)) {
      var sh = s.shadows.slice(0, 4).map(function (x) {
        if (!x || !isColor(x.c)) return null;
        var a = len(x.x) || '0px', b = len(x.y) || '0px', c = len(x.b) || '0px';
        return a + ' ' + b + ' ' + c + ' ' + x.c;
      }).filter(Boolean);
      if (sh.length) add('text-shadow', sh.join(', '));
    }
    // backgrounds and effects
    if (isColor(s.bg)) { add('background-color', s.bg); add('background-image', 'none'); }
    if (s.grad && isColor(s.grad.a) && isColor(s.grad.b)) {
      var ang = num(s.grad.angle, 0, 360); ang = ang === null ? 90 : ang;
      add('background-image', 'linear-gradient(' + ang + 'deg, ' + s.grad.a + ', ' + s.grad.b + ')');
      if (s.grad.text) { add('-webkit-background-clip', 'text'); add('background-clip', 'text'); add('-webkit-text-fill-color', 'transparent'); add('color', 'transparent'); }
    }
    var op = num(s.opacity, 0, 100); if (op !== null) add('opacity', op / 100);
    add('border-radius', len(s.radius));
    if (SHADOWS[s.bshadow]) add('box-shadow', SHADOWS[s.bshadow]);
    var bl = num(s.blur, 0, 50); if (bl) { add('backdrop-filter', 'blur(' + bl + 'px)'); add('-webkit-backdrop-filter', 'blur(' + bl + 'px)'); }
    // images
    var fx = num(s.fx, 0, 100), fy = num(s.fy, 0, 100);
    if (fx !== null && fy !== null) add('object-position', fx + '% ' + fy + '%');
    add('object-fit', oneOf('fit', s.fit));
    // spacing
    [['mt', 'margin-top'], ['mr', 'margin-right'], ['mb', 'margin-bottom'], ['ml', 'margin-left']].forEach(function (p) { add(p[1], len(s[p[0]], ['auto'])); });
    [['pt', 'padding-top'], ['pr', 'padding-right'], ['pb', 'padding-bottom'], ['pl', 'padding-left']].forEach(function (p) {
      var v = len(s[p[0]]); add(p[1], v && parseFloat(v) >= 0 ? v : null);
    });
    // size
    [['w', 'width', ['auto']], ['h', 'height', ['auto']], ['minw', 'min-width', ['auto']], ['minh', 'min-height', ['auto']],
     ['maxw', 'max-width', ['none']], ['maxh', 'max-height', ['none']]].forEach(function (p) { add(p[1], len(s[p[0]], p[2])); });
    if (!tr) add('overflow', oneOf('overflow', s.overflow));
    if (typeof s.ratio === 'string' && /^(auto|\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?)$/.test(s.ratio)) add('aspect-ratio', s.ratio);
    add('box-sizing', oneOf('box', s.box));
    // motion
    if (ANIMS[s.anim]) {
      var dur = num(s.dur, 0.1, 20) || (LOOPS[s.anim] ? 3 : 0.8), del = num(s.delay, 0, 20) || 0;
      add('animation-name', 'cms-' + s.anim);
      add('animation-duration', dur + 's');
      add('animation-delay', del + 's');
      add('animation-timing-function', EASES[s.ease] || (LOOPS[s.anim] ? EASES.ease : EASES.smooth));
      add('animation-fill-mode', 'both');
      add('animation-iteration-count', LOOPS[s.anim] ? 'infinite' : '1');
    }
    return out;
  }

  function parse(raw) {
    if (!raw) return {};
    if (typeof raw === 'object') return raw;
    try { var o = JSON.parse(raw); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  function selectorFor(base) {
    if (!/^[A-Za-z0-9_]+\.[A-Za-z0-9_]+$/.test(base)) return null;
    return /\.section$/.test(base) ? '[data-cms-sec="' + base.slice(0, -8) + '"]' : '[data-cms="' + base + '"]';
  }

  // which screen sizes an item is hidden on ("hidden: true" from older saves = everywhere)
  var HIDE_MEDIA = { desktop: '(min-width:992px)', tablet: '(min-width:768px) and (max-width:991px)', phone: '(max-width:767px)' };
  function hiddenOn(s) {
    if (!s) return [];
    if (Array.isArray(s.hideOn)) return s.hideOn.filter(function (b) { return HIDE_MEDIA[b]; });
    return s.hidden === true ? ['desktop', 'tablet', 'phone'] : [];
  }

  // CSS for one item: desktop rule, tablet/phone rules, hover effect, hiding
  function rulesFor(sel, s) {
    var css = '', d = decls(s);
    if (d.length) css += sel + '{' + d.join(';') + '}\n';
    var hide = hiddenOn(s);
    if (hide.length === 3) css += sel + '{display:none !important}\n';
    else hide.forEach(function (b) { css += '@media ' + HIDE_MEDIA[b] + '{' + sel + '{display:none !important}}\n'; });
    if (HOVERS[s.hover]) {
      css += sel + '{transition:transform .35s cubic-bezier(.2,.8,.2,1),filter .35s,opacity .35s,box-shadow .35s}\n';
      css += sel + ':hover{' + HOVERS[s.hover] + '}\n';
    }
    ['tablet', 'phone'].forEach(function (bp) {
      var dd = decls(s[bp]);
      if (dd.length) css += '@media (max-width:' + BREAKPOINTS[bp] + 'px){' + sel + '{' + dd.join(';') + '}}\n';
    });
    return css;
  }
  function usesAnim(s) {
    return !!(s && (ANIMS[s.anim] || (s.tablet && ANIMS[s.tablet.anim]) || (s.phone && ANIMS[s.phone.anim])));
  }

  // ---- custom CSS (Code tab) ----
  // Written for one section/item and kept inside it: plain properties style the section itself,
  // nested rules ("h2 { … }", "&:hover { … }") style what is inside. @keyframes are moved out so they work.
  function stripCommentsAndStrings(css) {
    return css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""');
  }
  function checkCustom(css) {
    var src = stripCommentsAndStrings(String(css || ''));
    var depth = 0, line = 1;
    for (var i = 0; i < src.length; i++) {
      var ch = src[i];
      if (ch === '\n') line++;
      else if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (depth < 0) return { ok: false, line: line, error: 'There is a } without a matching { on line ' + line }; }
    }
    if (depth > 0) return { ok: false, line: line, error: 'A { is not closed (' + depth + ' missing })' };
    if (/\/\*/.test(src)) return { ok: false, line: line, error: 'A /* comment is not closed' };
    return { ok: true };
  }
  function cleanCustom(css) {
    return String(css || '')
      .replace(/<\/?\s*style/gi, '')
      .replace(/</g, '\\3c ')
      .replace(/@import[^;]*;?/gi, '')
      .replace(/@charset[^;]*;?/gi, '')
      .replace(/expression\s*\(/gi, '')
      .replace(/javascript:/gi, '');
  }
  function scopeCustom(sel, css) {
    css = cleanCustom(css);
    if (!css.trim() || !checkCustom(css).ok) return '';
    // pull top-level @keyframes out of the block
    var keyframes = '', rest = '', i = 0, re = /@(-webkit-)?keyframes\s+[\w-]+\s*\{/g, m;
    while ((m = re.exec(css))) {
      var start = m.index, depth = 0, j = start;
      for (; j < css.length; j++) {
        if (css[j] === '{') depth++;
        else if (css[j] === '}') { depth--; if (depth === 0) break; }
      }
      rest += css.slice(i, start);
      keyframes += css.slice(start, j + 1) + '\n';
      i = j + 1; re.lastIndex = i;
    }
    rest += css.slice(i);
    // ":not(#cms)" raises the priority so these rules beat the page's own classes
    return keyframes + (rest.trim() ? sel + ':not(#cms){\n' + rest.trim() + '\n}\n' : '');
  }

  // the whole stylesheet for a page from all of its saved values
  // fonts in the list that the site's pages don't load themselves
  var WEBFONTS = { anton: 'Anton', montserrat: 'Montserrat:wght@300;400;500;600;700;800;900', tiltwarp: 'Tilt+Warp' };
  function build(edits) {
    var css = '', anims = {}, fonts = {};
    Object.keys(edits || {}).sort().forEach(function (key) {
      var v = edits[key];
      if (v === null || v === undefined) return;
      var m = /^(.+)__(style|css)$/.exec(key);
      if (!m) return;
      var sel = selectorFor(m[1]);
      if (!sel) return;
      if (m[2] === 'style') {
        var s = parse(v);
        css += rulesFor(sel, s);
        [s, s.tablet, s.phone].forEach(function (x) {
          if (x && ANIMS[x.anim]) anims[x.anim] = 1;
          if (x && WEBFONTS[x.font]) fonts[x.font] = 1;
        });
      } else {
        css += scopeCustom(sel, v);
      }
    });
    var names = Object.keys(anims);
    if (names.length) {
      css = names.map(function (n) { return '@keyframes cms-' + n + '{' + ANIMS[n] + '}'; }).join('\n') + '\n' +
        // entrance animations wait until the item is on screen (only when the helper script is running)
        '.cms-anim-on :is([data-cms],[data-cms-sec]):not(.cms-in){animation-play-state:paused !important}\n' +
        '@media (prefers-reduced-motion:reduce){:is([data-cms],[data-cms-sec]){animation:none !important}}\n' + css;
    }
    var used = Object.keys(fonts).sort();
    // @import has to come first in the stylesheet
    if (used.length) css = '@import url("https://fonts.googleapis.com/css2?' + used.map(function (f) { return 'family=' + WEBFONTS[f]; }).join('&') + '&display=swap");\n' + css;
    return { css: css, anim: names.length > 0 };
  }

  // tiny script for the live page: start entrance animations when they scroll into view
  var RUNTIME = '(function(){if(!("IntersectionObserver" in window))return;var d=document.documentElement;d.classList.add("cms-anim-on");' +
    'var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("cms-in");io.unobserve(e.target);}});},{rootMargin:"0px 0px -8% 0px"});' +
    'function go(){document.querySelectorAll("[data-cms],[data-cms-sec]").forEach(function(el){if(getComputedStyle(el).animationName.indexOf("cms-")===0)io.observe(el);else el.classList.add("cms-in");});}' +
    'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();})();';

  return {
    FONTS: FONTS, ANIMS: ANIMS, LOOPS: LOOPS, EASES: EASES, HOVERS: HOVERS, SHADOWS: SHADOWS, ENUMS: ENUMS, BREAKPOINTS: BREAKPOINTS,
    decls: decls, build: build, parse: parse, len: len, isColor: isColor, selectorFor: selectorFor, hiddenOn: hiddenOn,
    checkCustom: checkCustom, scopeCustom: scopeCustom, usesAnim: usesAnim, RUNTIME: RUNTIME
  };
});
