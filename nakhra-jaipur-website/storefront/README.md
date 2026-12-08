# Nakhra Jaipur — Modular E-Commerce Project Structure

This project is organized into independent feature modules so you can easily update products, pricing, wishlist logic, or cart/checkout rules without touching the rest of the codebase:

```text
nakhra_jaipur_modular/
├── index.html                    # Main customer storefront HTML & modal containers
├── admin/                        # Dedicated Admin Panel Control Website
│   ├── index.html                # Admin Control Center dashboard UI
│   ├── css/
│   │   └── admin.css             # Admin dashboard styles & animations
│   └── js/
│       ├── admin-data-bridge.js  # Centralized localStorage sync & broadcast bridge
│       └── admin-app.js          # Admin dashboard controller (CRUD, banners, orders)
├── css/
│   └── styles.css                # Storefront custom theme styles, animations & scrollbars
├── js/
│   ├── data-catalog.js           # Module 1: Products list, prices, sizes, specs, coupons & storage sync
│   ├── state-store.js            # Module 2: Central state store, filter engine & toast notifications
│   ├── catalog-module.js         # Module 3: Product catalog grid, card size selector & sidebar filters
│   ├── wishlist-module.js        # Module 4: Wishlist toggle, drawer & move-to-bag actions
│   ├── product-detail-module.js  # Module 5: Myntra/Meesho product detail modal, zoom, pincode & reviews
│   ├── cart-checkout-module.js   # Module 6: Shopping bag drawer, price calculation, coupons, checkout & orders
│   ├── app-init.js               # Module 7: Craft guide modal & app bootstrapper
│   └── promotions-module.js      # Module 8: Active campaign name, top announcement ticker & hero copy
└── assets/
    └── images/                   # Studio product photography (jp-101 to jp-108)
```

## Admin Panel Features
- **Products Catalog Manager**: Full CRUD (Add, Edit, Delete) for products including titles, prices, MRP, UPI discounts, images, sizes, colors, and detailed fabric specifications.
- **Promotions & Banners**: Configure top announcement ticker, hero titles, trust badges, and special UPI offer discounts.
- **Coupons & Discounts**: Create, edit, and delete discount codes (e.g. `JAIPUR20`, `MEESHODEAL`, `FIRSTBUY`).
- **Customer Orders Tracking**: Real-time view of customer orders placed on the storefront with status updates (Packed, In Transit, Out for Delivery, Delivered).
- **Live Sync & Backup**: Changes made in the Admin Panel instantly reflect on the live storefront across browser tabs via shared localStorage event broadcasting, plus full JSON backup export & restore.
# nakhrajaipur
