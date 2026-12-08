/**
 * MODULE 8: Promotions & Campaign Banner Module (js/promotions-module.js)
 * Handles active promotion campaign names, announcement ticker bars, hero promotional copy,
 * trust badges, and promotional discounts across the storefront.
 */

// Active Promotion / Campaign Name (defaults to Pink City Heritage Mela)
let activePromotionName = (typeof PROMOTIONS !== "undefined" && PROMOTIONS.promotionName)
  ? PROMOTIONS.promotionName
  : "Pink City Heritage Mela";

/**
 * Returns the currently active promotion name
 */
function getPromotionName() {
  if (typeof PROMOTIONS !== "undefined" && PROMOTIONS.promotionName) {
    return PROMOTIONS.promotionName;
  }
  return activePromotionName;
}

/**
 * Sets and synchronizes a new promotion / campaign name
 */
function setPromotionName(name) {
  activePromotionName = name;
  if (typeof PROMOTIONS !== "undefined") {
    PROMOTIONS.promotionName = name;
    try {
      if (typeof STORAGE_KEYS !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(PROMOTIONS));
      }
    } catch (e) {
      console.error("Failed to persist promotion name:", e);
    }
  }
  renderPromotions();
}

/**
 * Renders all promotional UI elements across the storefront
 */
function renderPromotions() {
  if (typeof PROMOTIONS === "undefined") return;

  const promoName = getPromotionName();

  // 1. Top Ticker Bar & Campaign Title
  const tickerEl = document.getElementById("top-promo-ticker");
  if (tickerEl) {
    if (PROMOTIONS.tickerEnabled === false) {
      tickerEl.classList.add("hidden");
    } else {
      tickerEl.classList.remove("hidden");

      // Active Promotion / Campaign Name
      const promoNameEl = document.getElementById("ticker-promo-name");
      if (promoNameEl) {
        promoNameEl.textContent = promoName;
      }

      // Ticker Tag Badge
      const badgeEl = document.getElementById("ticker-badge-text");
      if (badgeEl && PROMOTIONS.tickerBadge) {
        badgeEl.textContent = PROMOTIONS.tickerBadge;
      }

      // Announcement Text
      const textEl = document.getElementById("ticker-announcement-text");
      if (textEl && PROMOTIONS.tickerText) {
        textEl.textContent = PROMOTIONS.tickerText;
      }

      // Quick Coupon Trigger 1
      const btn1 = document.getElementById("ticker-btn-c1");
      if (btn1 && PROMOTIONS.tickerCoupon1) {
        btn1.textContent = `Use Code: ${PROMOTIONS.tickerCoupon1}`;
        btn1.setAttribute("onclick", `applyCouponQuick('${PROMOTIONS.tickerCoupon1}')`);
      }

      // Quick Coupon Trigger 2
      const btn2 = document.getElementById("ticker-btn-c2");
      if (btn2 && PROMOTIONS.tickerCoupon2) {
        btn2.textContent = `Code: ${PROMOTIONS.tickerCoupon2}`;
        btn2.setAttribute("onclick", `applyCouponQuick('${PROMOTIONS.tickerCoupon2}')`);
      }
    }
  }

  // 2. Hero Showcase Mode: Optional Video Advertisement OR Normal Hero Banner
  const heroSection = document.getElementById("hero-banner-section");
  const heroVideoSection = document.getElementById("hero-video-section");
  const heroCopyWrap = document.getElementById("hero-copy-wrap");
  const heroLayoutWrap = document.getElementById("hero-layout-wrap");
  const heroBgImg = document.getElementById("hero-bg-image");
  const heroBadge = document.getElementById("hero-tagline-badge");
  const heroHeading = document.getElementById("hero-main-heading");
  const heroSubtitle = document.getElementById("hero-subtitle-desc");
  const heroCtaWrap = document.getElementById("hero-cta-wrap");

  const escapePromoHtml = (str) => String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const apiBase = typeof getAdminApiBase === "function"
    ? getAdminApiBase()
    : "http://localhost/nakhrajaipur/nakhra-jaipur-admin/api";
  const manualVideoUrl = (PROMOTIONS.heroVideoUrl || "").trim();
  const isWebPageVideo = /(youtube\.com|youtu\.be|vimeo\.com)/i.test(manualVideoUrl);
  const dbVideoId = (PROMOTIONS.heroVideoId || "").trim();
  let resolvedVideoSrc = "";
  if (manualVideoUrl && !isWebPageVideo) {
    resolvedVideoSrc = manualVideoUrl.startsWith("/promotions/video/")
      ? `${apiBase}${manualVideoUrl}`
      : manualVideoUrl;
  } else if (dbVideoId) {
    resolvedVideoSrc = `${apiBase}/promotions/video/${encodeURIComponent(dbVideoId)}`;
  }

  const useVideoHero = PROMOTIONS.heroDisplayMode === "video" && Boolean(resolvedVideoSrc) && Boolean(heroVideoSection);

  if (heroVideoSection) {
    if (useVideoHero) {
      if (heroSection) heroSection.classList.add("hidden");
      heroVideoSection.classList.remove("hidden");

      const widthMode = PROMOTIONS.heroVideoBannerWidth === "full" ? "full" : "boxed";
      const rawHeight = String(PROMOTIONS.heroVideoBannerHeight || "auto");
      const isAutoHeight = rawHeight === "auto";
      const heightPx = Math.min(720, Math.max(220, Number(rawHeight) || 360));
      const fitClass = PROMOTIONS.heroVideoFit === "cover" ? "object-cover" : "object-contain";
      const autoplay = PROMOTIONS.heroVideoAutoplay !== false;
      const muted = PROMOTIONS.heroVideoMuted !== false || autoplay;
      const controls = PROMOTIONS.heroVideoControls !== false;
      const overlayTitle = (PROMOTIONS.heroVideoOverlayTitle || "").trim();
      const overlayCtaText = (PROMOTIONS.heroVideoOverlayCtaText || "").trim();
      const overlayCtaTarget = (PROMOTIONS.heroVideoOverlayCtaTarget || "SCROLL_CATALOG").trim();
      const accentColor = PROMOTIONS.heroAccentColor || "#ff3f6c";

      const renderKey = JSON.stringify([
        resolvedVideoSrc,
        widthMode,
        rawHeight,
        fitClass,
        autoplay,
        muted,
        controls,
        overlayTitle,
        overlayCtaText,
        overlayCtaTarget,
        accentColor
      ]);

      if (heroVideoSection.dataset.renderKey !== renderKey) {
        heroVideoSection.dataset.renderKey = renderKey;
        const containerClass = widthMode === "full"
          ? "w-full relative overflow-hidden bg-black"
          : "max-w-7xl mx-auto px-4 sm:px-6 py-4";
        const frameClass = widthMode === "full"
          ? "relative overflow-hidden bg-black"
          : "relative overflow-hidden rounded-2xl shadow-md border border-pink-100 bg-black";
        const videoClass = isAutoHeight
          ? "w-full h-auto block mx-auto object-contain bg-black"
          : `w-full block mx-auto ${fitClass} bg-black`;
        const videoStyle = isAutoHeight
          ? "max-height: 82vh;"
          : `height: clamp(220px, 56vw, ${heightPx}px);`;
        const overlayPad = controls ? "p-4 sm:p-6 pb-12 sm:pb-12" : "p-4 sm:p-6";
        const escapedTarget = overlayCtaTarget.replace(/'/g, "\\'");

        heroVideoSection.className = "relative overflow-hidden bg-gradient-to-r from-[#fff0f3] via-[#fff8f1] to-[#fdf2f8] border-b border-pink-100";
        heroVideoSection.innerHTML = `
          <div class="${containerClass}">
            <div class="${frameClass}">
              <video
                src="${escapePromoHtml(resolvedVideoSrc)}"
                ${autoplay ? "autoplay loop" : ""}
                ${muted ? "muted" : ""}
                ${controls ? "controls" : ""}
                playsinline
                preload="metadata"
                class="${videoClass}"
                style="${videoStyle}"
              ></video>
              ${(overlayTitle || overlayCtaText) ? `
                <div class="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent ${overlayPad} flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  ${overlayTitle ? `<div class="font-serif-royal text-lg sm:text-2xl font-bold text-white drop-shadow">${escapePromoHtml(overlayTitle)}</div>` : "<div></div>"}
                  ${overlayCtaText ? `
                    <button
                      type="button"
                      onclick="triggerHeroBannerCta('${escapePromoHtml(escapedTarget)}')"
                      class="pointer-events-auto self-start sm:self-auto px-5 py-2.5 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider shadow-lg hover:brightness-110 transition-all cursor-pointer"
                      style="background-color: ${escapePromoHtml(accentColor)};"
                    >
                      ${escapePromoHtml(overlayCtaText)}
                    </button>
                  ` : ""}
                </div>
              ` : ""}
            </div>
          </div>
        `;
      }
    } else {
      heroVideoSection.classList.add("hidden");
      if (heroVideoSection.dataset.renderKey) {
        delete heroVideoSection.dataset.renderKey;
        heroVideoSection.innerHTML = "";
      }
    }
  }

  if (heroSection && !useVideoHero) {
    if (PROMOTIONS.heroEnabled === false) {
      heroSection.classList.add("hidden");
    } else {
      heroSection.classList.remove("hidden");
      const bgStart = PROMOTIONS.heroBgStart || "#fff0f3";
      const bgEnd = PROMOTIONS.heroBgEnd || "#fdf2f8";
      heroSection.style.background = `linear-gradient(135deg, ${bgStart}, ${bgEnd})`;

      if (heroBgImg) {
        const imgUrl = (PROMOTIONS.heroImageUrl || "").trim();
        if (imgUrl) {
          heroBgImg.src = imgUrl;
          heroBgImg.style.opacity = String(Math.min(0.6, Math.max(0.05, Number(PROMOTIONS.heroImageOpacity ?? 20) / 100)));
          heroBgImg.classList.remove("hidden");
          heroBgImg.onerror = () => heroBgImg.classList.add("hidden");
        } else {
          heroBgImg.classList.add("hidden");
        }
      }
    }
  }

  const textColor = PROMOTIONS.heroTextColor || "#111827";
  const accentColor = PROMOTIONS.heroAccentColor || "#ff3f6c";
  const isCentered = PROMOTIONS.heroAlignment === "center";

  if (heroLayoutWrap) {
    heroLayoutWrap.classList.toggle("lg:flex-col", isCentered);
    heroLayoutWrap.classList.toggle("text-center", isCentered);
    heroLayoutWrap.classList.toggle("items-center", isCentered);
    heroLayoutWrap.classList.toggle("lg:flex-row", !isCentered);
  }
  if (heroCopyWrap) {
    heroCopyWrap.classList.toggle("mx-auto", isCentered);
    heroCopyWrap.classList.toggle("text-center", isCentered);
  }

  if (heroBadge) {
    if (PROMOTIONS.heroBadge) {
      heroBadge.innerHTML = `<span>${PROMOTIONS.heroBadge}</span>`;
    }
    heroBadge.style.backgroundColor = "rgba(255,255,255,0.88)";
    heroBadge.style.color = accentColor;
  }
  if (heroHeading) {
    if (PROMOTIONS.heroTitle) heroHeading.textContent = PROMOTIONS.heroTitle;
    heroHeading.style.color = textColor;
  }
  if (heroSubtitle) {
    if (PROMOTIONS.heroSubtitle) heroSubtitle.textContent = PROMOTIONS.heroSubtitle;
    heroSubtitle.style.color = textColor;
    heroSubtitle.style.opacity = "0.84";
    if (isCentered) heroSubtitle.classList.add("mx-auto");
    else heroSubtitle.classList.remove("mx-auto");
  }
  if (heroCtaWrap) {
    if (PROMOTIONS.heroCtaEnabled) {
      const ctaText = PROMOTIONS.heroCtaText || "Shop Collection →";
      const ctaTarget = PROMOTIONS.heroCtaTarget || "SCROLL_CATALOG";
      const escapedTarget = String(ctaTarget).replace(/'/g, "\\'");
      heroCtaWrap.classList.remove("hidden");
      heroCtaWrap.innerHTML = `
        <button
          type="button"
          onclick="triggerHeroBannerCta('${escapedTarget}')"
          class="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider shadow-md hover:brightness-110 transition-all cursor-pointer"
          style="background-color: ${accentColor};"
        >
          ${ctaText}
        </button>
      `;
    } else {
      heroCtaWrap.classList.add("hidden");
      heroCtaWrap.innerHTML = "";
    }
  }

  // 3. Trust Badges
  const t1Val = document.getElementById("trust-badge-1-val");
  const t1Lbl = document.getElementById("trust-badge-1-lbl");
  if (t1Val && PROMOTIONS.trustBadge1Title) t1Val.textContent = PROMOTIONS.trustBadge1Title;
  if (t1Lbl && PROMOTIONS.trustBadge1Subtitle) t1Lbl.textContent = PROMOTIONS.trustBadge1Subtitle;

  const t2Val = document.getElementById("trust-badge-2-val");
  const t2Lbl = document.getElementById("trust-badge-2-lbl");
  if (t2Val && PROMOTIONS.trustBadge2Title) t2Val.textContent = PROMOTIONS.trustBadge2Title;
  if (t2Lbl && PROMOTIONS.trustBadge2Subtitle) t2Lbl.textContent = PROMOTIONS.trustBadge2Subtitle;

  const t3Val = document.getElementById("trust-badge-3-val");
  const t3Lbl = document.getElementById("trust-badge-3-lbl");
  if (t3Val && PROMOTIONS.trustBadge3Title) t3Val.textContent = PROMOTIONS.trustBadge3Title;
  if (t3Lbl && PROMOTIONS.trustBadge3Subtitle) t3Lbl.textContent = PROMOTIONS.trustBadge3Subtitle;
}

function triggerHeroBannerCta(target) {
  if (target && target !== "SCROLL_CATALOG" && typeof setCategoryFilter === "function") {
    setCategoryFilter(target);
  }
  const grid = document.getElementById("product-grid");
  if (grid) {
    grid.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Export module globally
window.PromotionsModule = {
  getPromotionName,
  setPromotionName,
  renderPromotions,
  triggerHeroBannerCta
};
