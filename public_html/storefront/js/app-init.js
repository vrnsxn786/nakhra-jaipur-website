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
        PRODUCTS.forEach(p => {
          if (!state.cardSelectedSizes[p.id]) {
            state.cardSelectedSizes[p.id] = (p.sizes && p.sizes.includes("M")) ? "M" : (p.sizes ? p.sizes[0] : "Free Size");
          }
        });

        renderPromotions();
        renderCatalog();
        updateHeaderBadges();

        if (state.activeModalProductId) {
          renderProductDetailModal();
        }

        showToast("Storefront updated live with latest Admin changes! ✨", "LIVE SYNC");
      }
    });

    // Initial Boot
    window.addEventListener("DOMContentLoaded", async () => {
      if (window.CatalogDataModule && typeof window.CatalogDataModule.loadProductsFromAdminApi === "function") {
        await window.CatalogDataModule.loadProductsFromAdminApi();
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
