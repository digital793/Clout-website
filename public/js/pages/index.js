window.addEventListener('load', function () {
  var newsletterEl = document.querySelector('.slider-main .splide');
  if (!newsletterEl) {
    console.warn('Splide element not found: .slider-main .splide');
    return;
  }
  if (typeof Splide === 'undefined') {
    console.error('Splide core library did not load.');
    return;
  }
  if (typeof splide === 'undefined' || !splide.Extensions || !splide.Extensions.AutoScroll) {
    console.error('AutoScroll extension did not load.');
    return;
  }
  var main = new Splide(newsletterEl, {
    type: 'loop',
    drag: 'free',
    perPage: 3,
    perMove: 1,
    gap: '1.5rem',
    arrows: false,
    pagination: false,
    /* The curved black waves above/below the strip grow with the screen
       width (~6.2vw each), so the slide height grows too (+12.5vw) to keep
       the visible part of each image tall on wide monitors. Keep in sync
       with .slider-main .splide__slide in /css/pages/index.css */
    height: 'max(500px, calc(400px + 12.5vw))',
    /* The images are square, so slides are square too (width = height):
       nothing gets cropped off the sides. perPage is ignored when
       fixedWidth is set; as many slides show as fit. */
    fixedWidth: 'max(500px, calc(400px + 12.5vw))',
    autoScroll: {
      speed: 1,
      pauseOnHover: true,
    },
    breakpoints: {
      992: {          // tablets
        perPage: 2,
        height: 'max(400px, calc(320px + 12.5vw))',
        fixedWidth: 'max(400px, calc(320px + 12.5vw))',
        gap: '1rem',
      },
      576: {          // mobile
        perPage: 1,
        height: 'max(300px, calc(260px + 12.5vw))',
        fixedWidth: 'min(100%, max(300px, calc(260px + 12.5vw)))',
        gap: '0.75rem',
      },
    },
  });
  main.mount(splide.Extensions);
  console.log('Splide mounted successfully:', main);
});

