/**
 * NAKHRA JAIPUR ADMIN CONTROLLER
 * Full management interface for Products, Promotions, Coupons, Orders, and Settings.
 */

// Active Admin State
let currentTab = "overview";
let editingProductId = null;
let productSearchQuery = "";
let productCategoryFilter = "ALL";

// Preset local images for easy selection in product editor
const PRESET_IMAGES = [
  { label: "Sanganeri King Bedsheet", path: "assets/images/jp-109-sanganeri-bedsheet.jpg" },
  { label: "Botanical Floral Bedsheet", path: "assets/images/jp-110-sanganeri-bedsheet.jpg" },
  { label: "Sanganeri Anarkali", path: "assets/images/jp-101-sanganeri-anarkali.jpg" },
  { label: "Bandhani Silk Saree", path: "assets/images/jp-102-bandhani-saree.jpg" },
  { label: "Bagru Indigo Kurta", path: "assets/images/jp-103-bagru-indigo-kurta.jpg" },
  { label: "Leheriya Suit Set", path: "assets/images/jp-104-leheriya-suit.jpg" },
  { label: "Quilted Cotton Jacket", path: "assets/images/jp-105-quilted-jacket.jpg" },
  { label: "Zardozi Lehenga Set", path: "assets/images/jp-106-bridal-lehenga.jpg" },
  { label: "Mulmul Co-ord Set", path: "assets/images/jp-107-mulmul-coord.jpg" },
  { label: "Angrakha Men's Kurta", path: "assets/images/jp-108-angrakha-kurta.jpg" }
];

// Initialize on DOM load
document.body.style.display = "none";

async function requireAdminLogin() {
  const existingToken = localStorage.getItem("nj_admin_token");
  if (existingToken) {
    try {
      await NakhraAPI.getOrders();
      document.body.style.display = "";
      return true;
    } catch (error) {
      localStorage.removeItem("nj_admin_token");
    }
  }
  const username = window.prompt("Admin username:");
  const password = window.prompt("Admin password:");
  if (!username || !password) {
    alert("Admin login is required to continue.");
    return false;
  }
  try {
    await NakhraAPI.adminLogin(username, password);
    document.body.style.display = "";
    return true;
  } catch (error) {
    alert("Admin login failed. Please try again.");
    return false;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!(await requireAdminLogin())) return;
  renderNavigation();
  switchTab("overview");
  renderLiveSyncStatus();

  // Listen for storage events (e.g., when an order is placed on storefront tab)
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEYS.ORDERS) {
      renderOrdersTab();
      renderOverviewTab();
      showAdminToast("New customer order received from Storefront! 🛍️", "ORDER");
    } else if (e.key === STORAGE_KEYS.PRODUCTS) {
      if (currentTab === "products") renderProductsTab();
      renderOverviewTab();
    }
  });
});

