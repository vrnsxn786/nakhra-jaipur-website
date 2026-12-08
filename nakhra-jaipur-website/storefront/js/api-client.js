// Connected to the Nakhra Jaipur storefront API
const API_BASE = window.NAKHRA_API_BASE || (() => {
    const { protocol, hostname, origin, pathname } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1' || protocol === 'file:') {
        if (pathname.includes('/nakhra-jaipur-website/')) {
            return `${origin}${pathname.replace(/\/nakhra-jaipur-website\/.*$/, '/nakhra-jaipur-admin/api')}`;
        }
        return 'http://localhost/nakhrajaipur/nakhra-jaipur-admin/api';
    }
    return 'https://admin.nakhrajaipur.in/api';
})();
window.NAKHRA_API_BASE = API_BASE;

window.NakhraAPI = {
    baseUrl: API_BASE,
    getUserToken() {
        try {
            return localStorage.getItem('nj_user_token') || '';
        } catch (e) {
            return '';
        }
    },
    getUser() {
        try {
            const raw = localStorage.getItem('nj_user');
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    },
    isLoggedIn() {
        return Boolean(this.getUserToken() && this.getUser());
    },
    setUserSession(token, user) {
        try {
            if (token) localStorage.setItem('nj_user_token', token);
            if (user) localStorage.setItem('nj_user', JSON.stringify(user));
        } catch (e) {}
    },
    clearUserSession() {
        try {
            localStorage.removeItem('nj_user_token');
            localStorage.removeItem('nj_user');
        } catch (e) {}
    },
    getGuestWishlistClientId() {
        const storageKey = 'NAKHRA_WISHLIST_CLIENT_ID';
        try {
            let clientId = localStorage.getItem(storageKey);
            if (!clientId) {
                clientId = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
                    ? `wl-${crypto.randomUUID()}`
                    : `wl-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
                localStorage.setItem(storageKey, clientId);
            }
            return clientId;
        } catch (e) {
            if (!window.__nakhraWishlistClientId) {
                window.__nakhraWishlistClientId = `wl-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
            }
            return window.__nakhraWishlistClientId;
        }
    },
    getWishlistClientId() {
        const user = this.getUser();
        if (user && user.id && this.getUserToken()) {
            return `user:${user.id}`;
        }
        return this.getGuestWishlistClientId();
    },
    async request(endpoint, options = {}) {
        const headers = { ...(options.headers || {}) };
        if (!(options.body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }
        const token = this.getUserToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401 && endpoint === '/users/me') {
            this.clearUserSession();
        }
        if (!res.ok) throw new Error(data.error || 'API Request Failed');
        return data;
    },

    // Customer Auth Endpoints
    async userRegister(payload) {
        const res = await NakhraAPI.request('/users/register', {
            method: 'POST',
            body: JSON.stringify({
                ...payload,
                guest_client_id: NakhraAPI.getGuestWishlistClientId()
            })
        });
        if (res && res.token && res.user) {
            NakhraAPI.setUserSession(res.token, res.user);
        }
        return res;
    },
    async userLogin(identifier, password) {
        const res = await NakhraAPI.request('/users/login', {
            method: 'POST',
            body: JSON.stringify({
                identifier,
                password,
                guest_client_id: NakhraAPI.getGuestWishlistClientId()
            })
        });
        if (res && res.token && res.user) {
            NakhraAPI.setUserSession(res.token, res.user);
        }
        return res;
    },
    verifyUserSession: () => NakhraAPI.request('/users/me'),
    updateUserProfile: (payload) => NakhraAPI.request('/users/me', {
        method: 'PUT',
        body: JSON.stringify(payload)
    }),
    changeUserPassword: (payload) => NakhraAPI.request('/users/change-password', {
        method: 'POST',
        body: JSON.stringify(payload)
    }),
    getUserOrders: () => NakhraAPI.request('/users/orders'),
    userResetPassword: (payload) => NakhraAPI.request('/users/forgot-password', {
        method: 'POST',
        body: JSON.stringify(payload)
    }),
    clearLoggedOutUserData() {
        try {
            localStorage.removeItem('NAKHRA_CART_STATE');
            localStorage.removeItem('NAKHRA_WISHLIST');
            localStorage.removeItem('NAKHRA_WISHLIST_GUEST');
            const toRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && (k.startsWith('NAKHRA_WISHLIST_USER_') || k.startsWith('NAKHRA_ORDERS_USER_'))) {
                    toRemove.push(k);
                }
            }
            toRemove.forEach((k) => localStorage.removeItem(k));
        } catch (e) {}
    },
    async userLogout() {
        try {
            await NakhraAPI.request('/users/logout', { method: 'POST' });
        } catch (e) {}
        NakhraAPI.clearUserSession();
        NakhraAPI.clearLoggedOutUserData();
    },

    getProducts: (params = '') => NakhraAPI.request(`/products${params}`),
    getProduct: (id) => NakhraAPI.request(`/products/${encodeURIComponent(id)}`),
    submitProductReview: (productId, payload) => NakhraAPI.request(`/products/${encodeURIComponent(productId)}/reviews`, {
        method: 'POST',
        body: JSON.stringify(payload)
    }),
    markProductReviewHelpful: (productId, reviewIndex) => NakhraAPI.request(`/products/${encodeURIComponent(productId)}/reviews/helpful`, {
        method: 'POST',
        body: JSON.stringify({ reviewIndex })
    }),
    getWishlist: () => {
        const clientId = encodeURIComponent(NakhraAPI.getWishlistClientId());
        return NakhraAPI.request(`/wishlist?client_id=${clientId}`);
    },
    addToWishlist: (productId) => NakhraAPI.request('/wishlist', {
        method: 'POST',
        body: JSON.stringify({
            client_id: NakhraAPI.getWishlistClientId(),
            product_id: productId
        })
    }),
    removeFromWishlist: (productId) => {
        const clientId = encodeURIComponent(NakhraAPI.getWishlistClientId());
        return NakhraAPI.request(`/wishlist/${encodeURIComponent(productId)}?client_id=${clientId}`, {
            method: 'DELETE'
        });
    },
    validatePromo: (code, subtotal) => NakhraAPI.request('/promotions/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal })
    }),
    placeOrder: (orderPayload) => NakhraAPI.request('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload)
    }),
    checkServiceability: (pincode, cod = 1, weight = 0.5) => {
        const qs = new URLSearchParams({ pincode, cod: String(cod), weight: String(weight) });
        return NakhraAPI.request(`/shipping/serviceability?${qs.toString()}`);
    },
    trackOrderShipment: (orderId) => NakhraAPI.request(`/orders/${encodeURIComponent(orderId)}/track`)
};