document.addEventListener("DOMContentLoaded", function () {
  /* =========================
     CUSTOM CURSOR
  ========================= */
  const cursor = document.querySelector(".custom-cursor");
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
    const hero = document.querySelector(".hero_v2");
    if (hero) {
      hero.addEventListener("mouseenter", () => cursor.style.opacity = "0");
      hero.addEventListener("mouseleave", () => cursor.style.opacity = "1");
    }
  }
  /* =========================
     COUNTER ANIMATION
  ========================= */
  const counters = document.querySelectorAll("[data-target]");
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el        = entry.target;
      const target    = +el.getAttribute("data-target");
      const suffix    = el.getAttribute("data-suffix") || "";
      const steps     = 2000 / 20;
      const increment = target / steps;
      let current     = 0;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = Math.floor(current) + suffix;
      }, 20);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));
  /* =========================
     DROPDOWN — INTERESTED IN
  ========================= */
  const dropdownItems = document.querySelectorAll("[data-value]");
  const inputField    = document.querySelector('input[name="Interested in"]');
  const label         = document.querySelector(".dropdown-label");
  const dropdown      = document.querySelector(".w-dropdown");
  dropdownItems.forEach(item => {
    item.style.cursor = "pointer";
    item.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      const value = this.getAttribute("data-value");
      if (label)      label.textContent  = value;
      if (inputField) inputField.value   = value;
      setTimeout(() => {
        if (dropdown) {
          const toggle = dropdown.querySelector(".w-dropdown-toggle");
          const list   = dropdown.querySelector(".w-dropdown-list");
          dropdown.classList.remove("w--open");
          if (toggle) { toggle.classList.remove("w--open"); toggle.setAttribute("aria-expanded", "false"); }
          if (list)   list.classList.remove("w--open");
        }
      }, 100);
    });
  });
  /* =========================
     CONTACT FORM SUBMIT BTN
  ========================= */
  const btn  = document.querySelector(".Button_Class_contact");
  const form = document.querySelector("wf-form-Email-form");
  if (btn && form) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      form.submit();
    });
  }
  /* ==========================================================================
     WORK CARDS ENTRANCE ANIMATION (DESKTOP + MOBILE)
     Matches Live Site: https://cloutgency.com/
     - Desktop (>767px): signature tilted fly-in (-496px, 480px, -26deg) & (+496px, 480px, 26deg)
     - Mobile (<=767px): slide-in (-50px / +50px)
     - Plays once, when the card's top passes ~58% of the viewport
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
        /* Same start pose as the live site: thrown in from below-left / below-right */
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

    /* Trigger once a card's top enters the viewport trigger line. */
    let ticking = false;
    const check = () => {
      ticking = false;
      const triggerY = window.innerHeight * (isMobile() ? 0.92 : 0.72);
      cards.forEach(card => {
        if (card.dataset.cardAnimated === "true" || !card.offsetParent) return;
        if (card.getBoundingClientRect().top < triggerY) animateIn(card);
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

document.addEventListener("DOMContentLoaded", function () {
  /* =========================
     FILTER SYSTEM
  ========================= */
  const tabs  = document.querySelectorAll("[filter-tab], .filter-tab-mob");
  const cards = document.querySelectorAll(".filter-card");
  function updateDropdownLabel(dropdown, selectedLabel) {
    const dropdownToggle = dropdown.querySelector(".w-dropdown-toggle");
    if (!dropdownToggle) return;
    let updated = false;
    /* Try 1: direct child element that is NOT the webflow arrow icon */
    for (const child of dropdownToggle.children) {
      if (!child.classList.contains("w-icon-dropdown-toggle")) {
        child.textContent = selectedLabel;
        updated = true;
        break;
      }
    }
    /* Try 2: plain text node (Webflow "T" text block) */
    if (!updated) {
      for (const node of dropdownToggle.childNodes) {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
          node.textContent = " " + selectedLabel + " ";
          updated = true;
          break;
        }
      }
    }
    /* Try 3: nuclear — deepest text-only child element */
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
  function closeDropdown(dropdown) {
    const dropdownToggle = dropdown.querySelector(".w-dropdown-toggle");
    const dropdownList   = dropdown.querySelector(".w-dropdown-list");
    dropdown.classList.remove("w--open");
    if (dropdownList) {
      dropdownList.classList.remove("w--open");
    }
    if (dropdownToggle) {
      dropdownToggle.classList.remove("w--open");
      dropdownToggle.setAttribute("aria-expanded", "false");
    }
  }
  function filterCards(tab) {
    if (!tab || !cards.length) return;
    /* --- active state on all tabs --- */
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    /* --- get filter value --- */
    const filter = (
      tab.getAttribute("filter-tab") ||
      tab.getAttribute("data-filter") ||
      "all"
    ).toLowerCase();
    /* --- show / hide cards --- */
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
    const grid = document.querySelector(".card_wraper_ourwork");
    if (grid) {
      let emptyNote = grid.parentElement.querySelector(".work-filter-empty");
      if (matchCount === 0) {
        if (!emptyNote) {
          emptyNote = document.createElement("div");
          emptyNote.className = "work-filter-empty";
          emptyNote.style.cssText = "text-align:center;padding:36px 20px;color:#fff8db;font-size:15px;";
          emptyNote.innerHTML = 'No Home-featured projects in this category yet. <a href="/our-works" style="color:#ffd700;text-decoration:underline;font-weight:700;margin-left:6px;">View all projects &rarr;</a>';
          grid.after(emptyNote);
        }
        emptyNote.style.display = "block";
      } else if (emptyNote) {
        emptyNote.style.display = "none";
      }
    }
    /* --- update dropdown toggle label if tab is inside a dropdown --- */
    const dropdown = tab.closest(".w-dropdown");
    if (dropdown) {
      updateDropdownLabel(dropdown, tab.textContent.trim());
      closeDropdown(dropdown);
    }
  }
  /* --- bind click events --- */
  if (tabs.length && cards.length) {
    tabs.forEach(tab => {
      tab.addEventListener("click", function (e) {
        e.preventDefault();
        filterCards(tab);
      });
    });
    /* --- trigger default "all" tab on load --- */
    const defaultTab =
      document.querySelector('[filter-tab="all"]') ||
      document.querySelector('[data-filter="all"]') ||
      document.querySelector(".filter-tab-mob");
    if (defaultTab) filterCards(defaultTab);
  }
});

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".floating-section").forEach(section => {
    const card = section.querySelector(".floating-visual");
    if (!card) return;
    let x = 0, y = 0;
    let targetX = section.offsetWidth / 2;
    let targetY = section.offsetHeight / 2;
    let isScrolling = false;
    let scrollTimer = null;
    function hideCard() {
      card.style.opacity = "0";
      card.style.visibility = "hidden";
    }
    function showCard() {
      if (isScrolling) return;
      card.style.visibility = "visible";
      card.style.opacity = "1";
    }
    function startScrollHide() {
      isScrolling = true;
      hideCard();
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        isScrolling = false;
      }, 300);
    }
    window.addEventListener("scroll", startScrollHide, { passive:true });
    window.addEventListener("wheel", startScrollHide, { passive:true });
    window.addEventListener("touchmove", startScrollHide, { passive:true });
    section.addEventListener("mousemove", e => {
      if (isScrolling) return;
      const rect = section.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      showCard();
    });
    section.addEventListener("mouseleave", hideCard);
    function animate() {
      x += (targetX - x) * 0.12;
      y += (targetY - y) * 0.12;
      card.style.transform =
        `translate(${x - 175}px, ${y - 120}px)`;
      requestAnimationFrame(animate);
    }
    hideCard();
    animate();
  });
});

