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

  // 2. Hero Banner Promotional Copy
  const heroBadge = document.getElementById("hero-tagline-badge");
  if (heroBadge && PROMOTIONS.heroBadge) {
    heroBadge.innerHTML = `<span>${PROMOTIONS.heroBadge}</span>`;
  }
  const heroHeading = document.getElementById("hero-main-heading");
  if (heroHeading && PROMOTIONS.heroTitle) {
    heroHeading.textContent = PROMOTIONS.heroTitle;
  }
  const heroSubtitle = document.getElementById("hero-subtitle-desc");
  if (heroSubtitle && PROMOTIONS.heroSubtitle) {
    heroSubtitle.textContent = PROMOTIONS.heroSubtitle;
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

// Export module globally
window.PromotionsModule = {
  getPromotionName,
  setPromotionName,
  renderPromotions
};
