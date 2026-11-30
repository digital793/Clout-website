/* Our Works: hand-over from the spiral hero to the Our Work grid.
   1. Curtain  — the hero stays pinned while the Our Work "sheet" slides up over it;
                 the spiral sinks back (smaller, darker, softer) as it is covered.
   2. Headline — "Made Visible, Together" slides out; "OUR WORK" rises large and settles.
   3. Filters  — a yellow pill slides between the filter tabs; a live project count.
   Needs GSAP + ScrollTrigger (loaded site-wide in the footer). */
(function () {
  "use strict";

  var hero = document.getElementById("works-spiral");
  var inner = document.getElementById("ws-inner");
  var sheet = document.getElementById("owSheet");
  var heading = document.getElementById("owHeading");
  var countEl = document.getElementById("owCount");
  var tabsWrap = document.getElementById("owTabs");
  // respects the "reduce motion" setting; add ?motion=on to the address to preview the animation anyway
  var forceMotion = /[?&]motion=on\b/.test(location.search);
  var reduced = !forceMotion && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- live project count ---------- */
  function visibleCards() {
    return Array.prototype.filter.call(document.querySelectorAll(".filter-card"), function (c) {
      var wrap = c.closest("a") || c;
      return wrap.style.display !== "none";
    }).length;
  }
  function updateCount() {
    if (!countEl) return;
    var n = visibleCards();
    countEl.textContent = n ? (n < 10 ? "0" + n : String(n)) + (n === 1 ? " project" : " projects") : "";
  }

  /* ---------- sliding filter pill (desktop tabs) ---------- */
  var pill = null;
  function movePill(instant) {
    if (!tabsWrap) return;
    var active = tabsWrap.querySelector(".filter-tab.active");
    if (!active || !active.offsetWidth) { if (pill) pill.style.opacity = "0"; return; }
    if (!pill) {
      pill = document.createElement("span");
      pill.className = "ow-pill"; pill.setAttribute("aria-hidden", "true");
      tabsWrap.insertBefore(pill, tabsWrap.firstChild);
    }
    var t = active.getBoundingClientRect(), w = tabsWrap.getBoundingClientRect();
    if (instant) pill.style.transition = "none";
    pill.style.opacity = "1";
    pill.style.width = t.width + "px";
    pill.style.height = t.height + "px";
    pill.style.transform = "translate(" + (t.left - w.left) + "px," + (t.top - w.top) + "px)";
    if (instant) { void pill.offsetWidth; pill.style.transition = ""; }
  }

  function onFilterClick() {
    // our-works.js does the filtering on the same click; measure after it runs
    requestAnimationFrame(function () { movePill(false); updateCount(); if (window.ScrollTrigger) window.ScrollTrigger.refresh(); });
  }
  document.querySelectorAll("[filter-tab], .filter-tab-mob").forEach(function (t) { t.addEventListener("click", onFilterClick); });
  window.addEventListener("resize", function () { movePill(true); });

  function initFilters() { movePill(true); updateCount(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initFilters); else initFilters();
  window.addEventListener("load", function () { movePill(true); });

  /* ---------- curtain + headline hand-over ---------- */
  if (!hero || !sheet || reduced || !window.gsap || !window.ScrollTrigger) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  var copy = hero.querySelector(".ws-copy");
  var lines = hero.querySelectorAll(".ws-title span");

  // 1. pin the hero for one hero-height while the sheet (the next section) scrolls up over it
  ST.create({
    trigger: hero,
    start: "top top",
    end: function () { return "+=" + hero.offsetHeight; },
    pin: true,
    pinSpacing: false,
    anticipatePin: 1
  });

  // the spiral sinks back as it is covered
  gsap.timeline({
    scrollTrigger: { trigger: hero, start: "top top", end: function () { return "+=" + hero.offsetHeight; }, scrub: 0.6 }
  })
    .to(inner, { scale: 0.88, yPercent: -4, filter: "brightness(0.35) blur(2px)", borderRadius: 28, ease: "none" }, 0);

  // 2a. "Made Visible, Together" slides out line by line in the first part of the scroll
  if (lines.length) {
    gsap.timeline({
      scrollTrigger: { trigger: hero, start: "top top", end: function () { return "+=" + hero.offsetHeight * 0.45; }, scrub: 0.5 }
    }).to(lines, { yPercent: -60, opacity: 0, stagger: 0.12, ease: "power2.in" }, 0);
  }

  // 2b. "OUR WORK" rises large and settles into place as the sheet arrives
  if (heading) {
    gsap.fromTo(heading,
      { scale: window.innerWidth < 768 ? 1.12 : 1.45, yPercent: 35, opacity: 0 },
      { scale: 1, yPercent: 0, opacity: 1, ease: "power3.out",
        scrollTrigger: { trigger: sheet, start: "top 92%", end: "top 25%", scrub: 0.6 } });
  }

  // re-measure once fonts/images settle
  window.addEventListener("load", function () { ST.refresh(); });
})();