window.Webflow ||= [];
window.Webflow.push(() => {
    const services = document.querySelectorAll('.list_services');
    function updateActiveService() {
        services.forEach(service => {
            const heading = service.querySelector('.serve_mob_heading');
            if (!heading) return;
            const height = service.offsetHeight;
            if (height > 200) {
                heading.classList.add('active');
            } else {
                heading.classList.remove('active');
            }
        });
    }
    updateActiveService();
    setInterval(updateActiveService, 100);
});

/* Mobile Hero Star Zoom-Out Scroll Animation (<= 991px) */
document.addEventListener("DOMContentLoaded", function () {
  var hero = document.querySelector(".hero_v2");
  var star = hero ? hero.querySelector(".image-224") : null;
  if (!hero || !star) return;

  var rafPending = false;
  var clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };

  function updateMobileHeroStar() {
    rafPending = false;
    if (window.innerWidth > 991) {
      star.style.removeProperty("--hero-star-scale");
      star.style.removeProperty("--hero-star-rot");
      star.style.removeProperty("--hero-star-opacity");
      return;
    }

    var rect = hero.getBoundingClientRect();
    var maxTravel = Math.max(1, hero.offsetHeight - window.innerHeight);
    var p = clamp(-rect.top / maxTravel, 0, 1);

    var zoomT = clamp(p / 0.52, 0, 1);
    var scale = 1 + Math.pow(zoomT, 1.35) * 54;
    var rot = zoomT * 240;
    var fade = 1 - clamp((p - 0.48) / 0.18, 0, 1);

    star.style.setProperty("--hero-star-scale", scale.toFixed(3));
    star.style.setProperty("--hero-star-rot", rot.toFixed(2) + "deg");
    star.style.setProperty("--hero-star-opacity", fade.toFixed(3));
  }

  function scheduleUpdate() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateMobileHeroStar);
    }
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  updateMobileHeroStar();
});