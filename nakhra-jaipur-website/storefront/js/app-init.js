/**
 * MODULE 7: Craft Guide, Module Inspector & App Bootstrapper (js/app-init.js)
 * Wires up the Jaipur craft guide modal, the modular architecture viewer modal, and boots the app.
 */
// CRAFT GUIDE MODAL FUNCTIONS
    function openCraftGuideModal() {
      const m = document.getElementById("craft-guide-modal");
      if (m) m.classList.remove("hidden");
    }

    function closeCraftGuideModal() {
      const m = document.getElementById("craft-guide-modal");
      if (m) m.classList.add("hidden");
    }

    function filterFromCraftModal(craft) {
      closeCraftGuideModal();
      setCraftFilter(craft);
    }

    // Promotions rendering delegated to dedicated PromotionsModule
    function renderPromotions() {
      if (window.PromotionsModule && typeof window.PromotionsModule.renderPromotions === "function") {
        window.PromotionsModule.renderPromotions();
      }
    }

    // Real-Time Cross-Tab Synchronization with Admin Panel
    window.addEventListener("storage", (e) => {
      if (typeof STORAGE_KEYS !== "undefined" && Object.values(STORAGE_KEYS).includes(e.key)) {
        if (typeof reloadCatalogDataFromStorage === "function") {
          reloadCatalogDataFromStorage();
        }

        if (window.WishlistModule && typeof window.WishlistModule.pruneWishlistToCatalog === "function") {
          window.WishlistModule.pruneWishlistToCatalog();
        }
        const validIds = new Set(PRODUCTS.map(p => String(p.id)));
        state.cart = state.cart.filter(item => validIds.has(String(item.productId)));

        renderPromotions();
        renderCatalog();
        updateHeaderBadges();
        if (window.WishlistModule && typeof window.WishlistModule.renderWishlistDrawer === "function") {
          window.WishlistModule.renderWishlistDrawer();
        }

        if (state.activeModalProductId) {
          renderProductDetailModal();
        }

        showToast("Storefront updated live with latest Admin changes! ✨", "LIVE SYNC");
      }
    });

    function renderHeaderAuthState() {
      const container = document.getElementById("header-auth-controls");
      if (!container || !window.NakhraAPI) return;
      const user = NakhraAPI.getUser();
      const token = NakhraAPI.getUserToken();

      if (user && token) {
        const firstName = String(user.full_name || "Account").trim().split(/\s+/)[0];
        container.innerHTML = `
          <a href="account.html" class="flex flex-col items-center text-gray-700 hover:text-[#ff3f6c] transition-colors px-1.5 py-1" title="Hi, ${firstName} — My Account">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>
            <span class="text-[10px] font-bold mt-0.5 hidden sm:block">My Account</span>
          </a>
        `;
      } else {
        container.innerHTML = `
          <a href="login.html" class="flex flex-col items-center text-gray-700 hover:text-[#ff3f6c] transition-colors px-1.5 py-1" title="Sign In">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>
            <span class="text-[10px] font-bold mt-0.5 hidden sm:block">Sign In</span>
          </a>
        `;
      }
    }

    async function handleStoreUserLogout() {
      if (window.NakhraAPI) {
        await NakhraAPI.userLogout();
      }
      state.cart = [];
      state.appliedCoupon = null;
      state.artisanFundDonation = false;
      state.giftWrap = false;
      state.wishlist = [];
      state.orders = [];
      renderHeaderAuthState();
      if (window.WishlistModule && typeof window.WishlistModule.loadWishlistFromApi === "function") {
        await window.WishlistModule.loadWishlistFromApi();
      }
      if (window.CartCheckoutModule && typeof window.CartCheckoutModule.loadOrdersFromApi === "function") {
        await window.CartCheckoutModule.loadOrdersFromApi();
      }
      if (typeof renderCartDrawer === "function") {
        renderCartDrawer();
      }
      if (typeof renderOrdersModal === "function") {
        renderOrdersModal();
      }
      updateHeaderBadges();
      renderCatalog();
      showToast("Signed out — Bag, Wishlist and Orders cleared.", "ACCOUNT");
    }

    // Initial Boot
    window.addEventListener("DOMContentLoaded", async () => {
      if (window.NakhraAPI && NakhraAPI.getUserToken()) {
        try {
          const authRes = await NakhraAPI.verifyUserSession();
          if (authRes && authRes.user) {
            NakhraAPI.setUserSession(NakhraAPI.getUserToken(), authRes.user);
          }
        } catch (e) {}
      }
      renderHeaderAuthState();

      if (window.CatalogDataModule && typeof window.CatalogDataModule.loadProductsFromAdminApi === "function") {
        await window.CatalogDataModule.loadProductsFromAdminApi();
      }
      const validIds = new Set(PRODUCTS.map(p => String(p.id)));
      state.cart = state.cart.filter(item => validIds.has(String(item.productId)));
      if (typeof saveCartStateToStorage === "function") saveCartStateToStorage();

      if (window.WishlistModule && typeof window.WishlistModule.loadWishlistFromApi === "function") {
        await window.WishlistModule.loadWishlistFromApi();
      }
      if (window.CartCheckoutModule && typeof window.CartCheckoutModule.loadOrdersFromApi === "function") {
        await window.CartCheckoutModule.loadOrdersFromApi();
      }
      if (window.CatalogDataModule && typeof window.CatalogDataModule.loadPromotionsFromAdminApi === "function") {
        await window.CatalogDataModule.loadPromotionsFromAdminApi();
      }
      if (window.CatalogDataModule && typeof window.CatalogDataModule.loadStoreSettingsFromAdminApi === "function") {
        await window.CatalogDataModule.loadStoreSettingsFromAdminApi();
      }
      if (window.CatalogModule && typeof window.CatalogModule.applyDepartmentVisibility === "function") {
        window.CatalogModule.applyDepartmentVisibility();
      }
      renderPromotions();
      updateHeaderBadges();
      renderCatalog();
      if (typeof renderCartDrawer === "function") {
        renderCartDrawer();
      }
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("openOrders") === "1") {
        window.location.href = "account.html?section=orders";
      }
    });

function openModulesArchitectureModal() {
  const m = document.getElementById("modules-arch-modal");
  if (m) m.classList.remove("hidden");
}

function closeModulesArchitectureModal() {
  const m = document.getElementById("modules-arch-modal");
  if (m) m.classList.add("hidden");
}

window.AppInitModule = { openCraftGuideModal, closeCraftGuideModal, filterFromCraftModal, openModulesArchitectureModal, closeModulesArchitectureModal };
