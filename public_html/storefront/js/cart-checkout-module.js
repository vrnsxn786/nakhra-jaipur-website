/**
 * MODULE 6: Shopping Bag, Coupons, Checkout & Order Tracking Module (js/cart-checkout-module.js)
 * Handles Add to Bag, quantity/size updates, coupon discounts, Myntra price breakdown, checkout, and order tracking.
 */
// CART / BAG DRAWER & PRICE CALCULATION FUNCTIONS
    function addToCart(productId, size, color, openBagImmediately) {
      const product = PRODUCTS.find(p => p.id === productId);
      if (!product) return;
      const chosenSize = size || product.sizes[0];
      const chosenColor = color || product.colors[0].name;

      const existing = state.cart.find(item => item.productId === productId && item.size === chosenSize);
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
      item.qty += delta;
      if (item.qty <= 0) {
        state.cart.splice(index, 1);
      }
      updateHeaderBadges();
      renderCatalog();
      if (state.activeModalProductId) renderProductDetailModal();
      renderCartDrawer();
    }

    function changeCartItemSize(index, newSize) {
      const item = state.cart[index];
      if (!item) return;
      item.size = newSize;
      renderCartDrawer();
      renderCatalog();
    }

    function removeCartItem(index) {
      state.cart.splice(index, 1);
      updateHeaderBadges();
      renderCatalog();
      if (state.activeModalProductId) renderProductDetailModal();
      renderCartDrawer();
      showToast("Item removed from Shopping Bag", "BAG");
    }

    function moveCartItemToWishlist(index) {
      const item = state.cart[index];
      if (!item) return;
      if (!state.wishlist.includes(item.productId)) {
        state.wishlist.push(item.productId);
      }
      state.cart.splice(index, 1);
      updateHeaderBadges();
      renderCatalog();
      renderCartDrawer();
      showToast("Item moved from Bag to your Wishlist ❤️", "WISHLIST");
    }

    function applyCouponQuick(code) {
      const clean = (code || "").trim().toUpperCase();
      if (!COUPONS[clean]) {
        showToast("Invalid coupon code. Try JAIPUR20, MEESHODEAL, or FIRSTBUY", "COUPON");
        return;
      }
      state.appliedCoupon = clean;
      renderCartDrawer();
      if (state.activeModalProductId) renderProductDetailModal();
      showToast(`Coupon ${clean} applied! (${COUPONS[clean].desc})`, "COUPON APPLIED");
    }

    function applyCouponFromInput() {
      const inp = document.getElementById("bag-coupon-input");
      if (!inp) return;
      applyCouponQuick(inp.value);
    }

    function toggleArtisanDonation(checked) {
      state.artisanFundDonation = Boolean(checked);
      renderCartDrawer();
    }

    function toggleGiftWrap(checked) {
      state.giftWrap = Boolean(checked);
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
      const couponObj = COUPONS[state.appliedCoupon];
      if (couponObj && totalSelling >= couponObj.minOrder) {
        if (couponObj.type === "percent") {
          couponDiscount = Math.round((totalSelling * couponObj.value) / 100);
        } else {
          couponDiscount = couponObj.value;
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
          <span class="font-bold">Free COD</span>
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
                class="px-2 py-1 rounded text-[10px] font-bold border ${
                  state.appliedCoupon === c.code
                    ? 'bg-pink-50 border-[#ff3f6c] text-[#ff3f6c]'
                    : 'bg-gray-50 border-gray-200 text-gray-600'
                }"
              >${c.code}</button>
            `).join('')}
          </div>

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
            <span class="text-emerald-700 font-semibold">-₹${totals.couponDiscount.toLocaleString('en-IN')}</span>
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
      closeCartDrawer();
      const amtEl = document.getElementById("checkout-payable-amt");
      if (amtEl) amtEl.textContent = `₹${totals.finalPayable.toLocaleString('en-IN')}`;
      const modal = document.getElementById("checkout-modal");
      if (modal) modal.classList.remove("hidden");
    }

    function closeCheckoutModal() {
      const modal = document.getElementById("checkout-modal");
      if (modal) modal.classList.add("hidden");
    }

    async function submitOrderCheckout(event) {
      event.preventDefault();
      const totals = calculateCartTotals();
      if (totals.totalItems === 0) return;

      const name = document.getElementById("chk-name")?.value || "Valued Customer";
      const phone = document.getElementById("chk-phone")?.value || "";
      const city = document.getElementById("chk-city")?.value || "India";
      const address = document.getElementById("chk-address")?.value || "";
      const pincode = document.getElementById("chk-pincode")?.value || "122002";
      const payRadio = document.querySelector('input[name="pay-mode"]:checked');
      const payMode = payRadio ? payRadio.value : "UPI";
      const promoCode = state.appliedCoupon || "";

      const apiItems = state.cart.map(item => ({
        product_id: item.productId,
        quantity: item.qty,
        size: item.size || "Free Size"
      }));

      let savedOrder;
      try {
        const apiOrder = await NakhraAPI.placeOrder({
          customer_name: name,
          customer_email: "",
          customer_phone: phone,
          shipping_address: address,
          city,
          pincode,
          payment_method: payMode,
          promo_code: promoCode,
          items: apiItems
        });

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
          date: "Placed Today, " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          customer: name,
          phone,
          address: `${address}, ${city} - ${pincode}`,
          payMode,
          totalPaid: Number(apiOrder.total ?? totals.finalPayable),
          totalSaved: totals.totalSaved,
          status: "Pending",
          items: itemsCopy
        };
      } catch (error) {
        console.error("Order API failed:", error);
        showToast(error.message || "Order save failed. Please try again.", "ORDER NOT SAVED");
        return;
      }

      state.orders.unshift(savedOrder);
      try {
        const storedOrders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || "[]");
        storedOrders.unshift(savedOrder);
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(storedOrders));
      } catch (e) {
        console.error("Failed to save order to storage:", e);
      }

      state.cart = [];
      updateHeaderBadges();
      renderCatalog();
      closeCheckoutModal();
      openOrdersModal();
      showToast(`Order ${savedOrder.orderId} confirmed and saved!`, "ORDER CONFIRMED");
    }

    function openOrdersModal() {
      // Reload orders from localStorage to catch admin status updates
      try {
        const storedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
        if (storedOrders) {
          state.orders = JSON.parse(storedOrders);
        }
      } catch (e) {}
      renderOrdersModal();
      const modal = document.getElementById("orders-modal");
      if (modal) modal.classList.remove("hidden");
    }

    function closeOrdersModal() {
      const modal = document.getElementById("orders-modal");
      if (modal) modal.classList.add("hidden");
    }

    function renderOrdersModal() {
      const container = document.getElementById("orders-modal-content");
      if (!container) return;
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
          <div class="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-600">
            <div><strong>Deliver To:</strong> ${ord.customer}, ${ord.address}</div>
            <div><strong>Total: ₹${ord.totalPaid.toLocaleString('en-IN')}</strong> (${ord.payMode})</div>
          </div>
        </div>
      `).join("");
    }

window.CartCheckoutModule = { addToCart, updateCartQty, changeCartItemSize, removeCartItem, moveCartItemToWishlist, applyCouponQuick, applyCouponFromInput, toggleArtisanDonation, toggleGiftWrap, calculateCartTotals, openCartDrawer, closeCartDrawer, renderCartDrawer, openCheckoutModal, closeCheckoutModal, submitOrderCheckout, openOrdersModal, closeOrdersModal, renderOrdersModal };
