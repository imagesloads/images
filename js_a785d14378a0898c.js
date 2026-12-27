/* ==========================================================================
   Extra Ali 4K — Interactive Behaviors & Smart TV Remote Spatial Navigation
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const header = document.getElementById("siteHeader");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 18);
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* ------------------------------------------------------------------------
     2. Copy Downloader Codes + Toast Notification
     ------------------------------------------------------------------------ */
  const toast = document.getElementById("copyToast");
  const toastMessage = document.getElementById("toastMessage");
  let toastTimer = null;

  function showToast(msg) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2600);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // fallback below
      }
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.getAttribute("data-copy");
      if (!code) return;
      await copyToClipboard(code);

      const copyTextEl = btn.querySelector(".copy-text");
      const copyIconEl = btn.querySelector(".copy-icon");
      const originalText = copyTextEl ? copyTextEl.textContent : "نسخ";

      btn.classList.add("copied");
      if (copyTextEl) copyTextEl.textContent = "تم النسخ";
      if (copyIconEl) {
        copyIconEl.classList.remove("fa-regular", "fa-copy");
        copyIconEl.classList.add("fa-solid", "fa-check");
      }

      showToast("تم نسخ الكود " + code + " - الصقه في تطبيق Downloader");

      setTimeout(() => {
        btn.classList.remove("copied");
        if (copyTextEl) copyTextEl.textContent = originalText;
        if (copyIconEl) {
          copyIconEl.classList.remove("fa-solid", "fa-check");
          copyIconEl.classList.add("fa-regular", "fa-copy");
        }
      }, 2000);
    });
  });

  /* ------------------------------------------------------------------------
     3. Device Mode Filter Tabs (Highlights Relevant Cards Smoothly)
     ------------------------------------------------------------------------ */
  const deviceTabs = document.querySelectorAll(".device-tab");
  const downloadCards = document.querySelectorAll(".download-card");

  deviceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const device = tab.getAttribute("data-device") || "all";

      deviceTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });

      downloadCards.forEach((card) => {
        const targets = (card.getAttribute("data-targets") || "all").split(" ");
        if (device === "all") {
          card.classList.remove("dimmed", "highlighted");
        } else if (targets.includes(device)) {
          card.classList.remove("dimmed");
          card.classList.add("highlighted");
        } else {
          card.classList.remove("highlighted");
          card.classList.add("dimmed");
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     4. Interactive Quality Pills Info
     ------------------------------------------------------------------------ */
  const qualityDescriptions = {
    "4k": "جودة <strong>4K HDR</strong>: مثالية للشاشات الذكية الكبيرة وسرعات الإنترنت العالية لتجربة ملعب حقيقية.",
    fhd: "جودة <strong>FHD 1080p</strong>: صورة حادة وسلسة جداً وتوازن رائع بين الوضوح واستهلاك الإنترنت.",
    hd: "جودة <strong>HD 720p</strong>: ممتازة للاتصال المتوسط والهواتف النقالة مع ثبات عالٍ أثناء المباريات.",
    sd: "جودة <strong>SD</strong>: مصممة لسرعات الإنترنت الضعيفة أو بيانات الهاتف لضمان مشاهدة مستمرة بدون تقطيع."
  };

  const qualityHint = document.getElementById("qualityHint");
  document.querySelectorAll(".q-pill").forEach((pill) => {
    pill.addEventListener("click", (e) => {
      e.stopPropagation();
      const q = pill.getAttribute("data-q");
      document.querySelectorAll(".q-pill").forEach((p) => p.classList.toggle("active", p === pill));
      if (qualityHint && q && qualityDescriptions[q]) {
        qualityHint.innerHTML = qualityDescriptions[q];
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Image Lightbox Modal (With Focus Restoration for TV Remote)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  let lastFocusedBeforeLightbox = null;

  function openLightbox(src, caption, openerEl) {
    if (!lightbox || !lightboxImg) return;
    lastFocusedBeforeLightbox = openerEl || document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "صورة من تطبيق Extra Ali 4K";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lightboxClose) {
      setTimeout(() => lightboxClose.focus({ preventScroll: true }), 40);
    }
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedBeforeLightbox && typeof lastFocusedBeforeLightbox.focus === "function") {
      lastFocusedBeforeLightbox.focus({ preventScroll: true });
      lastFocusedBeforeLightbox = null;
    }
  }

  document.querySelectorAll("[data-lightbox-src]").forEach((el) => {
    const trigger = () => {
      const src = el.getAttribute("data-lightbox-src");
      const caption = el.getAttribute("data-lightbox-caption");
      if (src) openLightbox(src, caption, el);
    };
    el.addEventListener("click", trigger);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " " || e.keyCode === 13 || e.keyCode === 23) {
        e.preventDefault();
        trigger();
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* ------------------------------------------------------------------------
     6. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      if (!item) return;
      const isOpen = item.classList.contains("open");

      document.querySelectorAll(".faq-item").forEach((other) => {
        other.classList.remove("open");
        const btn = other.querySelector(".faq-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Scroll Reveal & Mobile Bottom Nav Active Spy
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  const mbarItems = document.querySelectorAll(".mbar-item");
  const spySections = ["downloads", "tv-codes", "xpola", "gallery"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && spySections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            mbarItems.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("data-section") === id);
            });
          }
        });
      },
      { threshold: 0.25 }
    );
    spySections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     8. Smart TV Remote Control Spatial Navigation (D-Pad / OK / Back / CH)
     ------------------------------------------------------------------------ */
  const FOCUSABLE_SELECTOR = ".tv-focusable";

  function isElementVisible(el) {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity) === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function getFocusableElements() {
    if (lightbox && lightbox.classList.contains("open")) {
      return lightboxClose ? [lightboxClose] : [];
    }
    return Array.from(document.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => {
      if (lightbox && lightbox.contains(el)) return false;
      return isElementVisible(el);
    });
  }

  function enableTVMode() {
    if (!document.body.classList.contains("tv-remote-mode")) {
      document.body.classList.add("tv-remote-mode");
    }
  }

  function disableTVMode() {
    document.body.classList.remove("tv-remote-mode");
  }

  // Exit TV mode visual HUD cleanly when user uses mouse or touch
  window.addEventListener("pointerdown", disableTVMode, { passive: true });
  window.addEventListener("mousemove", (e) => {
    if (Math.abs(e.movementX) > 6 || Math.abs(e.movementY) > 6) {
      disableTVMode();
    }
  }, { passive: true });

  function focusElementSmooth(el) {
    if (!el) return;
    // Ensure parent reveal sections are immediately visible when reached by remote
    const revealParent = el.closest(".reveal");
    if (revealParent) revealParent.classList.add("visible");

    el.focus({ preventScroll: true });
    el.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "nearest"
    });
  }

  function findNextSpatialElement(current, direction) {
    const candidates = getFocusableElements().filter((el) => el !== current);
    if (!candidates.length) return null;

    const cur = current.getBoundingClientRect();
    const curCx = cur.left + cur.width / 2;
    const curCy = cur.top + cur.height / 2;

    let bestEl = null;
    let bestScore = Infinity;

    for (const el of candidates) {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;

      let primary = 0;
      let secondary = 0;
      let inDirection = false;

      if (direction === "ArrowDown") {
        primary = r.top - cur.bottom;
        if (cy > curCy + 8 && primary > -cur.height * 0.45) {
          inDirection = true;
          primary = Math.max(0, primary) + (cy - curCy) * 0.35;
          secondary = Math.abs(cx - curCx);
        }
      } else if (direction === "ArrowUp") {
        primary = cur.top - r.bottom;
        if (cy < curCy - 8 && primary > -cur.height * 0.45) {
          inDirection = true;
          primary = Math.max(0, primary) + (curCy - cy) * 0.35;
          secondary = Math.abs(cx - curCx);
        }
      } else if (direction === "ArrowRight") {
        primary = r.left - cur.right;
        // Prefer elements roughly on the same horizontal band
        const verticalOverlap = Math.min(cur.bottom, r.bottom) - Math.max(cur.top, r.top);
        if (cx > curCx + 8 && (verticalOverlap > -40 || Math.abs(cy - curCy) < 110)) {
          inDirection = true;
          primary = Math.max(0, primary) + (cx - curCx) * 0.3;
          secondary = Math.abs(cy - curCy) * 2.6;
        }
      } else if (direction === "ArrowLeft") {
        primary = cur.left - r.right;
        const verticalOverlap = Math.min(cur.bottom, r.bottom) - Math.max(cur.top, r.top);
        if (cx < curCx - 8 && (verticalOverlap > -40 || Math.abs(cy - curCy) < 110)) {
          inDirection = true;
          primary = Math.max(0, primary) + (curCx - cx) * 0.3;
          secondary = Math.abs(cy - curCy) * 2.6;
        }
      }

      if (!inDirection) continue;

      // Cross-axis penalty favors aligned neighbors in grids and button rows
      const score = primary + secondary * 1.45;
      if (score < bestScore) {
        bestScore = score;
        bestEl = el;
      }
    }

    return bestEl;
  }

  function jumpSectionByRemote(delta) {
    const sections = Array.from(document.querySelectorAll("[data-tv-section]"));
    if (!sections.length) return;
    const active = document.activeElement;
    let currentIdx = sections.findIndex((sec) => sec.contains(active));
    if (currentIdx === -1) currentIdx = 0;
    const nextIdx = Math.max(0, Math.min(sections.length - 1, currentIdx + delta));
    const targetSection = sections[nextIdx];
    const firstFocusable = targetSection.querySelector(FOCUSABLE_SELECTOR);
    if (firstFocusable && isElementVisible(firstFocusable)) {
      focusElementSmooth(firstFocusable);
    } else {
      targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function normalizeRemoteKey(e) {
    const k = e.key;
    const code = e.keyCode || e.which;
    if (k === "ArrowUp" || k === "Up" || code === 38) return "ArrowUp";
    if (k === "ArrowDown" || k === "Down" || code === 40) return "ArrowDown";
    if (k === "ArrowLeft" || k === "Left" || code === 37) return "ArrowLeft";
    if (k === "ArrowRight" || k === "Right" || code === 39) return "ArrowRight";
    if (k === "Enter" || k === "NumpadEnter" || k === "Select" || code === 13 || code === 23) return "OK";
    if (k === "Escape" || k === "Backspace" || k === "BrowserBack" || k === "GoBack" || code === 27 || code === 8 || code === 10009 || code === 461) return "Back";
    if (k === "PageDown" || k === "ChannelDown" || code === 34 || code === 428) return "SectionNext";
    if (k === "PageUp" || k === "ChannelUp" || code === 33 || code === 427) return "SectionPrev";
    return null;
  }

  document.addEventListener("keydown", (e) => {
    // Allow normal typing if an input/textarea is ever focused
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    const action = normalizeRemoteKey(e);
    if (!action) return;

    if (action === "Back") {
      if (lightbox && lightbox.classList.contains("open")) {
        e.preventDefault();
        closeLightbox();
        return;
      }
      if (document.body.classList.contains("tv-remote-mode")) {
        e.preventDefault();
        const initialBtn = document.querySelector("[data-tv-initial='true']") || getFocusableElements()[0];
        if (initialBtn) {
          focusElementSmooth(initialBtn);
          showToast("تم الرجوع إلى بداية الصفحة");
        }
      }
      return;
    }

    if (action === "SectionNext" || action === "SectionPrev") {
      e.preventDefault();
      enableTVMode();
      jumpSectionByRemote(action === "SectionNext" ? 1 : -1);
      return;
    }

    if (action === "OK") {
      if (document.body.classList.contains("tv-remote-mode")) {
        const active = document.activeElement;
        if (active && active.matches && active.matches(FOCUSABLE_SELECTOR)) {
          // Links and buttons handle native Enter; only manually click custom role="button" elements or Android TV keyCode 23
          if (e.keyCode === 23 || (active.tagName !== "A" && active.tagName !== "BUTTON")) {
            e.preventDefault();
            active.click();
          }
        }
      }
      return;
    }

    // D-Pad Directions: ArrowUp, ArrowDown, ArrowLeft, ArrowRight
    e.preventDefault();
    enableTVMode();

    const focusables = getFocusableElements();
    if (!focusables.length) return;

    const current = document.activeElement;
    if (!current || !focusables.includes(current)) {
      const initial = document.querySelector("[data-tv-initial='true']") || focusables[0];
      focusElementSmooth(initial);
      return;
    }

    const next = findNextSpatialElement(current, action);
    if (next) {
      focusElementSmooth(next);
    } else if (action === "ArrowDown") {
      window.scrollBy({ top: 260, behavior: "smooth" });
    } else if (action === "ArrowUp") {
      window.scrollBy({ top: -260, behavior: "smooth" });
    }
  });

  // Auto-enable TV Remote Mode on Smart TV browsers (Android TV, Fire TV, Tizen, WebOS, etc.)
  const ua = navigator.userAgent || "";
  const isSmartTV = /SMART-TV|SmartTV|Tizen|Web0S|webOS|Android TV|GoogleTV|AFT|BRAVIA|CrKey|HbbTV|NetCast|Viera|TV Safari/i.test(ua);
  if (isSmartTV) {
    enableTVMode();
    revealEls.forEach((el) => el.classList.add("visible"));
    const initial = document.querySelector("[data-tv-initial='true']");
    if (initial) {
      setTimeout(() => initial.focus({ preventScroll: true }), 150);
    }
  }
})();
