/**
 * MODULE 6: Shopping Bag, Coupons, Checkout & Order Tracking Module (js/cart-checkout-module.js)
 * Handles Add to Bag, quantity/size updates, coupon discounts, Myntra price breakdown, checkout, and order tracking.
 */
// CART / BAG DRAWER & PRICE CALCULATION FUNCTIONS
    function getAvailableStockForProductSize(product, size) {
      if (!product) return 0;
      const sizes = Array.isArray(product.sizes) ? product.sizes : [];
      if (sizes.length === 0) return 0;
      const sizeStock = window.CatalogDataModule && typeof CatalogDataModule.getProductSizeStockMap === "function"
        ? CatalogDataModule.getProductSizeStockMap(product)
        : {};
      const key = size || sizes[0];
      return Math.max(0, Number(sizeStock[key] ?? 0));
    }

    function addToCart(productId, size, color, openBagImmediately) {
      const product = PRODUCTS.find(p => p.id === productId);
      if (!product) return;
      const sizes = Array.isArray(product.sizes) ? product.sizes : [];
      const totalStock = window.CatalogDataModule && typeof CatalogDataModule.getProductTotalStock === "function"
        ? CatalogDataModule.getProductTotalStock(product)
        : ((product.stock !== undefined && product.stock !== null) ? Math.max(0, Number(product.stock)) : 10);
      if (sizes.length === 0 || totalStock <= 0) {
        showToast(`${product.shortTitle || product.title} is currently Out of Stock!`, "OUT OF STOCK");
        return;
      }

      const chosenSize = size || sizes[0];
      const sizeQty = getAvailableStockForProductSize(product, chosenSize);
      if (sizeQty <= 0) {
        showToast(`Size ${chosenSize} of ${product.shortTitle || product.title} is Out of Stock!`, "OUT OF STOCK");
        return;
      }

      const chosenColor = color || (product.colors?.[0]?.name || "");
      const existing = state.cart.find(item => item.productId === productId && item.size === chosenSize);
      const currentQtyInBagForSize = existing ? Number(existing.qty || 0) : 0;
      if (currentQtyInBagForSize + 1 > sizeQty) {
        showToast(`Only ${sizeQty} unit${sizeQty === 1 ? '' : 's'} available in stock for Size ${chosenSize}.`, "STOCK LIMIT");
        return;
      }

      if (existing) {
        existing.qty += 1;
      } else {
        state.cart.push({
          productId,
          size: chosenSize,
          color: chosenColor,
          qty: 1
        });
      }

      saveCartStateToStorage();
      updateHeaderBadges();
      renderCatalog();
      if (state.activeModalProductId === productId) {
        renderProductDetailModal();
      }
      renderCartDrawer();

      if (openBagImmediately) {
        closeProductModal();
        openCartDrawer();
      } else {
        showToast(`${product.shortTitle} (Size: ${chosenSize}) added to Bag! 🛍️`, "ADDED TO BAG");
      }
    }

    function updateCartQty(index, delta) {
      const item = state.cart[index];
      if (!item) return;
      if (delta > 0) {
        const product = PRODUCTS.find(p => p.id === item.productId);
        const sizeQty = getAvailableStockForProductSize(product, item.size);
        if (Number(item.qty || 0) + delta > sizeQty) {
          showToast(sizeQty <= 0 ? `Size ${item.size} is Out of Stock.` : `Only ${sizeQty} unit${sizeQty === 1 ? '' : 's'} available in stock for Size ${item.size}.`, "STOCK LIMIT");
          return;
        }
      }
      item.qty += delta;
      if (item.qty <= 0) {
        state.cart.splice(index, 1);
      }
      saveCartStateToStorage();
      updateHeaderBadges();
      renderCatalog();
      if (state.activeModalProductId) renderProductDetailModal();
      renderCartDrawer();
    }

    function changeCartItemSize(index, newSize) {
      const item = state.cart[index];
      if (!item) return;
      const product = PRODUCTS.find(p => p.id === item.productId);
      const sizeQty = getAvailableStockForProductSize(product, newSize);
      if (sizeQty <= 0) {
        showToast(`Size ${newSize} is currently Out of Stock.`, "OUT OF STOCK");
        renderCartDrawer();
        return;
      }
      if (Number(item.qty || 1) > sizeQty) {
        item.qty = sizeQty;
      }
      item.size = newSize;
      saveCartStateToStorage();
      renderCartDrawer();
      renderCatalog();
    }

    function removeCartItem(index) {
      state.cart.splice(index, 1);
      saveCartStateToStorage();
      updateHeaderBadges();
      renderCatalog();
      if (state.activeModalProductId) renderProductDetailModal();
      renderCartDrawer();
      showToast("Item removed from Shopping Bag", "BAG");
    }

    function moveCartItemToWishlist(index) {
      if (!window.NakhraAPI || typeof NakhraAPI.isLoggedIn !== "function" || !NakhraAPI.isLoggedIn()) {
        showToast("Please login to save items to your wishlist", "LOGIN REQUIRED");
        closeCartDrawer();
        if (typeof openWishlistDrawer === "function") openWishlistDrawer();
        return;
      }
      const item = state.cart[index];
      if (!item) return;
      if (!state.wishlist.includes(item.productId)) {
        state.wishlist.push(item.productId);
      }
      if (typeof NakhraAPI.addToWishlist === "function") {
        NakhraAPI.addToWishlist(item.productId).catch((err) => console.warn("Wishlist sync failed:", err.message));
      }
      state.cart.splice(index, 1);
      saveCartStateToStorage();
      updateHeaderBadges();
      renderCatalog();
      renderCartDrawer();
      showToast("Item moved from Bag to your Wishlist ❤️", "WISHLIST");
    }

    function applyCouponQuick(code) {
      const clean = (code || "").trim().toUpperCase();
      const couponObj = COUPONS[clean];
      if (!couponObj) {
        showToast("Invalid coupon code. Try JAIPUR20, MEESHODEAL, or FIRSTBUY", "COUPON");
        return;
      }

      const totals = calculateCartTotals();
      if (state.cart.length > 0 && totals.totalSelling < Number(couponObj.minOrder || 0)) {
        const needed = Number(couponObj.minOrder || 0) - totals.totalSelling;
        showToast(
          `Minimum order of ₹${Number(couponObj.minOrder).toLocaleString('en-IN')} required for ${clean}. Add ₹${needed.toLocaleString('en-IN')} more to your bag.`,
          "MIN ORDER REQUIRED"
        );
        return;
      }

      state.appliedCoupon = clean;
      saveCartStateToStorage();
      renderCartDrawer();
      if (state.activeModalProductId) renderProductDetailModal();
      showToast(`Coupon ${clean} applied! (${couponObj.desc})`, "COUPON APPLIED");
    }

    function applyCouponFromInput() {
      const inp = document.getElementById("bag-coupon-input");
      if (!inp) return;
      applyCouponQuick(inp.value);
    }

    function toggleArtisanDonation(checked) {
      state.artisanFundDonation = Boolean(checked);
      saveCartStateToStorage();
      renderCartDrawer();
    }

    function toggleGiftWrap(checked) {
      state.giftWrap = Boolean(checked);
      saveCartStateToStorage();
      renderCartDrawer();
    }

    function calculateCartTotals() {
      let totalMrp = 0;
      let totalSelling = 0;
      let totalItems = 0;

      state.cart.forEach(item => {
        const p = PRODUCTS.find(x => x.id === item.productId);
        if (!p) return;
        totalMrp += p.mrp * item.qty;
        totalSelling += getEffectivePrice(p) * item.qty;
        totalItems += item.qty;
      });

      const mrpDiscount = totalMrp - totalSelling;
      let couponDiscount = 0;
      let couponMinOrderNeeded = 0;
      const couponObj = COUPONS[state.appliedCoupon];
      if (couponObj) {
        const minOrder = Number(couponObj.minOrder || 0);
        const value = Number(couponObj.value || 0);
        if (totalSelling >= minOrder) {
          couponDiscount = couponObj.type === "percent"
            ? Math.round((totalSelling * value) / 100)
            : value;
          couponDiscount = Math.min(totalSelling, couponDiscount);
        } else if (totalItems > 0) {
          couponMinOrderNeeded = minOrder - totalSelling;
        }
      }

      const donationFee = state.artisanFundDonation && totalItems > 0 ? 20 : 0;
      const giftWrapFee = state.giftWrap && totalItems > 0 ? 50 : 0;
      const shippingFee = totalSelling > 0 && totalSelling < 599 ? 49 : 0;
      const finalPayable = Math.max(0, totalSelling - couponDiscount + donationFee + giftWrapFee + shippingFee);
      const totalSaved = mrpDiscount + couponDiscount;

      return {
        totalItems,
        totalMrp,
        totalSelling,
        mrpDiscount,
        couponDiscount,
        couponMinOrderNeeded,
        donationFee,
        giftWrapFee,
        shippingFee,
        finalPayable,
        totalSaved
      };
    }

    function openCartDrawer() {
      renderCartDrawer();
      const drw = document.getElementById("cart-drawer");
      if (drw) drw.classList.remove("hidden");
    }

    function closeCartDrawer() {
      const drw = document.getElementById("cart-drawer");
      if (drw) drw.classList.add("hidden");
    }

    function renderCartDrawer() {
      const content = document.getElementById("cart-drawer-content");
      const footer = document.getElementById("cart-drawer-footer");
      const subtitle = document.getElementById("cart-drawer-subtitle");
      if (!content || !footer) return;

      const totals = calculateCartTotals();
      if (subtitle) {
        subtitle.textContent = `${totals.totalItems} ${totals.totalItems === 1 ? 'item' : 'items'} • Direct from Jaipur Artisans`;
      }

      if (state.cart.length === 0) {
        content.innerHTML = `
          <div class="bg-white rounded-2xl p-8 text-center border border-gray-200 my-8">
            <div class="text-4xl mb-2">🛍️</div>
            <h4 class="text-base font-bold text-gray-900">Hey, it feels so light!</h4>
            <p class="text-xs text-gray-500 mt-1">There is nothing in your bag. Let's add some authentic Jaipur ethnic wear.</p>
            <button type="button" onclick="closeCartDrawer(); openWishlistDrawer()" class="mt-4 px-4 py-2 rounded-lg border border-[#ff3f6c] text-[#ff3f6c] text-xs font-extrabold uppercase">
              Add Items From Wishlist
            </button>
          </div>
        `;
        footer.innerHTML = "";
        return;
      }

      content.innerHTML = `
        <!-- Savings Strip -->
        <div class="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-xs text-emerald-900 flex items-center justify-between">
          <span>🎉 You are saving <strong>₹${totals.totalSaved.toLocaleString('en-IN')}</strong> on this Jaipur order!</span>
          <span class="font-bold">COD Available</span>
        </div>

        <!-- Cart Items List -->
        <div class="space-y-2.5">
          ${state.cart.map((item, idx) => {
            const p = PRODUCTS.find(x => x.id === item.productId);
            if (!p) return "";
            const unitPrice = getEffectivePrice(p);
            return `
              <div class="bg-white rounded-xl p-3 border border-gray-200 shadow-2xs relative">
                <div class="flex gap-3">
                  <img
                    src="${p.image}"
                    alt="${p.shortTitle}"
                    onclick="closeCartDrawer(); openProductModal('${p.id}')"
                    class="w-18 h-24 object-cover rounded-lg cursor-pointer shrink-0"
                  />
                  <div class="flex-1 min-w-0">
                    <div class="flex items-start justify-between gap-1">
                      <div class="text-xs font-extrabold text-gray-900 truncate">${p.brand}</div>
                      <button type="button" onclick="removeCartItem(${idx})" class="text-gray-400 hover:text-red-600 text-xs font-bold px-1" title="Remove">✕</button>
                    </div>
                    <div class="text-xs text-gray-600 truncate">${p.shortTitle}</div>
                    <div class="text-[10px] text-gray-400">Sold by: ${p.seller.name}</div>

                    <!-- Inline Size & Qty Controls (Myntra Bag Style) -->
                    <div class="mt-2 flex items-center gap-2 flex-wrap">
                      <div class="inline-flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded text-[11px] font-bold">
                        <span>Size:</span>
                        <select onchange="changeCartItemSize(${idx}, this.value)" class="bg-transparent font-extrabold text-gray-900 focus:outline-none cursor-pointer">
                          ${p.sizes.map(sz => `<option value="${sz}" ${sz === item.size ? 'selected' : ''}>${sz}</option>`).join('')}
                        </select>
                      </div>

                      <div class="inline-flex items-center border border-gray-300 rounded overflow-hidden text-xs">
                        <button type="button" onclick="updateCartQty(${idx}, -1)" class="px-2 py-0.5 bg-gray-50 hover:bg-gray-200 font-bold">-</button>
                        <span class="px-2.5 py-0.5 font-bold">${item.qty}</span>
                        <button type="button" onclick="updateCartQty(${idx}, 1)" class="px-2 py-0.5 bg-gray-50 hover:bg-gray-200 font-bold">+</button>
                      </div>
                    </div>

                    <!-- Item Price Line -->
                    <div class="mt-2 flex items-baseline justify-between">
                      <div class="flex items-baseline gap-1.5">
                        <span class="text-sm font-extrabold text-gray-900">₹${(unitPrice * item.qty).toLocaleString('en-IN')}</span>
                        <span class="text-[11px] text-gray-400 line-through">₹${(p.mrp * item.qty).toLocaleString('en-IN')}</span>
                        <span class="text-[11px] font-bold text-[#ff905a]">${p.discountPct}% OFF</span>
                      </div>
                      <button type="button" onclick="moveCartItemToWishlist(${idx})" class="text-[10px] font-bold text-gray-500 hover:text-[#ff3f6c] underline">
                        Move to Wishlist
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <!-- Coupons & Gift Wrap Box -->
        <div class="bg-white rounded-xl p-3.5 border border-gray-200 space-y-3 text-xs">
          <div class="font-extrabold uppercase tracking-wider text-gray-800">🏷️ Apply Jaipur Coupon</div>
          <div class="flex gap-2">
            <input
              id="bag-coupon-input"
              type="text"
              value="${state.appliedCoupon}"
              placeholder="Enter coupon code"
              class="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg font-bold uppercase text-xs focus:outline-none focus:border-[#ff3f6c]"
            />
            <button type="button" onclick="applyCouponFromInput()" class="px-3.5 py-1.5 rounded-lg border border-[#ff3f6c] text-[#ff3f6c] font-extrabold text-xs uppercase hover:bg-pink-50">
              Apply
            </button>
          </div>
          <div class="flex gap-1.5 flex-wrap">
            ${Object.values(COUPONS).map(c => `
              <button
                type="button"
                onclick="applyCouponQuick('${c.code}')"
                title="${c.desc || ''}"
                class="px-2 py-1 rounded text-[10px] font-bold border ${
                  state.appliedCoupon === c.code
                    ? 'bg-pink-50 border-[#ff3f6c] text-[#ff3f6c]'
                    : 'bg-gray-50 border-gray-200 text-gray-600'
                }"
              >${c.code}${Number(c.minOrder) > 0 ? ` (Min ₹${Number(c.minOrder).toLocaleString('en-IN')})` : ''}</button>
            `).join('')}
          </div>
          ${totals.couponMinOrderNeeded > 0 && state.appliedCoupon ? `
            <div class="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
              ⚠️ Add ₹${totals.couponMinOrderNeeded.toLocaleString('en-IN')} more to unlock <strong>${state.appliedCoupon}</strong> (Min. order ₹${Number(COUPONS[state.appliedCoupon]?.minOrder || 0).toLocaleString('en-IN')}).
            </div>
          ` : ''}

          <div class="pt-2 border-t border-gray-100 space-y-2">
            <label class="flex items-center justify-between cursor-pointer">
              <span class="flex items-center gap-2 text-gray-700 font-medium">
                <input type="checkbox" ${state.artisanFundDonation ? 'checked' : ''} onchange="toggleArtisanDonation(this.checked)" class="rounded text-[#ff3f6c]" />
                <span>🤝 Support Jaipur Block-Print Artisan Welfare</span>
              </span>
              <span class="font-bold text-gray-900">₹20</span>
            </label>
            <label class="flex items-center justify-between cursor-pointer">
              <span class="flex items-center gap-2 text-gray-700 font-medium">
                <input type="checkbox" ${state.giftWrap ? 'checked' : ''} onchange="toggleGiftWrap(this.checked)" class="rounded text-[#ff3f6c]" />
                <span>🎁 Add Sanganeri Handmade Paper Gift Wrap</span>
              </span>
              <span class="font-bold text-gray-900">₹50</span>
            </label>
          </div>
        </div>

        <!-- MYNTRA STYLE PRICE DETAILS BREAKDOWN -->
        <div class="bg-white rounded-xl p-3.5 border border-gray-200 text-xs space-y-2">
          <div class="font-extrabold uppercase tracking-wider text-gray-800 pb-1.5 border-b border-gray-100">
            PRICE DETAILS (${totals.totalItems} ${totals.totalItems === 1 ? 'Item' : 'Items'})
          </div>
          <div class="flex justify-between text-gray-600">
            <span>Total MRP</span>
            <span>₹${totals.totalMrp.toLocaleString('en-IN')}</span>
          </div>
          <div class="flex justify-between text-gray-600">
            <span>Discount on MRP ${state.upiOfferActive ? '(incl. UPI Offer)' : ''}</span>
            <span class="text-emerald-700 font-semibold">-₹${totals.mrpDiscount.toLocaleString('en-IN')}</span>
          </div>
          <div class="flex justify-between text-gray-600">
            <span>Coupon Discount (${state.appliedCoupon || 'None'})</span>
            <span class="${totals.couponMinOrderNeeded > 0 ? 'text-amber-700' : 'text-emerald-700'} font-semibold">
              ${totals.couponMinOrderNeeded > 0 ? `Min ₹${Number(COUPONS[state.appliedCoupon]?.minOrder || 0).toLocaleString('en-IN')} req.` : `-₹${totals.couponDiscount.toLocaleString('en-IN')}`}
            </span>
          </div>
          ${totals.donationFee > 0 ? `
            <div class="flex justify-between text-gray-600">
              <span>Jaipur Artisan Welfare Contribution</span>
              <span>₹${totals.donationFee}</span>
            </div>
          ` : ''}
          ${totals.giftWrapFee > 0 ? `
            <div class="flex justify-between text-gray-600">
              <span>Sanganeri Gift Wrap</span>
              <span>₹${totals.giftWrapFee}</span>
            </div>
          ` : ''}
          <div class="flex justify-between text-gray-600">
            <span>Platform &amp; Shipping Fee</span>
            <span>${totals.shippingFee === 0 ? '<span class="line-through text-gray-400 mr-1">₹79</span><strong class="text-emerald-700">FREE</strong>' : `₹${totals.shippingFee}`}</span>
          </div>
          <div class="pt-2 border-t border-gray-200 flex justify-between items-baseline text-sm font-extrabold text-gray-900">
            <span>Total Amount</span>
            <span>₹${totals.finalPayable.toLocaleString('en-IN')}</span>
          </div>
        </div>
      `;

      footer.innerHTML = `
        <div class="flex items-center justify-between gap-3">
          <div>
            <div class="text-xs text-gray-500">Total Payable</div>
            <div class="text-lg font-extrabold text-gray-900">₹${totals.finalPayable.toLocaleString('en-IN')}</div>
          </div>
          <button
            type="button"
            onclick="openCheckoutModal()"
            class="flex-1 py-3 px-5 rounded-xl bg-[#ff3f6c] hover:bg-[#e6355f] text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all"
          >
            Place Order →
          </button>
        </div>
      `;
    }

    // CHECKOUT & ORDER HISTORY FUNCTIONS
    function openCheckoutModal() {
      const totals = calculateCartTotals();
      if (totals.totalItems === 0) return;
      saveCartStateToStorage();
      closeCartDrawer();

      const isLoggedIn = Boolean(window.NakhraAPI && typeof NakhraAPI.isLoggedIn === "function" && NakhraAPI.isLoggedIn());
      if (!isLoggedIn) {
        showToast("Please login to place your order", "LOGIN REQUIRED");
        window.location.href = "login.html?redirect=checkout.html";
        return;
      }
      window.location.href = "checkout.html";
    }

    function validateCheckoutStep1() {
      const ids = ["chk-name", "chk-phone", "chk-pincode", "chk-city", "chk-address"];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && !el.checkValidity()) {
          el.reportValidity();
          return false;
        }
      }
      return true;
    }

    function goToCheckoutStep(step) {
      if (step === 2 && !validateCheckoutStep1()) {
        return;
      }
      const step1 = document.getElementById("chk-step-1");
      const step2 = document.getElementById("chk-step-2");
      const pill1 = document.getElementById("chk-step-pill-1");
      const pill2 = document.getElementById("chk-step-pill-2");
      if (!step1 || !step2) return;

      if (step === 2) {
        step1.classList.add("hidden");
        step2.classList.remove("hidden");
        if (pill1) {
          pill1.className = "py-2 px-3 rounded-xl font-bold text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 text-left cursor-pointer";
          pill1.textContent = "1. Shipping Address ✓";
        }
        if (pill2) {
          pill2.className = "py-2 px-3 rounded-xl font-extrabold text-[11px] bg-pink-50 text-[#ff3f6c] border border-pink-200 text-left cursor-pointer";
        }
      } else {
        step2.classList.add("hidden");
        step1.classList.remove("hidden");
        if (pill1) {
          pill1.className = "py-2 px-3 rounded-xl font-extrabold text-[11px] bg-pink-50 text-[#ff3f6c] border border-pink-200 text-left cursor-pointer";
          pill1.textContent = "1. Shipping Address";
        }
        if (pill2) {
          pill2.className = "py-2 px-3 rounded-xl font-bold text-[11px] bg-gray-100 text-gray-500 border border-gray-200 text-left cursor-pointer";
        }
      }
    }

    function toggleBillingSameAsShipping(checked) {
      const pairs = [
        ["chk-name", "chk-billing-name"],
        ["chk-phone", "chk-billing-phone"],
        ["chk-pincode", "chk-billing-pincode"],
        ["chk-city", "chk-billing-city"],
        ["chk-address", "chk-billing-address"]
      ];
      pairs.forEach(([shipId, billId]) => {
        const shipEl = document.getElementById(shipId);
        const billEl = document.getElementById(billId);
        if (!billEl) return;
        if (checked && shipEl) {
          billEl.value = shipEl.value;
          billEl.readOnly = true;
          billEl.classList.add("bg-gray-100", "text-gray-600");
        } else {
          billEl.readOnly = false;
          billEl.classList.remove("bg-gray-100", "text-gray-600");
        }
      });
    }

    async function checkCheckoutShiprocketPincode() {
      const box = document.getElementById("chk-shiprocket-box");
      const pinEl = document.getElementById("chk-pincode");
      if (!box || !pinEl) return;

      const code = pinEl.value.trim();
      if (!/^[0-9]{6}$/.test(code) || !window.NakhraAPI || typeof NakhraAPI.checkServiceability !== "function") {
        box.classList.add("hidden");
        return;
      }

      box.textContent = "Checking Shiprocket delivery & courier availability...";
      box.className = "px-3 py-2 rounded-xl border text-[11px] font-semibold bg-slate-50 border-slate-200 text-slate-600";
      box.classList.remove("hidden");

      try {
        const res = await NakhraAPI.checkServiceability(code, 1, 0.5);
        if (!res || !res.configured) {
          box.classList.add("hidden");
          return;
        }
        if (res.serviceable) {
          box.innerHTML = `🚚 <strong>Shiprocket Delivery:</strong> ${res.eta} • ${res.cod_available ? 'COD Available' : 'Prepaid Only'}`;
          box.className = "px-3 py-2 rounded-xl border text-[11px] font-semibold bg-emerald-50 border-emerald-200 text-emerald-800";
        } else {
          box.innerHTML = `⚠️ <strong>Shiprocket:</strong> ${res.message || 'Delivery not serviceable for this pincode.'}`;
          box.className = "px-3 py-2 rounded-xl border text-[11px] font-semibold bg-amber-50 border-amber-200 text-amber-800";
        }
      } catch (e) {
        box.classList.add("hidden");
      }
    }

    function closeCheckoutModal() {
      const modal = document.getElementById("checkout-modal");
      if (modal) modal.classList.add("hidden");
    }

    async function submitOrderCheckout(event) {
      event.preventDefault();
      if (!window.NakhraAPI || typeof NakhraAPI.isLoggedIn !== "function" || !NakhraAPI.isLoggedIn()) {
        showToast("Please login to continue", "LOGIN REQUIRED");
        openCheckoutModal();
        return;
      }
      const totals = calculateCartTotals();
      if (totals.totalItems === 0) return;

      const name = document.getElementById("chk-name")?.value || "Valued Customer";
      const phone = document.getElementById("chk-phone")?.value || "";
      const city = document.getElementById("chk-city")?.value || "India";
      const address = document.getElementById("chk-address")?.value || "";
      const pincode = document.getElementById("chk-pincode")?.value || "122002";

      const billingSame = Boolean(document.getElementById("chk-billing-same")?.checked);
      const billingName = document.getElementById("chk-billing-name")?.value.trim() || name;
      const billingPhone = document.getElementById("chk-billing-phone")?.value.trim() || phone;
      const billingCity = document.getElementById("chk-billing-city")?.value.trim() || city;
      const billingAddress = document.getElementById("chk-billing-address")?.value.trim() || address;
      const billingPincode = document.getElementById("chk-billing-pincode")?.value.trim() || pincode;

      const payRadio = document.querySelector('input[name="pay-mode"]:checked');
      const payMode = payRadio ? payRadio.value : "UPI";
      const promoCode = state.appliedCoupon || "";

      const apiItems = state.cart.map(item => {
        const p = PRODUCTS.find(x => x.id === item.productId);
        return {
          product_id: item.productId,
          title: p ? p.shortTitle : item.productId,
          image: p ? p.image : "",
          quantity: item.qty,
          size: item.size || "Free Size",
          price: p ? getEffectivePrice(p) : 0
        };
      });

      const submitBtn = document.getElementById("chk-submit-btn");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Placing Order...";
      }

      let savedOrder;
      let shiprocketRes = null;
      try {
        const user = window.NakhraAPI && typeof NakhraAPI.getUser === "function" ? NakhraAPI.getUser() : null;
        const apiOrder = await NakhraAPI.placeOrder({
          customer_name: name,
          customer_email: (user && user.email) ? user.email : "",
          customer_phone: phone,
          shipping_address: address,
          city,
          pincode,
          billing_same: billingSame,
          billing_name: billingName,
          billing_phone: billingPhone,
          billing_address: billingAddress,
          billing_city: billingCity,
          billing_pincode: billingPincode,
          payment_method: payMode,
          promo_code: promoCode,
          totalPaid: totals.finalPayable,
          totalSaved: totals.totalSaved,
          items: apiItems
        });

        shiprocketRes = apiOrder.shiprocket || null;
        const orderId = apiOrder.order_id || apiOrder.orderId || apiOrder.id || ("NJP-" + Math.floor(100000 + Math.random() * 900000));
        const itemsCopy = state.cart.map(item => {
          const p = PRODUCTS.find(x => x.id === item.productId);
          return {
            title: p ? p.shortTitle : item.productId,
            image: p ? p.image : "",
            size: item.size,
            qty: item.qty,
            price: p ? getEffectivePrice(p) : 0
          };
        });

        savedOrder = {
          orderId,
          date: apiOrder.date || ("Placed Today, " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
          customer: name,
          phone,
          address: `${address}, ${city} - ${pincode}`,
          payMode,
          totalPaid: Number(apiOrder.total ?? totals.finalPayable),
          totalSaved: Number(apiOrder.totalSaved ?? totals.totalSaved),
          status: apiOrder.status || "Order Placed — Processing at Jaipur Hub",
          shiprocket_order_id: apiOrder.shiprocket_order_id || "",
          shipment_id: apiOrder.shipment_id || "",
          awb_code: apiOrder.awb_code || "",
          courier_name: apiOrder.courier_name || "",
          tracking_url: apiOrder.tracking_url || "",
          shipping_status: apiOrder.shipping_status || "",
          items: itemsCopy
        };
      } catch (error) {
        console.error("Order API failed:", error);
        showToast(error.message || "Order save failed. Please try again.", "ORDER NOT SAVED");
        return;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Confirm & Place Order →";
        }
      }

      if (window.NakhraAPI && typeof NakhraAPI.isLoggedIn === "function" && NakhraAPI.isLoggedIn()) {
        state.orders.unshift(savedOrder);
        try {
          const cacheKey = getUserOrdersCacheKey();
          const storedOrders = JSON.parse(localStorage.getItem(cacheKey) || "[]");
          storedOrders.unshift(savedOrder);
          localStorage.setItem(cacheKey, JSON.stringify(storedOrders));
        } catch (e) {
          console.error("Failed to save order to storage:", e);
        }
      }

      state.cart = [];
      saveCartStateToStorage();
      if (window.CatalogDataModule && typeof window.CatalogDataModule.loadProductsFromAdminApi === "function") {
        await window.CatalogDataModule.loadProductsFromAdminApi();
      }
      updateHeaderBadges();
      renderCatalog();
      closeCheckoutModal();
      if (shiprocketRes && shiprocketRes.enabled) {
        openShiprocketOrderPopup(savedOrder, shiprocketRes);
      } else if (window.NakhraAPI && typeof NakhraAPI.isLoggedIn === "function" && NakhraAPI.isLoggedIn()) {
        openOrdersModal();
      }
      showToast(`Order ${savedOrder.orderId} confirmed and saved!`, "ORDER CONFIRMED");
    }

    function openShiprocketOrderPopup(order, shiprocketInfo) {
      const popup = document.getElementById("shiprocket-order-popup");
      const body = document.getElementById("sr-popup-body");
      const sub = document.getElementById("sr-popup-subtitle");
      if (!popup || !body) {
        openOrdersModal();
        return;
      }

      if (sub) {
        sub.textContent = shiprocketInfo && shiprocketInfo.booked
          ? "Order booked with Shiprocket for dispatch"
          : "Order saved in store; Shiprocket booking needs attention";
      }

      const srDetails = shiprocketInfo && shiprocketInfo.booked
        ? `
          <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5 text-emerald-950">
            <div class="font-extrabold text-emerald-800">✅ Shiprocket Shipment Created</div>
            ${shiprocketInfo.shiprocket_order_id ? `<div>Shiprocket Order ID: <strong class="font-mono">${shiprocketInfo.shiprocket_order_id}</strong></div>` : ''}
            ${shiprocketInfo.shipment_id ? `<div>Shipment ID: <strong class="font-mono">${shiprocketInfo.shipment_id}</strong></div>` : ''}
            ${shiprocketInfo.courier_name ? `<div>Courier Partner: <strong>${shiprocketInfo.courier_name}</strong></div>` : ''}
            ${shiprocketInfo.awb_code ? `<div>AWB Code: <strong class="font-mono">${shiprocketInfo.awb_code}</strong></div>` : ''}
            ${shiprocketInfo.shipping_status ? `<div>Status: <strong>${shiprocketInfo.shipping_status}</strong></div>` : ''}
            ${shiprocketInfo.tracking_url ? `<div class="pt-1"><a href="${shiprocketInfo.tracking_url}" target="_blank" class="inline-flex items-center gap-1 font-extrabold text-[#ff3f6c] underline">Track Live on Shiprocket ↗</a></div>` : ''}
          </div>
        `
        : `
          <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1 text-amber-900">
            <div class="font-extrabold">⚠️ Shiprocket Booking Notice</div>
            <p>${(shiprocketInfo && shiprocketInfo.error) ? shiprocketInfo.error : 'Could not book Shiprocket shipment automatically.'}</p>
          </div>
        `;

      body.innerHTML = `
        <div class="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-gray-500">Order ID</span>
            <strong class="text-gray-900 font-mono">#${order.orderId}</strong>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-gray-500">Total Payable</span>
            <strong class="text-gray-900">₹${order.totalPaid.toLocaleString('en-IN')} (${order.payMode})</strong>
          </div>
          <div class="text-gray-600 pt-1 border-t border-gray-200">
            <strong>Delivery Address:</strong> ${order.customer}, ${order.address}
          </div>
        </div>
        ${srDetails}
      `;

      popup.classList.remove("hidden");
    }

    function closeShiprocketOrderPopup() {
      const popup = document.getElementById("shiprocket-order-popup");
      if (popup) popup.classList.add("hidden");
    }

    function getUserOrdersCacheKey() {
      const user = window.NakhraAPI && typeof NakhraAPI.getUser === "function" ? NakhraAPI.getUser() : null;
      return user && user.id ? `NAKHRA_ORDERS_USER_${user.id}` : null;
    }

    async function loadOrdersFromApi() {
      const isLoggedIn = Boolean(window.NakhraAPI && typeof NakhraAPI.isLoggedIn === "function" && NakhraAPI.isLoggedIn());
      if (!isLoggedIn) {
        state.orders = [];
        updateHeaderBadges();
        return state.orders;
      }

      const cacheKey = getUserOrdersCacheKey();
      if (cacheKey) {
        try {
          const cached = JSON.parse(localStorage.getItem(cacheKey) || "[]");
          if (Array.isArray(cached)) {
            state.orders = cached;
          }
        } catch (e) {
          state.orders = [];
        }
      }

      if (window.NakhraAPI && typeof NakhraAPI.getUserOrders === "function") {
        try {
          const dbOrders = await NakhraAPI.getUserOrders();
          if (Array.isArray(dbOrders)) {
            state.orders = dbOrders;
            if (cacheKey) {
              try { localStorage.setItem(cacheKey, JSON.stringify(dbOrders)); } catch (e) {}
            }
          }
        } catch (err) {
          console.warn("Orders API fetch failed:", err.message);
        }
      }

      updateHeaderBadges();
      return state.orders;
    }

    async function openOrdersModal() {
      window.location.href = "account.html?section=orders";
    }

    function closeOrdersModal() {
      const modal = document.getElementById("orders-modal");
      if (modal) modal.classList.add("hidden");
    }

    function renderOrdersModal() {
      const container = document.getElementById("orders-modal-content");
      if (!container) return;

      const isLoggedIn = Boolean(window.NakhraAPI && typeof NakhraAPI.isLoggedIn === "function" && NakhraAPI.isLoggedIn());
      if (!isLoggedIn) {
        container.innerHTML = `
          <div class="bg-gray-50 rounded-2xl p-8 text-center border border-pink-100">
            <div class="text-4xl mb-3">🔒</div>
            <div class="text-sm font-extrabold text-gray-900">Please login to see your orders</div>
            <p class="text-xs text-gray-500 mt-1.5">Sign in to your Nakhra Jaipur account to view your placed orders and live delivery tracking.</p>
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

      if (state.orders.length === 0) {
        container.innerHTML = `
          <div class="bg-gray-50 rounded-xl p-8 text-center border border-gray-200">
            <div class="text-3xl mb-2">📦</div>
            <div class="text-sm font-bold text-gray-800">No Orders Placed Yet</div>
            <p class="text-xs text-gray-500 mt-1">Add your favorite Jaipur kurtas, sarees, or lehengas to the Bag and place an order to see live tracking here.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = state.orders.map(ord => `
        <div class="border border-gray-200 rounded-xl p-4 bg-white space-y-3 shadow-2xs text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-100">
            <div>
              <span class="font-extrabold text-gray-900">Order ID: #${ord.orderId}</span>
              <span class="text-gray-400 ml-2">• ${ord.date}</span>
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
              🚚 ${ord.status}
            </span>
          </div>
          <div class="space-y-2">
            ${ord.items.map(it => `
              <div class="flex items-center gap-3">
                <img src="${it.image}" alt="${it.title}" class="w-12 h-14 object-cover rounded-lg" />
                <div class="flex-1">
                  <div class="font-bold text-gray-900">${it.title}</div>
                  <div class="text-gray-500">Size: ${it.size} • Qty: ${it.qty} • ₹${it.price.toLocaleString('en-IN')}</div>
                </div>
              </div>
            `).join("")}
          </div>
          ${ord.awb_code || ord.shipment_id ? `
            <div class="px-3 py-2 rounded-lg bg-indigo-50/70 border border-indigo-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div class="text-indigo-950">
                <span class="font-bold">🚚 ${ord.courier_name || 'Shiprocket Partner'}</span>
                ${ord.awb_code ? `<span class="ml-2 font-mono text-indigo-700">AWB: ${ord.awb_code}</span>` : `<span class="ml-2 text-indigo-700">Shipment #${ord.shipment_id}</span>`}
                ${ord.shipping_status ? `<div class="text-[10px] text-indigo-700 mt-0.5">Live Status: <strong>${ord.shipping_status}</strong></div>` : ''}
              </div>
              <div class="flex items-center gap-2">
                <button type="button" onclick="refreshOrderTracking('${ord.orderId}', this)" class="px-2.5 py-1 rounded bg-white border border-indigo-200 text-indigo-700 font-bold hover:bg-indigo-100 cursor-pointer">
                  Refresh Status
                </button>
                ${ord.tracking_url ? `<a href="${ord.tracking_url}" target="_blank" class="px-2.5 py-1 rounded bg-[#ff3f6c] text-white font-bold hover:brightness-105">Track Live ↗</a>` : ''}
              </div>
            </div>
          ` : ''}
          <div class="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-600">
            <div><strong>Deliver To:</strong> ${ord.customer}, ${ord.address}</div>
            <div><strong>Total: ₹${ord.totalPaid.toLocaleString('en-IN')}</strong> (${ord.payMode})</div>
          </div>
        </div>
      `).join("");
    }

    async function refreshOrderTracking(orderId, btnEl) {
      if (!window.NakhraAPI || typeof NakhraAPI.trackOrderShipment !== "function") return;
      if (btnEl) {
        btnEl.disabled = true;
        btnEl.textContent = "Checking...";
      }
      try {
        const res = await NakhraAPI.trackOrderShipment(orderId);
        const ord = state.orders.find(o => o.orderId === orderId);
        if (ord && res) {
          ord.shipping_status = res.status || ord.shipping_status;
          ord.awb_code = res.awb_code || ord.awb_code;
          ord.courier_name = res.courier_name || ord.courier_name;
          ord.tracking_url = res.tracking_url || ord.tracking_url;
        }
        renderOrdersModal();
        showToast(res.status ? `Order #${orderId}: ${res.status}` : "Tracking status updated.", "SHIPROCKET");
      } catch (err) {
        showToast(err.message || "Could not refresh live tracking", "TRACKING");
      } finally {
        if (btnEl) {
          btnEl.disabled = false;
          btnEl.textContent = "Refresh Status";
        }
      }
    }

window.CartCheckoutModule = { addToCart, updateCartQty, changeCartItemSize, removeCartItem, moveCartItemToWishlist, applyCouponQuick, applyCouponFromInput, toggleArtisanDonation, toggleGiftWrap, calculateCartTotals, openCartDrawer, closeCartDrawer, renderCartDrawer, openCheckoutModal, closeCheckoutModal, goToCheckoutStep, toggleBillingSameAsShipping, checkCheckoutShiprocketPincode, openShiprocketOrderPopup, closeShiprocketOrderPopup, submitOrderCheckout, loadOrdersFromApi, openOrdersModal, closeOrdersModal, renderOrdersModal, refreshOrderTracking };
