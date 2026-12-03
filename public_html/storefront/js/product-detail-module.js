/**
 * MODULE 5: Product Detail Modal & Size Guide Module (js/product-detail-module.js)
 * Handles the Myntra/Meesho product detail view, zoom gallery, pincode checker, reviews, and size chart.
 */
// PRODUCT DETAIL MODAL FUNCTIONS (FULL MYNTRA + MEESHO DETAILS)
    function openProductModal(productId) {
      const product = PRODUCTS.find(p => p.id === productId);
      if (!product) return;
      state.activeModalProductId = productId;
      state.modalSelectedSize = state.cardSelectedSizes[productId] || product.sizes[0];
      state.modalSelectedColor = product.colors[0].name;
      state.modalZoomMode = "full";

      const modal = document.getElementById("product-detail-modal");
      const bread = document.getElementById("modal-breadcrumb");
      if (bread) {
        bread.innerHTML = `Home / ${product.category} / <span class="font-bold text-gray-900">${product.shortTitle}</span>`;
      }
      renderProductDetailModal();
      if (modal) modal.classList.remove("hidden");
    }

    function closeProductModal() {
      state.activeModalProductId = null;
      const modal = document.getElementById("product-detail-modal");
      if (modal) modal.classList.add("hidden");
    }

    function setModalZoomMode(mode) {
      state.modalZoomMode = mode;
      renderProductDetailModal();
    }

    function selectModalSize(size) {
      state.modalSelectedSize = size;
      if (state.activeModalProductId) {
        state.cardSelectedSizes[state.activeModalProductId] = size;
      }
      renderProductDetailModal();
      renderCatalog();
    }

    function selectModalColor(colorName) {
      state.modalSelectedColor = colorName;
      renderProductDetailModal();
    }

    function checkPincodeDelivery() {
      const inp = document.getElementById("modal-pincode-input");
      if (!inp) return;
      const code = inp.value.trim();
      if (!/^[0-9]{6}$/.test(code)) {
        showToast("Please enter a valid 6-digit Indian Pincode (e.g. 122002, 302001, 110001)", "PINCODE");
        return;
      }
      let city = "Your City";
      let eta = "Delivery in 3–4 Days";
      if (code.startsWith("302")) {
        city = "Jaipur (Local Hub)";
        eta = "Same-Day / Next-Day Express Delivery";
      } else if (code.startsWith("122") || code.startsWith("110") || code.startsWith("201")) {
        city = "Delhi NCR / Gurgaon";
        eta = "Express Delivery by Tomorrow, 9 PM";
      } else if (code.startsWith("400")) {
        city = "Mumbai Metro";
        eta = "Fast Air Delivery in 2 Days";
      } else if (code.startsWith("560")) {
        city = "Bengaluru";
        eta = "Fast Air Delivery in 2–3 Days";
      }
      state.pincodeResult = { code, city, eta, cod: true };
      renderProductDetailModal();
      showToast(`Pincode ${code} (${city}) verified — Free Delivery & COD available!`, "DELIVERY");
    }

    function markReviewHelpful(productId, reviewIdx) {
      const p = PRODUCTS.find(x => x.id === productId);
      if (!p || !p.reviews[reviewIdx]) return;
      p.reviews[reviewIdx].helpful += 1;
      renderProductDetailModal();
      showToast("Marked review as helpful! 👍", "REVIEW");
    }

    function submitCustomerReview(event) {
      event.preventDefault();
      const p = PRODUCTS.find(x => x.id === state.activeModalProductId);
      if (!p) return;
      const nameEl = document.getElementById("rev-user-name");
      const ratingEl = document.getElementById("rev-user-rating");
      const textEl = document.getElementById("rev-user-text");
      if (!nameEl || !ratingEl || !textEl) return;

      const userName = nameEl.value.trim() || "Verified Buyer";
      const rating = Number(ratingEl.value) || 5;
      const text = textEl.value.trim();
      if (!text) return;

      p.reviews.unshift({
        user: `${userName} (Verified Buyer)`,
        rating,
        size: state.modalSelectedSize || p.sizes[0],
        date: "Just now",
        text,
        helpful: 1
      });
      p.ratingCount += 1;
      renderProductDetailModal();
      renderCatalog();
      showToast("Thank you! Your review has been posted to this Jaipur product.", "REVIEW POSTED");
    }

    function shareCurrentProduct() {
      const p = PRODUCTS.find(x => x.id === state.activeModalProductId);
      if (!p) return;
      const shareText = `${p.brand} - ${p.title} | Price: ₹${p.price} (MRP ₹${p.mrp}, ${p.discountPct}% OFF) | Craft: ${p.craft} | Free COD & 7-Day Easy Returns on Nakhra Jaipur!`;
      try {
        const ta = document.createElement("textarea");
        ta.value = shareText;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      } catch (e) {}
      showToast("Product details & price copied for WhatsApp / Reselling!", "COPIED");
    }

    function renderProductDetailModal() {
      const body = document.getElementById("product-detail-body");
      const p = PRODUCTS.find(x => x.id === state.activeModalProductId);
      if (!body || !p) return;

      const isWishlisted = state.wishlist.includes(p.id);
      const selectedSize = state.modalSelectedSize || p.sizes[0];
      const selectedColor = state.modalSelectedColor || p.colors[0].name;
      const inBag = state.cart.some(item => item.productId === p.id && item.size === selectedSize);
      const similarProducts = PRODUCTS.filter(x => x.id !== p.id).slice(0, 4);

      let zoomStyle = "transform: scale(1); transform-origin: center center;";
      let zoomCaption = "Full Studio View — Authentic Jaipur Silhouette";
      if (state.modalZoomMode === "fabric") {
        zoomStyle = "transform: scale(1.65); transform-origin: 50% 38%;";
        zoomCaption = "Close-Up View — Hand-Block Print & Weave Texture";
      } else if (state.modalZoomMode === "border") {
        zoomStyle = "transform: scale(1.75); transform-origin: 55% 78%;";
        zoomCaption = "Craft Detail — Border Gota Patti / Hem Craftsmanship";
      }

      body.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- LEFT COLUMN: MULTI-VIEW IMAGE GALLERY (5 COLS) -->
          <div class="lg:col-span-5 flex flex-col gap-3">
            <div class="relative aspect-[3/4] rounded-2xl overflow-hidden bg-stone-100 border border-gray-200">
              <img
                src="${p.image}"
                alt="${p.title}"
                style="${zoomStyle}"
                class="w-full h-full object-cover object-top transition-transform duration-300"
              />
              <span class="absolute top-3 left-3 bg-gray-900/85 text-white text-xs font-bold px-3 py-1 rounded-full">
                ${p.badge}
              </span>
              <div class="absolute bottom-3 inset-x-3 bg-black/70 backdrop-blur-xs text-white text-[11px] font-medium px-3 py-1.5 rounded-lg flex items-center justify-between">
                <span>🔍 ${zoomCaption}</span>
              </div>
            </div>

            <!-- Interactive Angle / Detail Switcher Thumbnails -->
            <div class="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onclick="setModalZoomMode('full')"
                class="p-2 rounded-xl border text-left transition-all flex items-center gap-2 ${
                  state.modalZoomMode === 'full' ? 'border-[#ff3f6c] bg-pink-50/60 ring-1 ring-[#ff3f6c]' : 'border-gray-200 hover:border-gray-300'
                }"
              >
                <img src="${p.image}" alt="Full" class="w-10 h-12 object-cover rounded-md shrink-0" />
                <div class="min-w-0">
                  <div class="text-[11px] font-bold text-gray-900 truncate">Full Look</div>
                  <div class="text-[10px] text-gray-500">Catalog View</div>
                </div>
              </button>

              <button
                type="button"
                onclick="setModalZoomMode('fabric')"
                class="p-2 rounded-xl border text-left transition-all flex items-center gap-2 ${
                  state.modalZoomMode === 'fabric' ? 'border-[#ff3f6c] bg-pink-50/60 ring-1 ring-[#ff3f6c]' : 'border-gray-200 hover:border-gray-300'
                }"
              >
                <div class="w-10 h-12 rounded-md overflow-hidden shrink-0 bg-stone-100">
                  <img src="${p.image}" alt="Print Zoom" style="transform: scale(2.0); transform-origin: 50% 35%;" class="w-full h-full object-cover" />
                </div>
                <div class="min-w-0">
                  <div class="text-[11px] font-bold text-gray-900 truncate">Print Zoom</div>
                  <div class="text-[10px] text-gray-500">Neck &amp; Motif</div>
                </div>
              </button>

              <button
                type="button"
                onclick="setModalZoomMode('border')"
                class="p-2 rounded-xl border text-left transition-all flex items-center gap-2 ${
                  state.modalZoomMode === 'border' ? 'border-[#ff3f6c] bg-pink-50/60 ring-1 ring-[#ff3f6c]' : 'border-gray-200 hover:border-gray-300'
                }"
              >
                <div class="w-10 h-12 rounded-md overflow-hidden shrink-0 bg-stone-100">
                  <img src="${p.image}" alt="Border Zoom" style="transform: scale(2.1); transform-origin: 55% 80%;" class="w-full h-full object-cover" />
                </div>
                <div class="min-w-0">
                  <div class="text-[11px] font-bold text-gray-900 truncate">Border Work</div>
                  <div class="text-[10px] text-gray-500">Ghera &amp; Zari</div>
                </div>
              </button>
            </div>

            <!-- MEESHO STYLE SUPPLIER / ARTISAN TRUST CARD -->
            <div class="bg-stone-50 rounded-xl p-3.5 border border-stone-200">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                  <div class="w-9 h-9 rounded-lg bg-rose-100 text-[#c2185b] font-bold flex items-center justify-center text-sm">🏺</div>
                  <div>
                    <div class="text-xs font-extrabold text-gray-900">${p.seller.name}</div>
                    <div class="text-[11px] text-gray-500">Verified Jaipur Karkhana • Direct Factory Dispatch</div>
                  </div>
                </div>
                <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-xs">${p.seller.rating} ★</span>
              </div>
              <div class="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-stone-200/80 text-center text-xs">
                <div>
                  <div class="font-extrabold text-gray-900">${p.seller.followers}</div>
                  <div class="text-[10px] text-gray-500">Followers</div>
                </div>
                <div>
                  <div class="font-extrabold text-gray-900">${p.seller.productsSold}</div>
                  <div class="text-[10px] text-gray-500">Orders Shipped</div>
                </div>
                <div>
                  <div class="font-extrabold text-emerald-700">100%</div>
                  <div class="text-[10px] text-gray-500">Quality Checked</div>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN: MYNTRA & MEESHO PRODUCT DETAILS (7 COLS) -->
          <div class="lg:col-span-7 flex flex-col">
            <!-- Brand, Title & Rating Box -->
            <div class="pb-3.5 border-b border-gray-200">
              <div class="flex items-center justify-between">
                <span class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#ff3f6c]">${p.brand}</span>
                <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">Craft: ${p.craft}</span>
              </div>
              <h1 class="text-base sm:text-xl font-bold text-gray-900 mt-1 leading-snug">${p.title}</h1>

              <!-- Rating Pill Box -->
              <div class="mt-2.5 inline-flex items-center gap-2 px-3 py-1 rounded-lg border border-gray-200 bg-gray-50 text-xs">
                <span class="font-extrabold text-gray-900">${p.rating} <span class="text-emerald-600">★</span></span>
                <span class="text-gray-300">|</span>
                <span class="font-semibold text-gray-600">${p.ratingCount.toLocaleString('en-IN')} Verified Ratings &amp; ${p.reviews.length} Reviews</span>
              </div>
            </div>

            <!-- PRICE, MRP, DISCOUNT & MEESHO SPECIAL OFFER -->
            <div class="py-3.5 border-b border-gray-200">
              <div class="flex items-baseline gap-2.5 flex-wrap">
                <span class="text-2xl sm:text-3xl font-extrabold text-gray-900">₹${p.price.toLocaleString('en-IN')}</span>
                <span class="text-sm text-gray-400">MRP <span class="line-through">₹${p.mrp.toLocaleString('en-IN')}</span></span>
                <span class="text-sm sm:text-base font-extrabold text-[#ff905a]">(${p.discountPct}% OFF)</span>
              </div>
              <p class="text-[11px] font-bold text-emerald-700 mt-0.5">inclusive of all taxes • Free Shipping across India</p>
            </div>

            <!-- COLOR / VARIANT SELECTOR -->
            <div class="py-3.5 border-b border-gray-200">
              <div class="text-xs font-extrabold uppercase tracking-wider text-gray-800 mb-2">
                Jaipur Colorway: <span class="text-[#ff3f6c]">${selectedColor}</span>
              </div>
              <div class="flex items-center gap-2.5 flex-wrap">
                ${p.colors.map(c => `
                  <button
                    type="button"
                    onclick="selectModalColor('${c.name}')"
                    class="px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-2 transition-all ${
                      selectedColor === c.name
                        ? 'border-gray-900 bg-gray-900 text-white shadow-xs'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-gray-500'
                    }"
                  >
                    <span class="w-3.5 h-3.5 rounded-full border border-white/50 inline-block" style="background-color: ${c.hex};"></span>
                    <span>${c.name}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- MYNTRA SIZE SELECTOR + GARMENT MEASUREMENTS -->
            <div class="py-3.5 border-b border-gray-200">
              <div class="flex items-center justify-between mb-2.5">
                <span class="text-xs font-extrabold uppercase tracking-wider text-gray-900">Select Size</span>
                <button type="button" onclick="openSizeChartModal()" class="text-xs font-bold text-[#ff3f6c] hover:underline flex items-center gap-1">
                  <span>📏 SIZE CHART &amp; FIT GUIDE →</span>
                </button>
              </div>
              <div class="flex items-center gap-2.5 flex-wrap">
                ${p.sizes.map(sz => `
                  <button
                    type="button"
                    onclick="selectModalSize('${sz}')"
                    class="min-w-[46px] h-[46px] px-3 rounded-full font-extrabold text-xs border-2 transition-all flex items-center justify-center ${
                      selectedSize === sz
                        ? 'border-[#ff3f6c] text-[#ff3f6c] bg-pink-50/70 shadow-xs'
                        : 'border-gray-300 text-gray-800 hover:border-[#ff3f6c]'
                    }"
                  >${sz}</button>
                `).join('')}
              </div>
              <div class="mt-2 text-xs text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200 inline-block">
                <strong class="text-gray-900">Size ${selectedSize} Garment Measurement:</strong> ${SIZE_MEASUREMENTS[selectedSize] || ''}
              </div>
            </div>

            <!-- PRIMARY ACTION BUTTONS: ADD TO BAG, BUY NOW, WISHLIST -->
            <div class="py-4 border-b border-gray-200 flex flex-wrap gap-3">
              <button
                type="button"
                onclick="addToCart('${p.id}', '${selectedSize}', '${selectedColor}', false)"
                class="flex-1 min-w-[160px] py-3.5 px-5 rounded-xl bg-[#ff3f6c] hover:bg-[#e6355f] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>🛍️ ${inBag ? 'Added — Add +1 to Bag' : 'Add to Bag'}</span>
              </button>

              <button
                type="button"
                onclick="addToCart('${p.id}', '${selectedSize}', '${selectedColor}', true)"
                class="flex-1 min-w-[140px] py-3.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <span>⚡ Buy Now</span>
              </button>

              <button
                type="button"
                onclick="toggleWishlist('${p.id}')"
                class="py-3.5 px-4 rounded-xl border-2 font-extrabold text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                  isWishlisted
                    ? 'border-[#ff3f6c] bg-pink-50 text-[#ff3f6c]'
                    : 'border-gray-300 text-gray-800 hover:border-gray-800'
                }"
              >
                <span>${isWishlisted ? '❤️ Wishlisted' : '🤍 Wishlist'}</span>
              </button>
            </div>

            <!-- DELIVERY OPTIONS & PINCODE CHECKER (MYNTRA STYLE) -->
            <div class="py-3.5 border-b border-gray-200">
              <div class="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-2">
                🚚 Delivery Options &amp; Cash on Delivery Check
              </div>
              <div class="flex items-center gap-2 max-w-xs">
                <input
                  id="modal-pincode-input"
                  type="text"
                  maxlength="6"
                  value="${state.pincodeResult.code}"
                  placeholder="Enter Pincode"
                  class="flex-1 px-3 py-2 text-xs font-bold border border-gray-300 rounded-lg focus:outline-none focus:border-[#ff3f6c]"
                />
                <button
                  type="button"
                  onclick="checkPincodeDelivery()"
                  class="px-4 py-2 rounded-lg bg-gray-900 hover:bg-[#ff3f6c] text-white text-xs font-bold transition-colors"
                >Check</button>
              </div>
              <div class="mt-2.5 space-y-1 text-xs text-gray-700">
                <div class="flex items-center gap-2 font-semibold text-emerald-800">
                  <span>✅</span>
                  <span><strong>${state.pincodeResult.eta}</strong> to ${state.pincodeResult.city} (${state.pincodeResult.code})</span>
                </div>
                <div class="flex items-center gap-2">
                  <span>💵</span>
                  <span><strong>Pay on Delivery (Cash/UPI at Doorstep)</strong> is available</span>
                </div>
                <div class="flex items-center gap-2">
                  <span>🔄</span>
                  <span><strong>Easy 7 days return &amp; size exchange</strong> available (No questions asked)</span>
                </div>
              </div>
            </div>

            <!-- BEST OFFERS & COUPONS -->
            <div class="py-3.5 border-b border-gray-200">
              <div class="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-2">🏷️ Best Offers &amp; Jaipur Store Coupons</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                ${Object.values(COUPONS).map(c => `
                  <div class="border border-dashed border-pink-300 bg-pink-50/40 rounded-lg p-2.5 flex flex-col justify-between">
                    <div>
                      <div class="font-extrabold text-xs text-[#c2185b]">${c.code}</div>
                      <div class="text-[11px] text-gray-600 mt-0.5">${c.desc}</div>
                    </div>
                    <button
                      type="button"
                      onclick="applyCouponQuick('${c.code}')"
                      class="mt-2 text-left text-[11px] font-extrabold text-[#ff3f6c] hover:underline"
                    >${state.appliedCoupon === c.code ? '✓ Applied in Bag' : 'Tap to Apply Code →'}</button>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- MYNTRA 2-COLUMN PRODUCT DETAILS & SPECIFICATIONS -->
            <div class="py-3.5 border-b border-gray-200">
              <div class="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-2.5">📋 Product Specifications &amp; Craft Details</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                ${Object.entries(p.specs).map(([k, v]) => `
                  <div class="border-b border-gray-100 pb-1.5">
                    <div class="text-[11px] text-gray-400 font-medium">${k}</div>
                    <div class="font-semibold text-gray-800 mt-0.5">${v}</div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- CUSTOMER RATINGS, FIT FEEDBACK & VERIFIED REVIEWS -->
            <div class="py-3.5">
              <div class="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-3">⭐ Customer Ratings &amp; What Buyers Said</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                <div class="flex items-center gap-4">
                  <div class="text-center">
                    <div class="text-3xl font-extrabold text-gray-900">${p.rating} <span class="text-emerald-600 text-2xl">★</span></div>
                    <div class="text-[11px] text-gray-500 mt-0.5">${p.ratingCount.toLocaleString('en-IN')} Verified Buyers</div>
                  </div>
                  <div class="flex-1 space-y-1 text-[11px]">
                    <div class="flex items-center gap-2"><span>5★</span><div class="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden"><div class="bg-emerald-600 h-full" style="width: 76%"></div></div><span>76%</span></div>
                    <div class="flex items-center gap-2"><span>4★</span><div class="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden"><div class="bg-emerald-500 h-full" style="width: 17%"></div></div><span>17%</span></div>
                    <div class="flex items-center gap-2"><span>3★</span><div class="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden"><div class="bg-amber-400 h-full" style="width: 5%"></div></div><span>5%</span></div>
                  </div>
                </div>

                <!-- Customer Fit & Quality Bars -->
                <div class="space-y-1.5 text-xs border-t sm:border-t-0 sm:border-l border-gray-200 pt-2 sm:pt-0 sm:pl-4">
                  <div class="flex justify-between">
                    <span class="text-gray-600">Fit: <strong>True to Size</strong></span>
                    <span class="font-bold text-emerald-700">${p.fitMetrics.trueToSize}%</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Fabric: <strong>Pure Jaipur Weave</strong></span>
                    <span class="font-bold text-emerald-700">${p.fitMetrics.fabricQuality}%</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Color &amp; Print: <strong>Exact as Shown</strong></span>
                    <span class="font-bold text-emerald-700">${p.fitMetrics.colorAccuracy}%</span>
                  </div>
                </div>
              </div>

              <!-- Review List -->
              <div class="mt-3 space-y-2.5">
                ${p.reviews.map((rev, idx) => `
                  <div class="border border-gray-200 rounded-xl p-3 text-xs">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <span class="px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px]">${rev.rating} ★</span>
                        <span class="font-bold text-gray-900">${rev.user}</span>
                        <span class="text-[11px] text-gray-400">• Size: ${rev.size}</span>
                      </div>
                      <span class="text-[11px] text-gray-400">${rev.date}</span>
                    </div>
                    <p class="text-gray-700 mt-1.5 leading-relaxed">${rev.text}</p>
                    <div class="mt-2 flex items-center justify-between text-[11px] text-gray-500">
                      <span>✓ Certified Jaipur Purchase</span>
                      <button type="button" onclick="markReviewHelpful('${p.id}', ${idx})" class="hover:text-[#ff3f6c] font-semibold">
                        👍 Helpful (${rev.helpful})
                      </button>
                    </div>
                  </div>
                `).join('')}
              </div>

              <!-- Write a Review Form -->
              <form onsubmit="submitCustomerReview(event)" class="mt-3 bg-stone-50 border border-stone-200 rounded-xl p-3 text-xs space-y-2">
                <div class="font-bold text-gray-800">✍️ Write a Customer Review</div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input type="text" id="rev-user-name" required placeholder="Your Name & City" class="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white" />
                  <select id="rev-user-rating" class="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white font-semibold">
                    <option value="5">5 ★ — Loved the Jaipur Craft!</option>
                    <option value="4">4 ★ — Good Quality &amp; Fit</option>
                    <option value="3">3 ★ — Average</option>
                  </select>
                  <button type="submit" class="py-1.5 px-3 rounded-lg bg-gray-900 hover:bg-[#ff3f6c] text-white font-bold transition-colors">Post Review</button>
                </div>
                <input type="text" id="rev-user-text" required placeholder="Share your experience with fabric, block print & fit..." class="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white" />
              </form>
            </div>
          </div>
        </div>

        <!-- SIMILAR JAIPUR PRODUCTS SECTION -->
        <div class="mt-6 pt-5 border-t border-gray-200">
          <h3 class="text-xs font-extrabold uppercase tracking-wider text-gray-900 mb-3">✨ Similar Jaipur Ethnic Products You May Like</h3>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            ${similarProducts.map(sp => `
              <div onclick="openProductModal('${sp.id}')" class="border border-gray-200 rounded-xl p-2 flex gap-2.5 items-center cursor-pointer hover:border-[#ff3f6c] transition-colors">
                <img src="${sp.image}" alt="${sp.shortTitle}" class="w-12 h-16 object-cover rounded-lg shrink-0" />
                <div class="min-w-0">
                  <div class="text-[11px] font-bold text-gray-900 truncate">${sp.brand}</div>
                  <div class="text-[11px] text-gray-500 truncate">${sp.shortTitle}</div>
                  <div class="text-xs font-extrabold text-[#ff3f6c] mt-0.5">₹${sp.price.toLocaleString('en-IN')} <span class="text-[10px] text-gray-400 line-through">₹${sp.mrp}</span></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    function openSizeChartModal() {
      const m = document.getElementById("size-chart-modal");
      if (m) m.classList.remove("hidden");
    }

    function closeSizeChartModal() {
      const m = document.getElementById("size-chart-modal");
      if (m) m.classList.add("hidden");
    }

window.ProductDetailModule = { openProductModal, closeProductModal, setModalZoomMode, selectModalSize, selectModalColor, checkPincodeDelivery, markReviewHelpful, submitCustomerReview, shareCurrentProduct, renderProductDetailModal, openSizeChartModal, closeSizeChartModal };
