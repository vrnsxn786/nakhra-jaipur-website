/**
 * MODULE 4: Wishlist Module (js/wishlist-module.js)
 * Handles adding/removing products from Wishlist, rendering the Wishlist drawer, and moving items to Bag.
 */
// WISHLIST FUNCTIONS
    function toggleWishlist(productId) {
      const idx = state.wishlist.indexOf(productId);
      const product = PRODUCTS.find(p => p.id === productId);
      if (idx === -1) {
        state.wishlist.push(productId);
        showToast(`${product ? product.shortTitle : 'Item'} saved to your Wishlist ❤️`, "WISHLIST");
      } else {
        state.wishlist.splice(idx, 1);
        showToast(`${product ? product.shortTitle : 'Item'} removed from Wishlist`, "WISHLIST");
      }
      updateHeaderBadges();
      renderCatalog();
      if (state.activeModalProductId === productId) {
        renderProductDetailModal();
      }
      renderWishlistDrawer();
    }

    function openWishlistDrawer() {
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
        const sz = state.cardSelectedSizes[p.id] || p.sizes[0];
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
      const sz = state.cardSelectedSizes[p.id] || p.sizes[0];
      addToCart(productId, sz, p.colors[0].name, false);
      const idx = state.wishlist.indexOf(productId);
      if (idx !== -1) state.wishlist.splice(idx, 1);
      updateHeaderBadges();
      renderWishlistDrawer();
      renderCatalog();
    }

window.WishlistModule = { toggleWishlist, openWishlistDrawer, closeWishlistDrawer, renderWishlistDrawer, moveWishlistToBag };
