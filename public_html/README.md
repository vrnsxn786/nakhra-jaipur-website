# Nakhra Jaipur - Full-Stack E-Commerce Project

## Folder Structure
```text
nakhra_jaipur_complete/
├── index.php               # Auto-redirects to storefront/
├── database.sql            # MySQL database schema + initial seed data
├── api/                    # PHP 8+ REST API backend
│   ├── .htaccess
│   ├── index.php
│   ├── config/
│   └── controllers/
├── storefront/             # Customer-facing website (with js/api-client.js)
└── admin/                  # Admin dashboard panel (with js/api-client.js)
```

## Setup Instructions
1. Extract `nakhra_jaipur_complete` into your server root (e.g., `C:/xampp/htdocs/nakhra-jaipur/`).
2. Open **phpMyAdmin**, create/import `database.sql`.
3. Update `api/config/database.php` if your MySQL password is not empty.
4. Open `http://localhost/nakhra-jaipur/storefront/` for the website and `http://localhost/nakhra-jaipur/admin/` for the admin panel (Login: `admin` / `admin123`).