// Toast notification for admin actions
function showAdminToast(message, type = "SUCCESS") {
  const container = document.getElementById("admin-toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "flex items-center gap-3 bg-gray-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-gray-700 text-xs transition-all duration-300 transform translate-y-0";
  const badgeColor = type === "SUCCESS" ? "bg-emerald-500" : (type === "ORDER" ? "bg-[#ff3f6c]" : "bg-amber-500");
  toast.innerHTML = `
    <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${badgeColor} text-white">${type}</span>
    <span class="font-medium">${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    setTimeout(() => toast.remove(), 250);
  }, 2800);
}

// Navigation & Tab Switching
function switchTab(tabId) {
  currentTab = tabId;
  const tabs = ["overview", "products", "promotions", "coupons", "orders", "settings"];
  
  tabs.forEach(t => {
    const btn = document.getElementById(`nav-btn-${t}`);
    const section = document.getElementById(`tab-content-${t}`);
    if (btn) {
      if (t === tabId) {
        btn.classList.add("bg-[#ff3f6c]/10", "text-[#ff3f6c]", "font-bold");
        btn.classList.remove("text-gray-600", "font-medium");
      } else {
        btn.classList.remove("bg-[#ff3f6c]/10", "text-[#ff3f6c]", "font-bold");
        btn.classList.add("text-gray-600", "font-medium");
      }
    }
    if (section) {
      if (t === tabId) {
        section.classList.remove("hidden");
      } else {
        section.classList.add("hidden");
      }
    }
  });

  // Render content of selected tab
  if (tabId === "overview") renderOverviewTab();
  else if (tabId === "products") renderProductsTab();
  else if (tabId === "promotions") renderPromotionsTab();
  else if (tabId === "coupons") renderCouponsTab();
  else if (tabId === "orders") renderOrdersTab();
  else if (tabId === "settings") renderSettingsTab();
}

function renderNavigation() {
  const container = document.getElementById("admin-sidebar-nav");
  if (!container) return;
  const navItems = [
    { id: "overview", label: "Dashboard Overview", icon: "📊" },
    { id: "products", label: "Products Catalog", icon: "👗" },
    { id: "promotions", label: "Promotions & Banners", icon: "📢" },
    { id: "coupons", label: "Coupons & Discounts", icon: "🎟️" },
    { id: "orders", label: "Customer Orders", icon: "📦" },
    { id: "settings", label: "Store Settings & Sync", icon: "⚙️" }
  ];

  container.innerHTML = navItems.map(item => `
    <button
      type="button"
      id="nav-btn-${item.id}"
      onclick="switchTab('${item.id}')"
      class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-medium transition-all hover:bg-gray-100"
    >
      <span class="text-base">${item.icon}</span>
      <span>${item.label}</span>
    </button>
  `).join("");
}

function renderLiveSyncStatus() {
  const statusEl = document.getElementById("live-sync-indicator");
  if (statusEl) {
    statusEl.innerHTML = `
      <div class="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
        <span class="w-2 h-2 rounded-full bg-emerald-500 sync-pulse"></span>
        <span>Live Connected to Storefront</span>
      </div>
    `;
  }
}

// -------------------------------------------------------------
// TAB 1: OVERVIEW & ANALYTICS
// -------------------------------------------------------------
function renderOverviewTab() {
  const products = AdminDataBridge.getProducts();
  const orders = AdminDataBridge.getOrders();
  const coupons = AdminDataBridge.getCoupons();
  const promotions = AdminDataBridge.getPromotions();

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalPaid || 0), 0);
  const activeCouponsCount = Object.keys(coupons).length;

  const statsContainer = document.getElementById("overview-metrics-cards");
  if (statsContainer) {
    statsContainer.innerHTML = `
      <div class="admin-card p-4 flex items-center justify-between">
        <div>
          <div class="text-xs text-gray-500 font-semibold uppercase">Total Products</div>
          <div class="text-2xl font-extrabold text-gray-900 mt-1">${products.length}</div>
          <div class="text-[11px] text-emerald-600 font-medium mt-0.5">8 Authentic Crafts</div>
        </div>
        <div class="w-12 h-12 rounded-xl bg-pink-50 text-[#ff3f6c] flex items-center justify-center text-xl font-bold">👗</div>
      </div>

      <div class="admin-card p-4 flex items-center justify-between">
        <div>
          <div class="text-xs text-gray-500 font-semibold uppercase">Store Orders</div>
          <div class="text-2xl font-extrabold text-gray-900 mt-1">${orders.length}</div>
          <div class="text-[11px] text-gray-500 font-medium mt-0.5">${orders.filter(o => o.status.includes('Packed')).length} Pending Dispatch</div>
        </div>
        <div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl font-bold">📦</div>
      </div>

      <div class="admin-card p-4 flex items-center justify-between">
        <div>
          <div class="text-xs text-gray-500 font-semibold uppercase">Total Revenue</div>
          <div class="text-2xl font-extrabold text-gray-900 mt-1">₹${totalRevenue.toLocaleString('en-IN')}</div>
          <div class="text-[11px] text-emerald-600 font-medium mt-0.5">Average Order: ₹${orders.length ? Math.round(totalRevenue / orders.length) : 0}</div>
        </div>
        <div class="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-xl font-bold">💰</div>
      </div>

      <div class="admin-card p-4 flex items-center justify-between">
        <div>
          <div class="text-xs text-gray-500 font-semibold uppercase">Active Promotions</div>
          <div class="text-2xl font-extrabold text-gray-900 mt-1">${promotions.tickerEnabled ? 'Active' : 'Paused'}</div>
          <div class="text-[11px] text-pink-600 font-medium mt-0.5">${activeCouponsCount} Promo Codes Live</div>
        </div>
        <div class="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center text-xl font-bold">📢</div>
      </div>
    `;
  }

  // Quick Action Buttons
  const quickActionsContainer = document.getElementById("overview-quick-actions");
  if (quickActionsContainer) {
    quickActionsContainer.innerHTML = `
      <div class="admin-card p-5">
        <h3 class="text-sm font-bold text-gray-900 mb-3">⚡ Quick Store Actions</h3>
        <div class="flex flex-wrap gap-2.5">
          <button onclick="openProductModalForAdd()" class="px-3.5 py-2 rounded-xl bg-[#ff3f6c] text-white text-xs font-bold hover:bg-[#e0355c] transition-colors flex items-center gap-1.5">
            <span>+</span> Add New Product
          </button>
          <button onclick="switchTab('promotions')" class="px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors">
            📢 Edit Top Ticker &amp; Banners
          </button>
          <button onclick="switchTab('coupons')" class="px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors">
            🎟️ Create Discount Coupon
          </button>
          <a href="../index.html" target="_blank" class="px-3.5 py-2 rounded-xl bg-rose-50 text-[#ff3f6c] border border-pink-200 text-xs font-bold hover:bg-pink-100 transition-colors flex items-center gap-1">
            <span>👁️</span> Preview Live Website
          </a>
        </div>
      </div>
    `;
  }

  // Recent Orders Preview
  const recentOrdersContainer = document.getElementById("overview-recent-orders");
  if (recentOrdersContainer) {
    if (orders.length === 0) {
      recentOrdersContainer.innerHTML = `
        <div class="p-8 text-center text-gray-400 text-xs">No customer orders placed yet. Place an order on the storefront to test live tracking!</div>
      `;
    } else {
      recentOrdersContainer.innerHTML = `
        <div class="overflow-x-auto">
          <table class="w-full admin-table text-left">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total Paid</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${orders.slice(0, 5).map(o => `
                <tr>
                  <td class="font-bold text-gray-900">#${o.orderId}</td>
                  <td>
                    <div class="font-bold text-gray-900">${o.customer}</div>
                    <div class="text-[11px] text-gray-500">${o.city} (${o.pincode})</div>
                  </td>
                  <td>${o.items.length} item(s)</td>
                  <td class="font-extrabold text-[#ff3f6c]">₹${o.totalPaid.toLocaleString('en-IN')} <span class="text-[10px] text-gray-400">(${o.payMode})</span></td>
                  <td>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">${o.status}</span>
                  </td>
                  <td>
                    <button onclick="switchTab('orders')" class="text-xs text-[#ff3f6c] font-bold hover:underline">Manage →</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    }
  }
}

// -------------------------------------------------------------
// TAB 2: PRODUCTS CATALOG MANAGER (CRUD)
// -------------------------------------------------------------
function renderProductsTab() {
  const products = AdminDataBridge.getProducts();

  let filtered = products.filter(p => {
    if (productCategoryFilter !== "ALL" && p.category !== productCategoryFilter) return false;
    if (productSearchQuery.trim() !== "") {
      const q = productSearchQuery.toLowerCase();
      const match = `${p.id} ${p.title} ${p.brand} ${p.craft} ${p.category}`.toLowerCase();
      if (!match.includes(q)) return false;
    }
    return true;
  });

  const countEl = document.getElementById("products-catalog-count");
  if (countEl) countEl.textContent = `${filtered.length} of ${products.length} Products`;

  const container = document.getElementById("products-table-body");
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-8 text-gray-400 text-xs">No products found matching filters.</td>
      </tr>
    `;
    return;
  }

  container.innerHTML = filtered.map(p => {
    // Resolve image path relative to admin root
    const imgSrc = p.image.startsWith("http") ? p.image : `../${p.image}`;
    return `
      <tr class="transition-colors hover:bg-pink-50/40">
        <td class="w-16">
          <div class="w-12 h-16 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
            <img src="${imgSrc}" alt="${p.shortTitle}" class="w-full h-full object-cover" onerror="this.src='https://placehold.co/100x140?text=No+Image'" />
          </div>
        </td>
        <td class="max-w-xs">
          <div class="font-extrabold text-gray-900 text-xs">${p.brand}</div>
          <div class="text-[11px] text-gray-700 font-medium truncate" title="${p.title}">${p.shortTitle || p.title}</div>
          <div class="flex items-center gap-1.5 mt-1">
            <span class="text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-50 text-[#ff3f6c] border border-pink-200">${p.craft}</span>
            <span class="text-[10px] text-gray-400">ID: ${p.id}</span>
          </div>
        </td>
        <td>
          <span class="text-xs text-gray-700 font-medium">${p.category}</span>
          <div class="text-[10px] text-gray-400">${p.gender}</div>
        </td>
        <td>
          <div class="font-extrabold text-gray-900 text-xs">₹${p.price.toLocaleString('en-IN')}</div>
          <div class="text-[11px] text-gray-400 line-through">₹${p.mrp.toLocaleString('en-IN')}</div>
          <div class="text-[10px] font-bold text-amber-600">${p.discountPct}% OFF • UPI: ₹${p.upiPrice}</div>
        </td>
        <td>
          <div class="flex items-center gap-1 text-xs font-bold text-gray-800">
            <span>${p.rating}</span>
            <span class="text-amber-500">★</span>
            <span class="text-gray-400 text-[10px]">(${p.ratingCount})</span>
          </div>
          <div class="text-[10px] text-gray-500 mt-0.5">${p.sizes.join(", ")}</div>
        </td>
        <td>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-100 text-[#ff3f6c]">
            ${p.badge || 'Artisan Verified'}
          </span>
        </td>
        <td>
          <div class="flex items-center gap-2">
            <button
              type="button"
              onclick="openProductModalForEdit('${p.id}')"
              class="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-[#ff3f6c] hover:text-white text-gray-700 text-xs font-bold transition-colors"
              title="Edit Product"
            >
              ✏️ Edit
            </button>
            <button
              type="button"
              onclick="confirmDeleteProduct('${p.id}')"
              class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 text-xs font-bold transition-colors"
              title="Delete Product"
            >
              🗑️
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function handleProductSearch(query) {
  productSearchQuery = query;
  renderProductsTab();
}

function handleProductCategoryFilter(category) {
  productCategoryFilter = category;
  renderProductsTab();
}

// Product Add/Edit Modal
function openProductModalForAdd() {
  editingProductId = null;
  document.getElementById("product-modal-title").textContent = "✨ Add New Jaipur Ethnic Product";
  document.getElementById("prod-form-id").value = "jp-" + Math.floor(100 + Math.random() * 900);
  document.getElementById("prod-form-id").readOnly = false;
  document.getElementById("prod-form-brand").value = "Sanganer Heritage Studio";
  document.getElementById("prod-form-title").value = "";
  document.getElementById("prod-form-short-title").value = "";
  document.getElementById("prod-form-category").value = "Women Kurtas & Suits";
  document.getElementById("prod-form-gender").value = "Women";
  document.getElementById("prod-form-craft").value = "Sanganeri Block Print";
  document.getElementById("prod-form-badge").value = "GI Tagged Sanganeri";
  document.getElementById("prod-form-price").value = 1299;
  document.getElementById("prod-form-mrp").value = 3299;
  document.getElementById("prod-form-upi").value = 1249;
  document.getElementById("prod-form-image").value = "assets/images/jp-101-sanganeri-anarkali.jpg";
  document.getElementById("prod-form-sizes").value = "S, M, L, XL, XXL";
  document.getElementById("prod-form-colors").value = "Blush Rose Pink:#f4a7b9, Ivory Marigold:#f5e6c8";
  document.getElementById("prod-form-seller-name").value = "Sanganer Handblock Weavers Co-op, Jaipur";
  document.getElementById("prod-form-seller-rating").value = "4.7";
  document.getElementById("prod-form-fabric").value = "100% Pure Jaipuri 60x60 Cambric & Mulmul Cotton";
  document.getElementById("prod-form-cut").value = "Flared Kalidar Anarkali with Palazzo & 2.25m Dupatta";
  document.getElementById("prod-form-print").value = "Traditional Teakwood Hand-Block Print (Natural Vegetable Dyes)";
  document.getElementById("prod-form-wash").value = "Gentle Hand Wash Separately in Cold Water";
  document.getElementById("prod-form-cluster").value = "Sanganer, Jaipur (Rajasthan)";

  updateImagePreview();
  const modal = document.getElementById("product-edit-modal");
  if (modal) modal.classList.remove("hidden");
}

function openProductModalForEdit(productId) {
  const p = AdminDataBridge.getProduct(productId);
  if (!p) return;
  editingProductId = productId;
  document.getElementById("product-modal-title").textContent = `✏️ Edit Product (${p.id}): ${p.shortTitle}`;
  document.getElementById("prod-form-id").value = p.id;
  document.getElementById("prod-form-id").readOnly = true;
  document.getElementById("prod-form-brand").value = p.brand || "";
  document.getElementById("prod-form-title").value = p.title || "";
  document.getElementById("prod-form-short-title").value = p.shortTitle || "";
  document.getElementById("prod-form-category").value = p.category || "Women Kurtas & Suits";
  document.getElementById("prod-form-gender").value = p.gender || "Women";
  document.getElementById("prod-form-craft").value = p.craft || "Sanganeri Block Print";
  document.getElementById("prod-form-badge").value = p.badge || "";
  document.getElementById("prod-form-price").value = p.price || 0;
  document.getElementById("prod-form-mrp").value = p.mrp || 0;
  document.getElementById("prod-form-upi").value = p.upiPrice || (p.price - 50);
  document.getElementById("prod-form-image").value = p.image || "";
  document.getElementById("prod-form-sizes").value = (p.sizes || []).join(", ");
  
  // Format colors: Name:Hex, Name:Hex
  const colStr = (p.colors || []).map(c => `${c.name}:${c.hex}`).join(", ");
  document.getElementById("prod-form-colors").value = colStr;

  document.getElementById("prod-form-seller-name").value = p.seller?.name || "";
  document.getElementById("prod-form-seller-rating").value = p.seller?.rating || "4.6";

  const specs = p.specs || {};
  document.getElementById("prod-form-fabric").value = specs["Fabric"] || "";
  document.getElementById("prod-form-cut").value = specs["Shape & Cut"] || specs["Craftsmanship"] || "";
  document.getElementById("prod-form-print").value = specs["Print Technique"] || specs["Print / Pattern"] || "";
  document.getElementById("prod-form-wash").value = specs["Wash Care"] || "";
  document.getElementById("prod-form-cluster").value = specs["Origin Cluster"] || "";

  updateImagePreview();
  const modal = document.getElementById("product-edit-modal");
  if (modal) modal.classList.remove("hidden");
}

function closeProductModal() {
  const modal = document.getElementById("product-edit-modal");
  if (modal) modal.classList.add("hidden");
}

function selectPresetImage(path) {
  document.getElementById("prod-form-image").value = path;
  updateImagePreview();
}

function updateImagePreview() {
  const path = document.getElementById("prod-form-image").value.trim();
  const prev = document.getElementById("prod-form-image-preview");
  if (!prev) return;
  const src = path.startsWith("http") ? path : `../${path}`;
  prev.src = src;
}

function autoComputeDiscount() {
  const price = Number(document.getElementById("prod-form-price").value) || 0;
  const mrp = Number(document.getElementById("prod-form-mrp").value) || 0;
  if (mrp > price && price > 0) {
    const pct = Math.round(((mrp - price) / mrp) * 100);
    const discLabel = document.getElementById("prod-form-discount-label");
    if (discLabel) discLabel.textContent = `(${pct}% OFF)`;
  }
}

function handleSaveProductSubmit(e) {
  e.preventDefault();
  const id = document.getElementById("prod-form-id").value.trim();
  const brand = document.getElementById("prod-form-brand").value.trim();
  const title = document.getElementById("prod-form-title").value.trim();
  const shortTitle = document.getElementById("prod-form-short-title").value.trim() || title;
  const category = document.getElementById("prod-form-category").value;
  const gender = document.getElementById("prod-form-gender").value;
  const craft = document.getElementById("prod-form-craft").value;
  const badge = document.getElementById("prod-form-badge").value.trim() || "Artisan Craft";
  const price = Number(document.getElementById("prod-form-price").value) || 999;
  const mrp = Number(document.getElementById("prod-form-mrp").value) || (price * 2);
  const upiPrice = Number(document.getElementById("prod-form-upi").value) || (price - 50);
  const image = document.getElementById("prod-form-image").value.trim();
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  // Sizes parsing
  const rawSizes = document.getElementById("prod-form-sizes").value.split(",").map(s => s.trim()).filter(Boolean);
  const sizes = rawSizes.length > 0 ? rawSizes : ["M", "L", "XL"];

  // Colors parsing "Name:#hex, Name:#hex"
  const rawColors = document.getElementById("prod-form-colors").value.split(",").map(c => c.trim()).filter(Boolean);
  const colors = rawColors.map(c => {
    const parts = c.split(":");
    return {
      name: parts[0]?.trim() || "Authentic Shade",
      hex: parts[1]?.trim() || "#e91e63"
    };
  });
  if (colors.length === 0) {
    colors.push({ name: "Jaipur Rose Pink", hex: "#f4a7b9" });
  }

  // Seller Details
  const seller = {
    name: document.getElementById("prod-form-seller-name").value.trim() || "Jaipur Artisan Cooperative",
    rating: Number(document.getElementById("prod-form-seller-rating").value) || 4.7,
    followers: "12.5k",
    productsSold: "18,000+"
  };

  // Specs Object
  const specs = {
    "Fabric": document.getElementById("prod-form-fabric").value.trim() || "100% Pure Jaipuri Cotton",
    "Shape & Cut": document.getElementById("prod-form-cut").value.trim() || "Comfort Traditional Fit",
    "Print Technique": document.getElementById("prod-form-print").value.trim() || craft,
    "Wash Care": document.getElementById("prod-form-wash").value.trim() || "Gentle Hand Wash Separately in Cold Water",
    "Origin Cluster": document.getElementById("prod-form-cluster").value.trim() || "Jaipur, Rajasthan"
  };

  const productData = {
    id,
    brand,
    title,
    shortTitle,
    category,
    gender,
    craft,
    price,
    mrp,
    discountPct,
    upiPrice,
    image,
    badge,
    sizes,
    colors,
    seller,
    specs,
    rating: 4.7,
    ratingCount: 120,
    fitMetrics: { trueToSize: 92, fabricQuality: 95, colorAccuracy: 94 },
    reviews: [
      { user: "Sunita Rathore (Verified Buyer)", rating: 5, size: sizes[0], date: "Recently", text: "Stunning Jaipur craftsmanship and brilliant fast colors. Highly recommended!", helpful: 14 }
    ]
  };

  if (editingProductId) {
    AdminDataBridge.updateProduct(editingProductId, productData);
    showAdminToast(`Product ${id} updated successfully!`, "SUCCESS");
  } else {
    AdminDataBridge.addProduct(productData);
    showAdminToast(`Product ${id} created & added to Storefront!`, "SUCCESS");
  }

  closeProductModal();
  renderProductsTab();
  renderOverviewTab();
}

function confirmDeleteProduct(id) {
  if (confirm(`Are you sure you want to delete product "${id}" from the storefront?`)) {
    AdminDataBridge.deleteProduct(id);
    showAdminToast(`Product ${id} deleted from catalog`, "DELETED");
    renderProductsTab();
    renderOverviewTab();
  }
}

// -------------------------------------------------------------
// TAB 3: PROMOTIONS & BANNERS MANAGER
// -------------------------------------------------------------
function renderPromotionsTab() {
  const promo = AdminDataBridge.getPromotions();

  document.getElementById("promo-campaign-name").value = promo.promotionName || "Pink City Heritage Mela";
  document.getElementById("promo-ticker-enabled").checked = !!promo.tickerEnabled;
  document.getElementById("promo-ticker-badge").value = promo.tickerBadge || "";
  document.getElementById("promo-ticker-text").value = promo.tickerText || "";
  document.getElementById("promo-ticker-c1").value = promo.tickerCoupon1 || "JAIPUR20";
  document.getElementById("promo-ticker-c2").value = promo.tickerCoupon2 || "MEESHODEAL";

  document.getElementById("promo-hero-badge").value = promo.heroBadge || "";
  document.getElementById("promo-hero-title").value = promo.heroTitle || "";
  document.getElementById("promo-hero-subtitle").value = promo.heroSubtitle || "";

  document.getElementById("promo-trust1-val").value = promo.trustBadge1Title || "7 Days";
  document.getElementById("promo-trust1-lbl").value = promo.trustBadge1Subtitle || "Easy Returns";
  document.getElementById("promo-trust2-val").value = promo.trustBadge2Title || "COD Available";
  document.getElementById("promo-trust2-lbl").value = promo.trustBadge2Subtitle || "Pay on Delivery";
  document.getElementById("promo-trust3-val").value = promo.trustBadge3Title || "Lowest ₹";
  document.getElementById("promo-trust3-lbl").value = promo.trustBadge3Subtitle || "Factory Direct";

  document.getElementById("promo-upi-amount").value = promo.upiDiscountAmount || 50;
  document.getElementById("promo-upi-active").checked = promo.upiOfferActive !== false;
}

function handleSavePromotions(e) {
  e.preventDefault();
  const current = AdminDataBridge.getPromotions();
  const updated = {
    ...current,
    promotionName: document.getElementById("promo-campaign-name").value.trim() || "Pink City Heritage Mela",
    tickerEnabled: document.getElementById("promo-ticker-enabled").checked,
    tickerBadge: document.getElementById("promo-ticker-badge").value.trim(),
    tickerText: document.getElementById("promo-ticker-text").value.trim(),
    tickerCoupon1: document.getElementById("promo-ticker-c1").value.trim(),
    tickerCoupon2: document.getElementById("promo-ticker-c2").value.trim(),
    heroBadge: document.getElementById("promo-hero-badge").value.trim(),
    heroTitle: document.getElementById("promo-hero-title").value.trim(),
    heroSubtitle: document.getElementById("promo-hero-subtitle").value.trim(),
    trustBadge1Title: document.getElementById("promo-trust1-val").value.trim(),
    trustBadge1Subtitle: document.getElementById("promo-trust1-lbl").value.trim(),
    trustBadge2Title: document.getElementById("promo-trust2-val").value.trim(),
    trustBadge2Subtitle: document.getElementById("promo-trust2-lbl").value.trim(),
    trustBadge3Title: document.getElementById("promo-trust3-val").value.trim(),
    trustBadge3Subtitle: document.getElementById("promo-trust3-lbl").value.trim(),
    upiDiscountAmount: Number(document.getElementById("promo-upi-amount").value) || 50,
    upiOfferActive: document.getElementById("promo-upi-active").checked
  };

  AdminDataBridge.savePromotions(updated);
  showAdminToast("Promotions & Banners updated live on Storefront!", "SUCCESS");
}

// -------------------------------------------------------------
// TAB 4: COUPONS & DISCOUNTS MANAGER
// -------------------------------------------------------------
function renderCouponsTab() {
  const coupons = AdminDataBridge.getCoupons();
  const container = document.getElementById("coupons-list-container");
  if (!container) return;

  const entries = Object.entries(coupons);
  if (entries.length === 0) {
    container.innerHTML = `<div class="p-8 text-center text-gray-400 text-xs">No active coupons found. Add one above!</div>`;
    return;
  }

  container.innerHTML = entries.map(([code, c]) => `
    <div class="admin-card p-4 flex flex-col justify-between border-l-4 border-l-[#ff3f6c]">
      <div>
        <div class="flex items-center justify-between gap-2">
          <span class="font-extrabold text-sm tracking-wider text-gray-900 bg-pink-50 text-[#ff3f6c] px-2.5 py-0.5 rounded-lg border border-pink-200">
            ${code}
          </span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${c.active !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}">
            ${c.active !== false ? 'Active' : 'Disabled'}
          </span>
        </div>
        <p class="text-xs text-gray-700 font-medium mt-2">${c.desc}</p>
        <div class="mt-2 text-[11px] text-gray-500 space-y-0.5">
          <div>Benefit: <strong>${c.type === 'percent' ? `${c.value}% OFF` : `Flat ₹${c.value} OFF`}</strong></div>
          <div>Min. Order: <strong>₹${c.minOrder}</strong></div>
        </div>
      </div>
      <div class="mt-3 pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
        <button
          type="button"
          onclick="deleteCouponCode('${code}')"
          class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 text-xs font-bold transition-colors"
        >
          🗑️ Delete
        </button>
      </div>
    </div>
  `).join("");
}

function handleAddCouponSubmit(e) {
  e.preventDefault();
  const code = document.getElementById("coupon-form-code").value.trim().toUpperCase();
  const type = document.getElementById("coupon-form-type").value;
  const value = Number(document.getElementById("coupon-form-val").value) || 10;
  const minOrder = Number(document.getElementById("coupon-form-min").value) || 500;
  const desc = document.getElementById("coupon-form-desc").value.trim() || (type === "percent" ? `${value}% OFF on orders above ₹${minOrder}` : `Flat ₹${value} OFF`);

  if (!code) return;

  AdminDataBridge.addCoupon({
    code,
    type,
    value,
    minOrder,
    desc,
    active: true
  });

  showAdminToast(`Coupon ${code} created & active on Storefront!`, "SUCCESS");
  document.getElementById("coupon-form-code").value = "";
  renderCouponsTab();
}

function deleteCouponCode(code) {
  if (confirm(`Delete coupon code "${code}"?`)) {
    AdminDataBridge.deleteCoupon(code);
    showAdminToast(`Coupon ${code} removed`, "DELETED");
    renderCouponsTab();
  }
}

// -------------------------------------------------------------
// TAB 5: ORDERS MANAGEMENT
// -------------------------------------------------------------
function renderOrdersTab() {
  const orders = AdminDataBridge.getOrders();
  const container = document.getElementById("orders-table-body");
  const countEl = document.getElementById("orders-total-count");
  if (countEl) countEl.textContent = `${orders.length} Placed Orders`;

  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-12 text-gray-400 text-xs">
          No customer orders placed yet. Place an order on the storefront to test live tracking!
        </td>
      </tr>
    `;
    return;
  }

  container.innerHTML = orders.map(ord => {
    return `
      <tr class="align-top hover:bg-pink-50/40 transition-colors">
        <td>
          <div class="font-extrabold text-gray-900 text-xs">#${ord.orderId}</div>
          <div class="text-[10px] text-gray-400 mt-0.5">${ord.date}</div>
          <span class="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold ${ord.payMode === 'UPI' ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'}">
            ${ord.payMode} Payment
          </span>
        </td>
        <td>
          <div class="font-bold text-gray-900 text-xs">${ord.customer}</div>
          <div class="text-[11px] text-gray-500 max-w-xs mt-0.5">${ord.address}</div>
          ${ord.phone ? `<div class="text-[10px] text-gray-400">📞 ${ord.phone}</div>` : ''}
        </td>
        <td>
          <div class="space-y-1.5 max-w-xs">
            ${ord.items.map(it => {
              const src = it.image.startsWith("http") ? it.image : `../${it.image}`;
              return `
                <div class="flex items-center gap-2 text-xs">
                  <img src="${src}" alt="" class="w-7 h-9 object-cover rounded shrink-0 border" onerror="this.src='https://placehold.co/50x70?text=Item'" />
                  <div class="truncate">
                    <span class="font-semibold text-gray-900">${it.title}</span>
                    <span class="text-gray-500 text-[11px]"> (Size: ${it.size}, Qty: ${it.qty})</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </td>
        <td>
          <div class="font-extrabold text-gray-900 text-xs">₹${ord.totalPaid.toLocaleString('en-IN')}</div>
          ${ord.totalSaved ? `<div class="text-[10px] text-emerald-600 font-bold">Saved ₹${ord.totalSaved}</div>` : ''}
        </td>
        <td>
          <select
            onchange="handleOrderStatusChange('${ord.orderId}', this.value)"
            class="text-xs font-semibold px-2 py-1.5 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-[#ff3f6c]"
          >
            <option value="Packed at Sanganer Hub, Jaipur — Ready for Dispatch" ${ord.status.includes('Packed') ? 'selected' : ''}>📦 Packed at Jaipur Hub</option>
            <option value="Dispatched with Delhivery Air — In Transit" ${ord.status.includes('Transit') ? 'selected' : ''}>✈️ In Transit (Delhivery)</option>
            <option value="Out for Delivery — Arriving Today" ${ord.status.includes('Out for Delivery') ? 'selected' : ''}>🚚 Out for Delivery</option>
            <option value="Delivered to Customer — Signature Verified" ${ord.status.includes('Delivered') ? 'selected' : ''}>✅ Delivered</option>
            <option value="Order Cancelled &amp; Refunded" ${ord.status.includes('Cancelled') ? 'selected' : ''}>❌ Cancelled</option>
          </select>
        </td>
        <td>
          <button
            type="button"
            onclick="deleteOrderRecord('${ord.orderId}')"
            class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 text-xs font-bold transition-colors"
            title="Delete test order"
          >
            🗑️
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

function handleOrderStatusChange(orderId, newStatus) {
  AdminDataBridge.updateOrderStatus(orderId, newStatus);
  showAdminToast(`Order #${orderId} status updated to: ${newStatus}`, "ORDER");
}

function deleteOrderRecord(orderId) {
  if (confirm(`Delete test order #${orderId}?`)) {
    AdminDataBridge.deleteOrder(orderId);
    showAdminToast(`Order #${orderId} deleted`, "DELETED");
    renderOrdersTab();
    renderOverviewTab();
  }
}

// -------------------------------------------------------------
// TAB 6: SETTINGS, BACKUP & STOREFRONT SYNC
// -------------------------------------------------------------
function renderSettingsTab() {
  const settings = AdminDataBridge.getSettings();
  document.getElementById("set-store-name").value = settings.storeName || "NAKHRA JAIPUR";
  document.getElementById("set-store-tagline").value = settings.storeTagline || "";
  document.getElementById("set-support-phone").value = settings.supportPhone || "";
  document.getElementById("set-support-email").value = settings.supportEmail || "";
  document.getElementById("set-store-address").value = settings.storeAddress || "";
}

function handleSaveSettings(e) {
  e.preventDefault();
  const updated = {
    storeName: document.getElementById("set-store-name").value.trim(),
    storeTagline: document.getElementById("set-store-tagline").value.trim(),
    supportPhone: document.getElementById("set-support-phone").value.trim(),
    supportEmail: document.getElementById("set-support-email").value.trim(),
    storeAddress: document.getElementById("set-store-address").value.trim()
  };
  AdminDataBridge.saveSettings(updated);
  showAdminToast("Store Settings updated live!", "SUCCESS");
}

function exportStoreBackup() {
  AdminDataBridge.exportBackupJSON();
  showAdminToast("Backup JSON exported successfully!", "SUCCESS");
}

function importStoreBackup(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const success = AdminDataBridge.importBackupJSON(e.target.result);
    if (success) {
      showAdminToast("Store Catalog & Settings restored from Backup!", "SUCCESS");
      switchTab("overview");
    } else {
      alert("Invalid backup file format. Please upload a valid Nakhra Jaipur backup JSON.");
    }
  };
  reader.readAsText(file);
}

function confirmResetStoreDefaults() {
  if (confirm("⚠️ WARNING: This will reset all Products, Promotions, Coupons, and Orders back to the original demo factory values. Continue?")) {
    AdminDataBridge.resetToDefaults();
    showAdminToast("Store reset to original factory demo data!", "SUCCESS");
    switchTab("overview");
  }
}
