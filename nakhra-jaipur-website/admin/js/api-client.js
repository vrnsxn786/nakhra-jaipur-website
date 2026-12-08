// Connected to Nakhra Jaipur PHP REST API
const API_BASE = 'https://nakhrajaipur.in/api';

window.NakhraAPI = {
    getToken() {
        return localStorage.getItem('nj_admin_token') || '';
    },
    async request(endpoint, options = {}) {
        const headers = { ...(options.headers || {}) };
        if (!(options.body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }
        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'API Request Failed');
        return data;
    },

    // Storefront Endpoints
    getProducts: (params = '') => NakhraAPI.request(`/products${params}`),
    getProduct: (id) => NakhraAPI.request(`/products/${id}`),
    validatePromo: (code, subtotal) => NakhraAPI.request('/promotions/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal })
    }),
    placeOrder: (orderPayload) => NakhraAPI.request('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload)
    }),

    // Admin Endpoints
    adminLogin: async (username, password) => {
        const res = await NakhraAPI.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        localStorage.setItem('nj_admin_token', res.token);
        return res;
    },
    createProduct: (product) => NakhraAPI.request('/products', { method: 'POST', body: JSON.stringify(product) }),
    updateProduct: (id, product) => NakhraAPI.request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(product) }),
    deleteProduct: (id) => NakhraAPI.request(`/products/${id}`, { method: 'DELETE' }),
    uploadImage: (file) => {
        const fd = new FormData();
        fd.append('image', file);
        return NakhraAPI.request('/products/upload', { method: 'POST', body: fd });
    },
    getOrders: () => NakhraAPI.request('/orders'),
    updateOrderStatus: (id, status) => NakhraAPI.request(`/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
    }),
    getPromotions: () => NakhraAPI.request('/promotions'),
    createPromotion: (promo) => NakhraAPI.request('/promotions', { method: 'POST', body: JSON.stringify(promo) }),
    deletePromotion: (id) => NakhraAPI.request(`/promotions/${id}`, { method: 'DELETE' })
};
