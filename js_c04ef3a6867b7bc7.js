/* ==========================================================================
   Extra Ali 4K — Interactive Behaviors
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
      const originalText = copyTextEl ? copyTextEl.textContent : "نسخ";

      btn.classList.add("copied");
      if (copyTextEl) copyTextEl.textContent = "تم النسخ ✓";

      showToast(`تم نسخ الكود ${code} — الصقه في تطبيق Downloader`);

      setTimeout(() => {
        btn.classList.remove("copied");
        if (copyTextEl) copyTextEl.textContent = originalText;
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
      e.stopPropagation(); // prevent opening lightbox when clicking quality switcher
      const q = pill.getAttribute("data-q");
      document.querySelectorAll(".q-pill").forEach((p) => p.classList.toggle("active", p === pill));
      if (qualityHint && q && qualityDescriptions[q]) {
        qualityHint.innerHTML = qualityDescriptions[q];
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Image Lightbox Modal
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "صورة من تطبيق Extra Ali 4K";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-lightbox-src]").forEach((el) => {
    const trigger = () => {
      const src = el.getAttribute("data-lightbox-src");
      const caption = el.getAttribute("data-lightbox-caption");
      if (src) openLightbox(src, caption);
    };
    el.addEventListener("click", trigger);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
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
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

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
})();
