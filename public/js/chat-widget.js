/* WhatsApp chat button for the static case-study pages.
   Same widget as views/partials/footer.ejs: change both together. */
(function () {
  if (document.getElementById("cloutWaFab")) return;
  var style = document.createElement("style");
  style.textContent = `
    .clout-wa-fab {
      position: fixed;
      bottom: max(16px, env(safe-area-inset-bottom, 16px));
      right: 16px;
      z-index: 9998;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: none;
      background: #25D366;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 6px 20px rgba(37, 211, 102, 0.38), 0 2px 8px rgba(0, 0, 0, 0.35);
      transition: transform 0.22s ease, background-color 0.22s ease, box-shadow 0.22s ease;
      -webkit-tap-highlight-color: transparent;
      padding: 0;
    }
    .clout-wa-fab:hover {
      background: #20bd5a;
      transform: translateY(-2px) scale(1.03);
      box-shadow: 0 10px 26px rgba(37, 211, 102, 0.45);
    }
    .clout-wa-fab:active { transform: scale(0.95); }
    .clout-wa-fab svg { width: 28px; height: 28px; display: block; flex-shrink: 0; }
    .clout-wa-fab .wa-icon-close { display: none; }
    .clout-wa-fab.is-open .wa-icon-chat { display: none; }
    .clout-wa-fab.is-open .wa-icon-close { display: block; }
    .clout-wa-badge {
      position: absolute;
      top: -3px;
      right: -2px;
      min-width: 20px;
      height: 20px;
      padding: 0 5px;
      border-radius: 999px;
      background: #ff2d20;
      color: #fff;
      font-family: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 11px;
      font-weight: 700;
      line-height: 20px;
      text-align: center;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
      pointer-events: none;
    }
    .clout-wa-fab.is-seen .clout-wa-badge { display: none; }

    .clout-wa-popup {
      position: fixed;
      bottom: calc(82px + env(safe-area-inset-bottom, 0px));
      right: 16px;
      width: min(352px, calc(100vw - 24px));
      max-height: min(470px, calc(100dvh - 108px));
      z-index: 9998;
      border-radius: 18px;
      overflow: hidden;
      background: #efeae2;
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.08);
      display: flex;
      flex-direction: column;
      font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      text-transform: none;
      letter-spacing: normal;
      opacity: 0;
      transform: translateY(14px) scale(0.96);
      transform-origin: bottom right;
      pointer-events: none;
      visibility: hidden;
      transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.22s ease;
    }
    .clout-wa-popup.is-open {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
      visibility: visible;
    }
    .clout-wa-head {
      background: #075E54;
      color: #fff;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .clout-wa-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #060505;
      padding: 6px;
      object-fit: contain;
      flex-shrink: 0;
      border: 1.5px solid rgba(255, 255, 255, 0.25);
    }
    .clout-wa-head-info { min-width: 0; flex: 1; }
    .clout-wa-name { font-size: 15px; font-weight: 700; line-height: 1.25; color: #fff; }
    .clout-wa-tag {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.85);
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 2px;
    }
    .clout-wa-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #25D366;
      flex-shrink: 0;
    }
    .clout-wa-close-x {
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.85);
      font-size: 22px;
      line-height: 1;
      padding: 4px 6px;
      cursor: pointer;
    }
    .clout-wa-body {
      padding: 16px 14px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background-color: #e5ddd4;
      background-image: radial-gradient(rgba(0, 0, 0, 0.04) 1px, transparent 1px);
      background-size: 14px 14px;
    }
    .clout-wa-msg {
      align-self: flex-start;
      max-width: 86%;
      background: #fff;
      color: #1f2937;
      padding: 10px 13px;
      border-radius: 0 12px 12px 12px;
      font-size: 13.5px;
      line-height: 1.45;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
    }
    .clout-wa-chips {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 7px;
      margin-top: 4px;
    }
    .clout-wa-chip {
      background: #fff;
      color: #075E54;
      border: 1px solid rgba(7, 94, 84, 0.25);
      border-radius: 999px;
      padding: 8px 14px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      text-align: right;
      transition: background-color 0.18s ease, color 0.18s ease;
    }
    .clout-wa-chip:hover {
      background: #25D366;
      border-color: #25D366;
      color: #fff;
    }
    .clout-wa-foot {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 12px;
      background: #f0f2f5;
      border-top: 1px solid rgba(0, 0, 0, 0.06);
    }
    .clout-wa-input {
      flex: 1;
      min-width: 0;
      border: 1px solid #d1d5db;
      background: #fff;
      color: #111827;
      border-radius: 999px;
      padding: 9px 14px;
      font-size: 14px;
      outline: none;
    }
    .clout-wa-input:focus { border-color: #25D366; }
    .clout-wa-send {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: none;
      background: #25D366;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
    }
    .clout-wa-send:hover { background: #20bd5a; }
    @media (max-width: 480px) {
      .clout-wa-fab {
        bottom: max(14px, env(safe-area-inset-bottom, 14px));
        right: 14px;
        width: 52px;
        height: 52px;
      }
      .clout-wa-fab svg { width: 26px; height: 26px; }
      .clout-wa-popup {
        right: 12px;
        bottom: calc(76px + env(safe-area-inset-bottom, 0px));
      }
    }
  `;
  /* keep "To top" clear of the chat button */
  style.textContent += "#toTopBtn{left:auto!important;right:86px!important;bottom:22px!important;background:rgba(17,17,17,.72)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.14)!important;border-radius:50px!important;padding:8px 12px!important;font:600 12px/21.12px Lufga,Arial,sans-serif!important;gap:2px!important}" +
    "#toTopBtn span{font-size:16px!important;font-weight:600!important;line-height:1!important}" +
    "@media(max-width:768px){#toTopBtn{right:78px!important;bottom:calc(16px + env(safe-area-inset-bottom,0px))!important;transform:none!important}}";
  document.head.appendChild(style);
  document.body.insertAdjacentHTML("beforeend", `<div class="clout-wa-popup" id="cloutWaPopup" role="dialog" aria-label="Cloutgency WhatsApp Chat" aria-hidden="true">
    <div class="clout-wa-head">
      <img src="/images/Group-1795.png" alt="Cloutgency" class="clout-wa-avatar">
      <div class="clout-wa-head-info">
        <div class="clout-wa-name">Cloutgency</div>
        <div class="clout-wa-tag"><span class="clout-wa-dot"></span>Usually reply in 4 minutes</div>
      </div>
      <button type="button" class="clout-wa-close-x" id="cloutWaClose" aria-label="Close WhatsApp chat">&times;</button>
    </div>
    <div class="clout-wa-body">
      <div class="clout-wa-msg">Welcome to Cloutgency!!!</div>
      <div class="clout-wa-msg">Looking for something specific? Pick an option below or send us a message:</div>
      <div class="clout-wa-chips">
        <button type="button" class="clout-wa-chip" data-wa-text="Hi Cloutgency, I'd like to talk to sales">I'd like to talk to sales</button>
        <button type="button" class="clout-wa-chip" data-wa-text="Hi Cloutgency, I'd like the brochure">I'd like the brochure</button>
      </div>
    </div>
    <form class="clout-wa-foot" id="cloutWaForm">
      <input type="text" class="clout-wa-input" id="cloutWaInput" placeholder="Send a message..." autocomplete="off">
      <button type="submit" class="clout-wa-send" aria-label="Send on WhatsApp">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
      </button>
    </form>
  </div>

  <button type="button" class="clout-wa-fab" id="cloutWaFab" aria-label="Chat on WhatsApp" aria-expanded="false">
    <span class="clout-wa-badge" aria-hidden="true">1</span>
    <svg class="wa-icon-chat" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.42 1.3-1.97 1.38-.5.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.31.4-.45.54-.15.15-.3.31-.13.61.18.3.78 1.29 1.67 2.09 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.23.57.35.08.13.08.73-.16 1.41z"/>
    </svg>
    <svg class="wa-icon-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  </button>`);
})();
(function () {
      var WA_ID = "917418485333";
      var fab = document.getElementById("cloutWaFab");
      var popup = document.getElementById("cloutWaPopup");
      var closeBtn = document.getElementById("cloutWaClose");
      var form = document.getElementById("cloutWaForm");
      var input = document.getElementById("cloutWaInput");
      if (!fab || !popup) return;

      function openWhatsAppUrl(text) {
        var url = "https://wa.me/" + WA_ID + (text ? "?text=" + encodeURIComponent(text) : "");
        window.open(url, "_blank", "noopener,noreferrer");
      }

      function setOpen(next) {
        fab.classList.toggle("is-open", next);
        fab.setAttribute("aria-expanded", next ? "true" : "false");
        popup.classList.toggle("is-open", next);
        popup.setAttribute("aria-hidden", next ? "false" : "true");
        if (next) fab.classList.add("is-seen");
      }

      fab.addEventListener("click", function (e) {
        e.stopPropagation();
        setOpen(!popup.classList.contains("is-open"));
      });
      if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); });

      popup.querySelectorAll(".clout-wa-chip").forEach(function (chip) {
        chip.addEventListener("click", function () {
          openWhatsAppUrl(chip.getAttribute("data-wa-text") || "");
        });
      });

      if (form) {
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          var val = input ? input.value.trim() : "";
          openWhatsAppUrl(val || "Hi Cloutgency, I'd like to connect!");
          if (input) input.value = "";
        });
      }

      document.addEventListener("click", function (e) {
        if (popup.classList.contains("is-open") && !popup.contains(e.target) && !fab.contains(e.target)) {
          setOpen(false);
        }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && popup.classList.contains("is-open")) setOpen(false);
      });
    })();
