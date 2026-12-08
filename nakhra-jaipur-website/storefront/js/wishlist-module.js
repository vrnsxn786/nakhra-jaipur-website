/**
 * MODULE 4: Wishlist Module (js/wishlist-module.js)
 * Handles adding/removing products from Wishlist, rendering the Wishlist drawer, and moving items to Bag.
 */
// WISHLIST FUNCTIONS (Database-backed per user via NakhraAPI)
    function getWishlistCacheKey() {
      const user = window.NakhraAPI && typeof NakhraAPI.getUser === 'function' ? NakhraAPI.getUser() : null;
      return user && user.id ? `NAKHRA_WISHLIST_USER_${user.id}` : 'NAKHRA_WISHLIST_GUEST';
    }

    function saveWishlistCache() {
      try {
        localStorage.setItem(getWishlistCacheKey(), JSON.stringify(state.wishlist));
      } catch (e) {}
    }

    function pruneWishlistToCatalog() {
      const validIds = new Set(PRODUCTS.map(p => String(p.id)));
      state.wishlist = state.wishlist.filter(id => validIds.has(String(id)));
      saveWishlistCache();
      return state.wishlist;
    }

    function isWishlistUserLoggedIn() {
      return Boolean(window.NakhraAPI && typeof NakhraAPI.isLoggedIn === 'function' && NakhraAPI.isLoggedIn());
    }

    async function loadWishlistFromApi() {
      if (!isWishlistUserLoggedIn()) {
        state.wishlist = [];
        updateHeaderBadges();
        renderWishlistDrawer();
        return state.wishlist;
      }

      // Seed from user-scoped local cache while waiting or if offline
      try {
        const cached = JSON.parse(localStorage.getItem(getWishlistCacheKey()) || '[]');
        if (Array.isArray(cached)) {
          state.wishlist = cached.map(String);
        }
      } catch (e) {}

      if (window.NakhraAPI && typeof NakhraAPI.getWishlist === 'function') {
        try {
          const res = await NakhraAPI.getWishlist();
          if (res && Array.isArray(res.items)) {
            state.wishlist = res.items.map(String);
          }
        } catch (err) {
          console.warn('Wishlist API load failed; using cached wishlist:', err.message);
        }
      }

      pruneWishlistToCatalog();
      updateHeaderBadges();
      renderWishlistDrawer();
      return state.wishlist;
    }

    function toggleWishlist(productId) {
      if (!isWishlistUserLoggedIn()) {
        showToast("Please login to see and save your wishlist", "LOGIN REQUIRED");
        openWishlistDrawer();
        return;
      }

      const idx = state.wishlist.indexOf(productId);
      const product = PRODUCTS.find(p => p.id === productId);
      const adding = idx === -1;

      if (adding) {
        if (!product) {
          showToast("This product is no longer available", "WISHLIST");
          return;
        }
        state.wishlist.push(productId);
        showToast(`${product.shortTitle} saved to your Wishlist ❤️`, "WISHLIST");
      } else {
        state.wishlist.splice(idx, 1);
        showToast(`${product ? product.shortTitle : 'Item'} removed from Wishlist`, "WISHLIST");
      }

      saveWishlistCache();
      updateHeaderBadges();
      renderCatalog();
      if (state.activeModalProductId === productId) {
        renderProductDetailModal();
      }
      renderWishlistDrawer();

      if (window.NakhraAPI) {
        const req = adding
          ? NakhraAPI.addToWishlist(productId)
          : NakhraAPI.removeFromWishlist(productId);
        req
          .then((res) => {
            if (res && Array.isArray(res.items)) {
              state.wishlist = res.items.map(String);
              pruneWishlistToCatalog();
              updateHeaderBadges();
              renderCatalog();
              renderWishlistDrawer();
            }
          })
          .catch((err) => {
            console.warn('Wishlist database sync failed:', err.message);
          });
      }
    }

    function openWishlistDrawer() {
      pruneWishlistToCatalog();
      renderWishlistDrawer();
      const drw = document.getElementById("wishlist-drawer");
      if (drw) drw.classList.remove("hidden");
    }

    function closeWishlistDrawer() {
      const drw = document.getElementById("wishlist-drawer");
      if (drw) drw.classList.add("hidden");
    }

    function renderWishlistDrawer() {
      const container = document.getElementById("wishlist-drawer-content");
      if (!container) return;
      if (!isWishlistUserLoggedIn()) {
        container.innerHTML = `
          <div class="bg-white rounded-2xl p-8 text-center border border-pink-100 my-6 shadow-xs">
            <div class="text-4xl mb-3">🔒</div>
            <div class="text-sm font-extrabold text-gray-900">Please login to see your wishlist</div>
            <p class="text-xs text-gray-500 mt-1.5">Sign in to your Nakhra Jaipur account to view and save your favorite Jaipur outfits.</p>
            <a
              href="login.html"
              class="inline-flex items-center justify-center mt-4 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ff3f6c] to-[#ff7a00] text-white text-xs font-extrabold uppercase tracking-wider shadow-sm hover:brightness-105 transition-all"
            >
              Sign In to Continue →
            </a>
          </div>
        `;
        return;
      }

      pruneWishlistToCatalog();
      if (state.wishlist.length === 0) {
        container.innerHTML = `
          <div class="bg-white rounded-xl p-8 text-center border border-gray-200 my-6">
            <div class="text-3xl mb-2">🤍</div>
            <div class="text-sm font-bold text-gray-800">Your Wishlist is Empty</div>
            <p class="text-xs text-gray-500 mt-1">Tap the heart icon on any Jaipur outfit to save it for later.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = state.wishlist.map(id => {
        const p = PRODUCTS.find(x => x.id === id);
        if (!p) return "";
        const sz = state.cardSelectedSizes[p.id] || (p.sizes && p.sizes[0]) || "Free Size";
        return `
          <div class="bg-white rounded-xl p-3 border border-gray-200 flex gap-3 items-center shadow-xs">
            <img src="${p.image}" alt="${p.shortTitle}" class="w-16 h-20 object-cover rounded-lg cursor-pointer shrink-0" onclick="closeWishlistDrawer(); openProductModal('${p.id}')" />
            <div class="flex-1 min-w-0">
              <div class="text-xs font-bold text-gray-900 truncate">${p.brand}</div>
              <div class="text-xs text-gray-600 truncate">${p.shortTitle}</div>
              <div class="mt-1 flex items-baseline gap-1.5">
                <span class="text-sm font-extrabold text-gray-900">₹${p.price.toLocaleString('en-IN')}</span>
                <span class="text-[11px] text-gray-400 line-through">₹${p.mrp.toLocaleString('en-IN')}</span>
                <span class="text-[11px] font-bold text-[#ff905a]">(${p.discountPct}% OFF)</span>
              </div>
              <div class="mt-2 flex items-center gap-2">
                <button type="button" onclick="moveWishlistToBag('${p.id}')" class="px-3 py-1 rounded bg-[#ff3f6c] text-white text-[11px] font-bold uppercase">Move to Bag (${sz})</button>
                <button type="button" onclick="toggleWishlist('${p.id}')" class="px-2 py-1 rounded border border-gray-200 text-gray-500 hover:text-red-600 text-[11px]">Remove</button>
              </div>
            </div>
          </div>
        `;
      }).join("");
    }

    function moveWishlistToBag(productId) {
      const p = PRODUCTS.find(x => x.id === productId);
      if (!p) return;
      const sz = state.cardSelectedSizes[p.id] || (p.sizes && p.sizes[0]) || "Free Size";
      const colorName = (p.colors && p.colors[0] && p.colors[0].name) ? p.colors[0].name : "Default";
      addToCart(productId, sz, colorName, false);
      const idx = state.wishlist.indexOf(productId);
      if (idx !== -1) state.wishlist.splice(idx, 1);
      saveWishlistCache();
      updateHeaderBadges();
      renderWishlistDrawer();
      renderCatalog();
      if (window.NakhraAPI && typeof NakhraAPI.removeFromWishlist === 'function') {
        NakhraAPI.removeFromWishlist(productId).catch((err) => {
          console.warn('Wishlist database remove failed:', err.message);
        });
      }
    }

window.WishlistModule = { toggleWishlist, openWishlistDrawer, closeWishlistDrawer, renderWishlistDrawer, moveWishlistToBag, loadWishlistFromApi, pruneWishlistToCatalog };
