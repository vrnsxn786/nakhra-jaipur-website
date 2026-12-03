// Connected to the Nakhra Jaipur storefront API
const API_BASE = 'https://admin.nakhrajaipur.in/api';

window.NakhraAPI = {
    async request(endpoint, options = {}) {
        const headers = { ...(options.headers || {}) };
        if (!(options.body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }

        const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'API Request Failed');
        return data;
    },

    getProducts: (params = '') => NakhraAPI.request(`/products${params}`),
    getProduct: (id) => NakhraAPI.request(`/products/${id}`),
    validatePromo: (code, subtotal) => NakhraAPI.request('/promotions/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal })
    }),
    placeOrder: (orderPayload) => NakhraAPI.request('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload)
    })
};