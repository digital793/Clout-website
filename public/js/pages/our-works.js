document.addEventListener("DOMContentLoaded", function () {
  /* =========================
     CUSTOM CURSOR
  ========================= */
  const cursor     = document.querySelector(".custom-cursor");
  const cursorText = document.querySelector(".cursor-text");
  if (cursor && cursorText) {
    window.addEventListener("mousemove", (e) => {
      cursor.style.left = (e.clientX + 22) + "px";
      cursor.style.top  = (e.clientY + 2)  + "px";
    });
    document.querySelectorAll("[cursor-text]").forEach(item => {
      item.addEventListener("mouseenter", () => {
        cursor.classList.add("active");
        cursorText.textContent = item.getAttribute("cursor-text");
      });
      item.addEventListener("mouseleave", () => {
        cursor.classList.remove("active");
        cursorText.textContent = "";
      });
    });
    const hero = document.querySelector(".hero-section_new");
    if (hero) {
      hero.addEventListener("mouseenter", () => cursor.style.opacity = "0");
      hero.addEventListener("mouseleave", () => cursor.style.opacity = "1");
    }
  }
  /* =========================
     FILTER SYSTEM
  ========================= */
  const tabs  = document.querySelectorAll("[filter-tab], .filter-tab-mob");
  const cards = document.querySelectorAll(".filter-card");
  function filterCards(tab) {
    if (!tab || !cards.length) return;
    /* --- active state --- */
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    /* --- filter logic --- */
    const filter = (
      tab.getAttribute("filter-tab") ||
      tab.getAttribute("data-filter") ||
      "all"
    ).toLowerCase();
    let matchCount = 0;
    cards.forEach(card => {
      const cardWrap   = card.closest("a") || card;
      const categories = (card.getAttribute("filter-item") || "")
        .toLowerCase()
        .split(" ");
      const match = (filter === "all" || categories.includes(filter));
      cardWrap.style.display = match ? "" : "none";
      if (match) {
        matchCount++;
        if (typeof window.__animateWorkCardIn === "function") {
          if (filter !== "all") {
            window.__animateWorkCardIn(cardWrap);
          } else {
            const rect = cardWrap.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
              window.__animateWorkCardIn(cardWrap);
            }
          }
        }
      }
    });
    if (typeof window.__refreshWorkCards === "function") {
      requestAnimationFrame(window.__refreshWorkCards);
    }
    /* --- update dropdown toggle label --- */
    const dropdown = tab.closest(".w-dropdown");
    if (dropdown) {
      const dropdownList   = dropdown.querySelector(".w-dropdown-list");
      const dropdownToggle = dropdown.querySelector(".w-dropdown-toggle");
      const selectedLabel  = tab.textContent.trim();
      if (dropdownToggle) {
        let updated = false;
        /* Try 1: direct child element that is NOT the icon */
        for (const child of dropdownToggle.children) {
          if (!child.classList.contains("w-icon-dropdown-toggle")) {
            child.textContent = selectedLabel;
            updated = true;
            break;
          }
        }
        /* Try 2: plain text node (Webflow "T" text block renders as text node) */
        if (!updated) {
          for (const node of dropdownToggle.childNodes) {
            if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
              node.textContent = " " + selectedLabel + " ";
              updated = true;
              break;
            }
          }
        }
        /* Try 3: nuclear — any element that only contains text */
        if (!updated) {
          const allChildren = dropdownToggle.querySelectorAll("*");
          for (const el of allChildren) {
            if (
              !el.classList.contains("w-icon-dropdown-toggle") &&
              el.children.length === 0 &&
              el.textContent.trim()
            ) {
              el.textContent = selectedLabel;
              break;
            }
          }
        }
      }
      /* close the dropdown */
      dropdown.classList.remove("w--open");
      if (dropdownList)   dropdownList.classList.remove("w--open");
      if (dropdownToggle) {
        dropdownToggle.classList.remove("w--open");
        dropdownToggle.setAttribute("aria-expanded", "false");
      }
    }
  }
  if (tabs.length && cards.length) {
    tabs.forEach(tab => {
      tab.addEventListener("click", function (e) {
        e.preventDefault();
        filterCards(tab);
      });
    });
    const defaultTab =
      document.querySelector('[filter-tab="all"]') ||
      document.querySelector('[data-filter="all"]') ||
      document.querySelector(".filter-tab-mob");
    if (defaultTab) filterCards(defaultTab);
  }
  /* ==========================================================================
     WORK CARDS ENTRANCE ANIMATION (DESKTOP + MOBILE)
     Matches Live Site: https://cloutgency.com/
     - Desktop (>767px): signature tilted fly-in (-496px, 480px, -26deg) & (+496px, 480px, 26deg)
     - Mobile (<=767px): slide-in (-50px / +50px)
     - Plays once, when the card's top passes ~58% of the viewport (same as the home page)
  ========================================================================== */
  function initWorkCardsAnimation() {
    const cards = document.querySelectorAll(
      ".Left_card_wraper, .Right_Card_Wrapper, " +
      ".left_card_wraper, .right_card_wraper, " +
      ".Left_card_wrapper_ourwork, .Right_Card_Wrapper_ourwork, " +
      ".left_card_wraper_ourwork, .right_card_wraper_ourwork"
    );

    if (!cards.length) return;

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cards.forEach(card => {
        card.style.setProperty("opacity", "1", "important");
        card.style.setProperty("transform", "none", "important");
      });
      return;
    }

    const isMobile = () => window.innerWidth <= 767;

    /* Same fly-in as the home page: left cards come in from below-left, right cards from below-right */
    const setInitialState = (card) => {
      const isLeft =
        card.classList.contains("Left_card_wraper")          ||
        card.classList.contains("left_card_wraper")          ||
        card.classList.contains("Left_card_wrapper_ourwork") ||
        card.classList.contains("left_card_wraper_ourwork");

      card.style.setProperty("will-change", "opacity, transform", "important");
      card.style.setProperty("opacity", "0", "important");

      if (isMobile()) {
        card.style.setProperty("transform", isLeft ? "translateX(-50px)" : "translateX(50px)", "important");
        card.style.setProperty("transition", "opacity .5s ease, transform .6s cubic-bezier(.16,1,.3,1)", "important");
      } else {
        const desktopTransform = isLeft
          ? "translate3d(-496px, 480px, 0) rotateZ(-26deg)"
          : "translate3d(496px, 480px, 0) rotateZ(26deg)";
        card.style.setProperty("transform", desktopTransform, "important");
        card.style.setProperty("transition", "opacity .35s ease-out, transform .85s cubic-bezier(.45,0,.2,1)", "important");
      }
    };

    const animateIn = (card) => {
      card.dataset.cardAnimated = "true";
      card.style.setProperty("opacity", "1", "important");
      card.style.setProperty("transform", "none", "important");
    };

    cards.forEach(card => setInitialState(card));

    /* Trigger from the card's layout position (offsetTop ignores the transform),
       once its top passes ~58% of the viewport on desktop / 85% on mobile. */
    const layoutTop = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
    let ticking = false;
    const check = () => {
      ticking = false;
      const line = window.scrollY + window.innerHeight * (isMobile() ? 0.85 : 0.58);
      cards.forEach(card => {
        if (card.dataset.cardAnimated === "true" || !card.offsetParent) return;
        if (layoutTop(card) < line) animateIn(card);
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(check); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    check();

    window.__animateWorkCardIn = animateIn;
    window.__refreshWorkCards = check;

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        cards.forEach(card => {
          if (card.dataset.cardAnimated === "true") {
            card.style.setProperty("transform", "none", "important");
          } else {
            setInitialState(card);
          }
        });
        check();
      }, 150);
    });
  }
  initWorkCardsAnimation();
});
/* =========================
   GSAP TAB PROGRESS
========================= */
window.addEventListener("load", function () {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
  gsap.utils.toArray(".tab-wrapper").forEach(wrapper => {
    const tab = wrapper.querySelector(".tab");
    const bar = wrapper.querySelector(".progress");
    if (!tab || !bar) return;
    const href = tab.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    const section = document.querySelector(href);
    if (!section) return;
    gsap.fromTo(bar,
      { width: "0%" },
      {
        width: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top center",
          end: "bottom center",
          scrub: true,
          onLeave:     () => gsap.set(bar, { width: "0%" }),
          onEnterBack: () => gsap.set(bar, { width: "0%" })
        }
      }
    );
  });
});