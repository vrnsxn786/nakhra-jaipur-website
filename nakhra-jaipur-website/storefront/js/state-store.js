/**
 * MODULE 2: Centralized State Store & UI Notifications (js/state-store.js)
 * Manages active filters, wishlist state, shopping bag items, pincode state, and header badges.
 */
// Application State
    const state = {
      category: "ALL",
      craft: "ALL",
      gender: "ALL",
      maxPrice: 100000,
      minDiscount: 0,
      minRating: 0,
      searchQuery: "",
      sortBy: "recommended",
      upiOfferActive: false,
      cardSelectedSizes: {}, // { productId: size }
      wishlist: [], // Synced with MySQL wishlist_items table
      cart: [],
      appliedCoupon: null,
      artisanFundDonation: false,
      giftWrap: false,
      activeModalProductId: null,
      modalSelectedSize: null,
      modalSelectedColor: null,
      modalZoomMode: "full", // 'full' | 'fabric' | 'border'
      pincodeResult: {
        code: "122002",
        city: "Gurgaon / NCR",
        eta: "Delivery by Tomorrow, 9 PM",
        cod: true
      },
      orders: []
    };

    const CART_STATE_STORAGE_KEY = 'NAKHRA_CART_STATE';

    function saveCartStateToStorage() {
      try {
        localStorage.setItem(CART_STATE_STORAGE_KEY, JSON.stringify({
          cart: state.cart,
          appliedCoupon: state.appliedCoupon,
          artisanFundDonation: state.artisanFundDonation,
          giftWrap: state.giftWrap,
          upiOfferActive: state.upiOfferActive
        }));
      } catch (e) {}
    }

    function loadCartStateFromStorage() {
      try {
        const raw = localStorage.getItem(CART_STATE_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.cart)) {
          state.cart = parsed.cart;
        }
        if (parsed && typeof parsed.appliedCoupon === 'string') {
          state.appliedCoupon = parsed.appliedCoupon;
        }
        if (parsed && typeof parsed.artisanFundDonation === 'boolean') {
          state.artisanFundDonation = parsed.artisanFundDonation;
        }
        if (parsed && typeof parsed.giftWrap === 'boolean') {
          state.giftWrap = parsed.giftWrap;
        }
        if (parsed && typeof parsed.upiOfferActive === 'boolean') {
          state.upiOfferActive = parsed.upiOfferActive;
        }
      } catch (e) {}
    }

    loadCartStateFromStorage();

    // Product sizes are selected explicitly by the customer on the Product Details view

    function showToast(message, badgeText = "NAKHRA JAIPUR") {
      const container = document.getElementById("toast-container");
      if (!container) return;
      const toast = document.createElement("div");
      toast.className = "pointer-events-auto bg-gray-900 text-white px-4 py-3 rounded-xl shadow-xl border border-gray-700 flex items-center gap-3 text-xs max-w-sm transition-all";
      toast.innerHTML = `
        <span class="px-2 py-0.5 rounded bg-[#ff3f6c] text-white font-extrabold text-[10px] uppercase tracking-wider shrink-0">${badgeText}</span>
        <span class="font-medium leading-snug">${message}</span>
      `;
      container.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 250);
      }, 2800);
    }

    function getEffectivePrice(product) {
      return state.upiOfferActive ? product.upiPrice : product.price;
    }

    function getFilteredProducts() {
      const visibility = window.CatalogDataModule?.STORE_SETTINGS?.departmentVisibility || { women: true, men: true, home: true };
      let list = PRODUCTS.filter(p => {
        if (visibility.women === false && p.gender === "Women") return false;
        if (visibility.men === false && p.gender === "Men") return false;
        if (visibility.home === false && (p.gender === "Home" || p.category === "Sanganeri Bedsheets")) return false;
        if (state.category !== "ALL" && p.category !== state.category) return false;
        if (state.craft !== "ALL" && p.craft !== state.craft) return false;
        if (state.gender !== "ALL" && p.gender !== state.gender) return false;
        if (getEffectivePrice(p) > state.maxPrice) return false;
        if (p.discountPct < state.minDiscount) return false;
        if (p.rating < state.minRating) return false;
        if (state.searchQuery.trim() !== "") {
          const q = state.searchQuery.toLowerCase();
          const hay = `${p.title} ${p.brand} ${p.craft} ${p.category} ${Object.values(p.specs).join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (state.sortBy === "price_asc") {
        list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      } else if (state.sortBy === "price_desc") {
        list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      } else if (state.sortBy === "discount") {
        list.sort((a, b) => b.discountPct - a.discountPct);
      } else if (state.sortBy === "rating") {
        list.sort((a, b) => b.rating - a.rating);
      } else if (state.sortBy === "popularity") {
        list.sort((a, b) => b.ratingCount - a.ratingCount);
      }
      return list;
    }

    function updateHeaderBadges() {
      const cartCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
      const cartBadge = document.getElementById("cart-count-badge");
      if (cartBadge) {
        cartBadge.textContent = String(cartCount);
      }

      const isLoggedIn = Boolean(window.NakhraAPI && typeof NakhraAPI.isLoggedIn === "function" && NakhraAPI.isLoggedIn());
      const wishCount = isLoggedIn ? state.wishlist.length : 0;
      const wishBadge = document.getElementById("wishlist-count-badge");
      if (wishBadge) {
        wishBadge.textContent = String(wishCount);
        if (wishCount > 0) {
          wishBadge.classList.remove("hidden");
          wishBadge.classList.add("flex");
        } else {
          wishBadge.classList.add("hidden");
          wishBadge.classList.remove("flex");
        }
      }

      const ordersCount = isLoggedIn ? state.orders.length : 0;
      const ordersBadge = document.getElementById("orders-count-badge");
      if (ordersBadge) {
        ordersBadge.textContent = String(ordersCount);
        if (ordersCount > 0) {
          ordersBadge.classList.remove("hidden");
          ordersBadge.classList.add("flex");
        } else {
          ordersBadge.classList.add("hidden");
          ordersBadge.classList.remove("flex");
        }
      }
    }

window.StateStoreModule = { state, showToast, getEffectivePrice, getFilteredProducts, updateHeaderBadges, saveCartStateToStorage, loadCartStateFromStorage };
