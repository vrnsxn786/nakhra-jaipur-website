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
      wishlist: ["jp-102"], // Pre-seeded with 1 item so wishlist is immediately testable
      cart: [
        { productId: "jp-101", size: "M", color: "Blush Rose Pink", qty: 1 }
      ],
      appliedCoupon: "JAIPUR20",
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

    // Initialize default selected size for each product card
    PRODUCTS.forEach(p => {
      state.cardSelectedSizes[p.id] = p.sizes.includes("M") ? "M" : p.sizes[0];
    });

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

      const wishBadge = document.getElementById("wishlist-count-badge");
      if (wishBadge) {
        wishBadge.textContent = String(state.wishlist.length);
        if (state.wishlist.length > 0) {
          wishBadge.classList.remove("hidden");
          wishBadge.classList.add("flex");
        } else {
          wishBadge.classList.add("hidden");
          wishBadge.classList.remove("flex");
        }
      }

      const ordersBadge = document.getElementById("orders-count-badge");
      if (ordersBadge) {
        ordersBadge.textContent = String(state.orders.length);
        if (state.orders.length > 0) {
          ordersBadge.classList.remove("hidden");
          ordersBadge.classList.add("flex");
        } else {
          ordersBadge.classList.add("hidden");
          ordersBadge.classList.remove("flex");
        }
      }
    }

window.StateStoreModule = { state, showToast, getEffectivePrice, getFilteredProducts, updateHeaderBadges };
