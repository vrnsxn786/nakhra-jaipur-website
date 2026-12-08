/**
 * MODULE 3: Product Catalog & Filter Bar Module (js/catalog-module.js)
 * Handles rendering the product grid, size selection on cards, and sidebar/category/craft filters.
 */
function applyDepartmentVisibility() {
      const visibility = window.CatalogDataModule?.STORE_SETTINGS?.departmentVisibility || { women: true, men: true, home: true };
      document.querySelectorAll('[data-department]').forEach((element) => {
        const key = element.getAttribute('data-department');
        element.classList.toggle('hidden', visibility[key] === false);
      });
    }

    function renderCatalog() {
      applyDepartmentVisibility();
      renderGeneralSpotlight();
      const grid = document.getElementById("product-grid");
      const emptyState = document.getElementById("empty-catalog-state");
      const countLabel = document.getElementById("product-count-label");
      const heading = document.getElementById("catalog-heading");
      const breadcrumb = document.getElementById("active-breadcrumb");

      const filtered = getFilteredProducts();
      if (countLabel) countLabel.textContent = `— ${filtered.length} ${filtered.length === 1 ? "item" : "items"}`;
      if (heading) {
        const visibility = window.CatalogDataModule?.STORE_SETTINGS?.departmentVisibility || { women: true, men: true, home: true };
        const visibleDepartments = [];
        if (visibility.women !== false) visibleDepartments.push("Sarees & Lehengas");
        if (visibility.men !== false) visibleDepartments.push("Men's Royal Ethnic");
        if (visibility.home !== false) visibleDepartments.push("Bedsheets & Home Decor");
        const defaultHeading = visibleDepartments.length === 1 ? visibleDepartments[0] : "Jaipur Ethnic Wear Collection";
        heading.textContent = state.category === "ALL"
          ? (state.craft === "ALL" ? defaultHeading : `${state.craft} Collection`)
          : state.category;
      }
      if (breadcrumb) {
        breadcrumb.textContent = state.category === "ALL" ? "All Jaipur Apparel" : state.category;
      }

      if (!grid || !emptyState) return;

      if (filtered.length === 0) {
        grid.innerHTML = "";
        emptyState.classList.remove("hidden");
        return;
      }
      emptyState.classList.add("hidden");

      grid.innerHTML = filtered.map(p => {
        const isWishlisted = state.wishlist.includes(p.id);
        const sizes = Array.isArray(p.sizes) ? p.sizes : [];
        const sizeStock = window.CatalogDataModule && typeof CatalogDataModule.getProductSizeStockMap === "function"
          ? CatalogDataModule.getProductSizeStockMap(p)
          : {};
        const stockQty = sizes.length === 0 ? 0 : (window.CatalogDataModule && typeof CatalogDataModule.getProductTotalStock === "function"
          ? CatalogDataModule.getProductTotalStock(p)
          : ((p.stock !== undefined && p.stock !== null) ? Math.max(0, Number(p.stock)) : 10));
        const isOutOfStock = sizes.length === 0 || stockQty <= 0;

        const savedSz = state.cardSelectedSizes[p.id];
        const firstAvailableSize = sizes.find(sz => Math.max(0, Number(sizeStock[sz] ?? 0)) > 0) || "";
        const selectedSize = (savedSz && sizes.includes(savedSz) && Math.max(0, Number(sizeStock[savedSz] ?? 0)) > 0)
          ? savedSz
          : (firstAvailableSize || sizes[0] || "");
        const inBag = Boolean(selectedSize) && state.cart.some(item => item.productId === p.id && item.size === selectedSize);

        return `
          <article class="bg-white rounded-2xl border ${isOutOfStock ? 'border-rose-200/80' : 'border-gray-200/90'} overflow-hidden flex flex-col transition-all duration-200 card-hover group">
            <!-- Product Image Container (Click opens full Myntra/Meesho Detail View) -->
            <div class="relative aspect-[3/4] bg-stone-100 overflow-hidden cursor-pointer" onclick="openProductModal('${p.id}')">
              <img
                src="${p.image}"
                alt="${p.shortTitle}"
                class="w-full h-full object-cover object-top img-zoom-Lens transition-opacity ${isOutOfStock ? 'opacity-35 grayscale-[40%]' : ''}"
              />

              ${isOutOfStock ? `
                <!-- Low-Opacity Out of Stock Overlay Screen -->
                <div class="absolute inset-0 z-10 bg-white/40 backdrop-blur-[1px] flex items-center justify-center p-2 pointer-events-none">
                  <div class="px-3 sm:px-4 py-1.5 rounded-lg bg-gray-900/90 text-white text-[10px] sm:text-xs font-extrabold uppercase tracking-widest shadow-lg border border-white/25 text-center">
                    OUT OF STOCK
                  </div>
                </div>
              ` : ''}

              <!-- Top-Left Craft Badge -->
              <span class="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 z-20 ${isOutOfStock ? 'bg-rose-700/90' : 'bg-gray-900/85'} backdrop-blur-xs text-white text-[9px] sm:text-[10px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full tracking-wide max-w-[70%] truncate">
                ${isOutOfStock ? 'Sold Out' : p.badge}
              </span>

              <!-- Top-Right Wishlist Button -->
              <button
                type="button"
                onclick="event.stopPropagation(); toggleWishlist('${p.id}')"
                class="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white shadow flex items-center justify-center transition-transform active:scale-90"
                title="Add to Wishlist"
              >
                <span class="text-xs sm:text-sm ${isWishlisted ? 'text-[#ff3f6c]' : 'text-gray-400'}">${isWishlisted ? '❤️' : '🤍'}</span>
              </button>

              <!-- Myntra Style Bottom-Left Rating Pill -->
              <div class="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 bg-white/95 backdrop-blur-xs px-1.5 sm:px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-gray-800">
                <span>${p.rating}</span>
                <span class="text-emerald-600">★</span>
                <span class="text-gray-300">|</span>
                <span class="text-gray-500 font-medium">${p.ratingCount >= 1000 ? (p.ratingCount / 1000).toFixed(1) + 'k' : p.ratingCount}</span>
              </div>

              <!-- Bottom-Right Quick View Pill -->
              <div class="hidden sm:block absolute bottom-2.5 right-2.5 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                Click for Details →
              </div>
            </div>

            <!-- Product Info & Price Underneath -->
            <div class="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between">
              <div>
                <!-- Brand & Craft Tag -->
                <div class="flex items-center justify-between gap-1">
                  <h3 class="text-[11px] sm:text-xs font-extrabold uppercase tracking-wide text-gray-900 truncate cursor-pointer hover:text-[#ff3f6c]" onclick="openProductModal('${p.id}')">
                    ${p.brand}
                  </h3>
                  <span class="hidden sm:inline-block text-[10px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded shrink-0">${p.craft.split(' ')[0]}</span>
                </div>

                <!-- Product Subtitle -->
                <p class="text-[11px] sm:text-xs text-gray-500 truncate mt-0.5 cursor-pointer hover:text-gray-800" onclick="openProductModal('${p.id}')">
                  ${p.title}
                </p>

                <!-- MYNTRA + MEESHO PRICE BLOCK UNDERNEATH -->
                <div class="mt-1.5 sm:mt-2 flex items-baseline gap-1 sm:gap-1.5 flex-wrap">
                  <span class="text-xs sm:text-base font-extrabold text-gray-900">₹${p.price.toLocaleString('en-IN')}</span>
                  <span class="text-[10px] sm:text-xs text-gray-400 line-through">₹${p.mrp.toLocaleString('en-IN')}</span>
                  <span class="text-[10px] sm:text-xs font-bold text-[#ff905a]">(${p.discountPct}% OFF)</span>
                </div>

                <!-- Quality & Stock Status Banner -->
                <div class="mt-1 sm:mt-1.5 flex items-center justify-between gap-1">
                  ${isOutOfStock
                    ? `<div class="text-[10px] sm:text-[11px] text-rose-600 font-extrabold truncate">✕ Out of Stock</div>`
                    : stockQty <= 3
                      ? `<div class="text-[10px] sm:text-[11px] text-amber-700 font-bold truncate">⚡ Only ${stockQty} left</div>`
                      : `<div class="text-[10px] sm:text-[11px] text-emerald-700 font-semibold truncate">✓ 100% Original Craft</div>`
                  }
                  <span class="hidden sm:inline-block text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded shrink-0">Free Delivery</span>
                </div>
              </div>

              <!-- View Details & Add to Bag Actions (Size selection on Product Details view) -->
              <div class="mt-2.5 sm:mt-3 pt-2 sm:pt-2.5 border-t border-gray-100">
                <div class="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
                  <button
                    type="button"
                    onclick="openProductModal('${p.id}')"
                    class="hidden sm:flex sm:col-span-2 py-2 px-2 rounded-lg border border-gray-300 hover:border-gray-800 text-gray-800 font-bold text-[11px] transition-colors items-center justify-center gap-1"
                  >
                    <span>Details</span>
                  </button>
                  <button
                    type="button"
                    ${isOutOfStock ? 'disabled' : `onclick="addToCart('${p.id}', '${String(selectedSize).replace(/'/g, "\\'")}', '${String(p.colors?.[0]?.name || '').replace(/'/g, "\\'")}', false)"`}
                    class="sm:col-span-3 w-full py-2 px-2 sm:px-2.5 rounded-lg font-extrabold text-[10px] sm:text-[11px] uppercase tracking-wide transition-all flex items-center justify-center gap-1 ${
                      isOutOfStock
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : inBag
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-[#ff3f6c] hover:bg-[#e6355f] text-white shadow-xs'
                    }"
                  >
                    <span>${isOutOfStock ? 'Out of Stock' : `🛍️ ${inBag ? 'Add +1 Bag' : 'Add to Bag'}`}</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      }).join("");
    }

    function renderGeneralSpotlight() {
      const section = document.getElementById("general-spotlight-section");
      const content = document.getElementById("general-spotlight-content");
      if (!section || !content) return;

      const featured = PRODUCTS.filter(product => product.isFeatured).slice(0, 1);
      if (featured.length === 0) {
        section.classList.add("hidden");
        content.innerHTML = "";
        return;
      }

      section.classList.remove("hidden");
      content.innerHTML = `
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          <div>
            <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#ff3f6c] text-white tracking-wider">General Spotlight</span>
            <h3 class="font-serif-royal font-bold text-base sm:text-lg text-gray-900 mt-1">Featured from Jaipur</h3>
            <p class="text-xs text-gray-600 mt-0.5">Products selected from the admin panel for this spotlight.</p>
          </div>
          <button type="button" onclick="setCategoryFilter('ALL')" class="px-4 py-2 rounded-xl bg-gray-900 hover:bg-[#ff3f6c] text-white text-xs font-bold transition-all shadow-sm">View Collection →</button>
        </div>
        <div class="grid grid-cols-1 max-w-sm gap-3">
          ${featured.map(product => {
            const id = String(product.id).replace(/'/g, "\\'");
            const price = Number(product.price || 0).toLocaleString('en-IN');
            const mrp = Number(product.mrp || 0).toLocaleString('en-IN');
            const discount = Number(product.discountPct || product.discount_pct || (Number(product.mrp || 0) > Number(product.price || 0) ? Math.round((1 - Number(product.price || 0) / Number(product.mrp || 1)) * 100) : 0));
            const fullTitle = product.title || product.shortTitle || 'Featured product';
            const subtitle = product.subtitle || product.shortTitle || product.short_title || '';
            const spotStockQty = (product.stock !== undefined && product.stock !== null) ? Math.max(0, Number(product.stock)) : 10;
            const spotOOS = spotStockQty <= 0;
            return `
              <article class="flex bg-white rounded-xl border border-pink-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow" onclick="openProductModal('${id}')">
                <div class="relative w-28 h-32 bg-stone-100 overflow-hidden shrink-0">
                  <img src="${product.image || ''}" alt="${product.shortTitle || product.title || 'Featured product'}" class="w-full h-full object-cover hover:scale-105 transition-transform duration-300 ${spotOOS ? 'opacity-35 grayscale-[40%]' : ''}" />
                  ${spotOOS ? '<div class="absolute inset-0 bg-white/40 flex items-center justify-center p-1"><span class="px-1.5 py-0.5 rounded bg-gray-900/90 text-white text-[9px] font-extrabold uppercase tracking-wider text-center">OUT OF STOCK</span></div>' : ''}
                </div>
                <div class="p-3 min-w-0 flex-1">
                  ${product.brand ? `<div class="text-[11px] font-bold text-[#ff3f6c]">${product.brand}</div>` : ''}
                  <div class="text-sm font-bold text-gray-800 line-clamp-2">${fullTitle}</div>
                  ${subtitle && subtitle !== fullTitle ? `<div class="text-[11px] text-gray-500 line-clamp-1 mt-0.5">${subtitle}</div>` : ''}
                  <div class="flex items-center gap-2 mt-1 flex-wrap">
                    <span class="text-sm font-extrabold text-[#ff3f6c]">₹${price}</span>
                    <span class="text-xs text-gray-400 line-through">₹${mrp}</span>
                    ${discount ? `<span class="text-xs font-bold text-emerald-700">(${discount}% OFF)</span>` : ''}
                  </div>
                  <div class="flex items-center gap-3 mt-2 text-[11px] font-semibold text-gray-700 flex-wrap">
                    <span class="text-emerald-700">✓ 100% Original Craft</span>
                    <span class="text-blue-700">Free Delivery</span>
                  </div>
                </div>
              </article>`;
          }).join("")}
        </div>`;
    }

    function selectCardSize(productId, size) {
      state.cardSelectedSizes[productId] = size;
      renderCatalog();
    }

    function setCategoryFilter(category) {
      state.category = category;
      // Update horizontal department bar active pill state
      const map = {
        "ALL": "nav-cat-ALL",
        "Sanganeri Bedsheets": "nav-cat-Bedsheets",
        "Women Kurtas & Suits": "nav-cat-Women",
        "Sarees & Lehengas": "nav-cat-Sarees",
        "Men Ethnic": "nav-cat-Men",
        "Jackets & Co-ords": "nav-cat-Jackets"
      };
      const activeClasses = ["border-[#ff3f6c]", "bg-[#ff3f6c]", "text-white", "shadow-2xs"];
      const inactiveClasses = ["border-gray-200", "bg-gray-50", "text-gray-700", "hover:bg-rose-50", "hover:text-[#ff3f6c]", "hover:border-rose-200"];
      Object.values(map).forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.classList.remove(...activeClasses);
          el.classList.add(...inactiveClasses);
        }
      });
      const activeId = map[category];
      if (activeId && document.getElementById(activeId)) {
        const el = document.getElementById(activeId);
        el.classList.remove(...inactiveClasses);
        el.classList.add(...activeClasses);
      }
      renderCatalog();
    }

    function setCraftFilter(craft) {
      state.craft = craft;
      const pillMap = {
        "ALL": "craft-pill-ALL",
        "Sanganeri Block Print": "craft-pill-Sanganeri",
        "Bandhani & Gota Patti": "craft-pill-Bandhani",
        "Bagru Indigo Dabu": "craft-pill-Bagru",
        "Leheriya Festive": "craft-pill-Leheriya",
        "Zardozi & Mirror Work": "craft-pill-Zardozi"
      };
      Object.entries(pillMap).forEach(([key, id]) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (key === craft) {
          el.className = "craft-pill shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-900 text-white transition-all";
        } else {
          el.className = "craft-pill shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-gray-700 border border-gray-200 hover:border-[#ff3f6c] transition-all";
        }
      });
      renderCatalog();
    }

    function setGenderFilter(gender) {
      state.gender = gender;
      renderCatalog();
    }

    function handleMaxPriceChange(val) {
      state.maxPrice = Number(val);
      const readout = document.getElementById("price-filter-readout");
      if (readout) readout.textContent = `Up to ₹${Number(val).toLocaleString('en-IN')}`;
      renderCatalog();
    }

    function setDiscountFilter(minDisc) {
      state.minDiscount = Number(minDisc);
      renderCatalog();
    }

    function setRatingFilter(minRat) {
      state.minRating = Number(minRat);
      renderCatalog();
    }

    function handleSearchInput(val) {
      state.searchQuery = val;
      const clearBtn = document.getElementById("clear-search-btn");
      if (clearBtn) {
        if (val.trim().length > 0) clearBtn.classList.remove("hidden");
        else clearBtn.classList.add("hidden");
      }
      renderCatalog();
    }

    function clearSearchInput() {
      const inp = document.getElementById("search-input");
      if (inp) inp.value = "";
      handleSearchInput("");
    }

    function handleSortChange(sortVal) {
      state.sortBy = sortVal;
      renderCatalog();
    }

    function toggleUpiOfferMode(checked) {
      state.upiOfferActive = Boolean(checked);
      if (typeof saveCartStateToStorage === "function") saveCartStateToStorage();
      renderCatalog();
      if (state.activeModalProductId) {
        renderProductDetailModal();
      }
    }

    function resetAllFilters() {
      state.category = "ALL";
      state.craft = "ALL";
      state.gender = "ALL";
      state.maxPrice = 100000;
      state.minDiscount = 0;
      state.minRating = 0;
      state.searchQuery = "";
      state.sortBy = "recommended";

      const searchInp = document.getElementById("search-input");
      if (searchInp) searchInp.value = "";
      const clearBtn = document.getElementById("clear-search-btn");
      if (clearBtn) clearBtn.classList.add("hidden");
      const slider = document.getElementById("price-range-slider");
      if (slider) slider.value = "5000";
      const readout = document.getElementById("price-filter-readout");
      if (readout) readout.textContent = "Up to ₹5,000";
      const sortSel = document.getElementById("sort-select");
      if (sortSel) sortSel.value = "recommended";

      document.querySelectorAll('input[name="dept-filter"][value="ALL"]').forEach(r => r.checked = true);
      document.querySelectorAll('input[name="disc-filter"][value="0"]').forEach(r => r.checked = true);
      document.querySelectorAll('input[name="rating-filter"][value="0"]').forEach(r => r.checked = true);

      setCategoryFilter("ALL");
      setCraftFilter("ALL");
      showToast("All filters reset — showing all 8 Jaipur ethnic outfits");
    }

    function toggleMobileFilters(forceOpen) {
      const aside = document.getElementById("storefront-filters-aside");
      const btn = document.getElementById("mobile-filters-toggle-btn");
      if (!aside) return;
      const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : aside.classList.contains("hidden");
      aside.classList.toggle("hidden", !shouldOpen);
      if (btn) {
        btn.classList.toggle("border-[#ff3f6c]", shouldOpen);
        btn.classList.toggle("bg-rose-50", shouldOpen);
        btn.classList.toggle("text-[#ff3f6c]", shouldOpen);
      }
    }

    function resetToHome() {
      closeProductModal();
      closeCartDrawer();
      closeWishlistDrawer();
      toggleMobileFilters(false);
      resetAllFilters();
    }

window.CatalogModule = { renderCatalog, renderGeneralSpotlight, applyDepartmentVisibility, selectCardSize, setCategoryFilter, setCraftFilter, setGenderFilter, handleMaxPriceChange, setDiscountFilter, setRatingFilter, handleSearchInput, clearSearchInput, handleSortChange, toggleUpiOfferMode, toggleMobileFilters, resetAllFilters, resetToHome };
