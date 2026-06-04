// global state
const state = {
    user: null,
    token: localStorage.getItem('token'),
    cart: { items: [], totalItems: 0 },
    products: []
};

// Setup Axios-like fetch wrapper
const api = {
    get: async (url) => request(url, 'GET'),
    post: async (url, data) => request(url, 'POST', data),
    put: async (url, data) => request(url, 'PUT', data),
    delete: async (url) => request(url, 'DELETE')
};

async function request(url, method, data = null) {
    const headers = {
        'Content-Type': 'application/json'
    };
    
    if (state.token) {
        headers['Authorization'] = `Bearer ${state.token}`;
    }

    const options = {
        method,
        headers
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`/api${url}`, options);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || 'Something went wrong');
        }
        
        return result;
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    }
}

// Router
const routes = {
    '': renderHome,
    '#home': renderHome,
    '#products': renderProductsPage,
    '#cart': () => window.cartModule.renderCartPage(),
    '#login': () => window.authModule.renderLogin(),
    '#register': () => window.authModule.renderRegister(),
    '#orders': () => window.ordersModule.renderOrdersPage(),
    '#checkout': () => window.ordersModule.renderCheckoutPage()
};

function router() {
    const hash = window.location.hash;
    const app = document.getElementById('app');
    
    // Clear app content and show loader
    app.innerHTML = `
        <div class="page-loader">
            <div class="loader-spinner"></div>
        </div>
    `;

    // Extract base route and id if present (e.g., #product/123)
    let route = hash;
    let params = null;
    
    if (hash.startsWith('#product/')) {
        const id = hash.split('/')[1];
        window.productsModule.renderProductDetail(id);
        return;
    } else if (hash.startsWith('#order/')) {
        const id = hash.split('/')[1];
        window.ordersModule.renderOrderDetail(id);
        return;
    }

    const renderFunc = routes[route] || renderHome;
    
    // Small timeout to allow DOM to breathe and show loader
    setTimeout(() => {
        try {
            renderFunc();
        } catch (error) {
            console.error('Routing error:', error);
            app.innerHTML = `<div class="container text-center mt-4"><h2>Page not found or error occurred</h2></div>`;
        }
    }, 100);
}

// UI Utilities
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${type === 'success' ? '✅' : '❌'}</span>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Layout components
function renderHome() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <section class="hero">
            <h1>Discover Amazing Products</h1>
            <p>Shop the latest trends in electronics, fashion, home decor, and more. Unbeatable prices, premium quality.</p>
            <a href="#products" class="btn btn-primary" style="font-size: 1.1rem; padding: 1rem 2rem;">Shop Now</a>
        </section>
        <div class="container" style="margin-top: 4rem;">
            <div class="products-header">
                <h2>Featured Products</h2>
                <a href="#products" class="btn btn-outline">View All</a>
            </div>
            <div id="featured-products-grid" class="grid">
                <div class="page-loader"><div class="loader-spinner"></div></div>
            </div>
        </div>
    `;
    
    loadFeaturedProducts();
}

async function loadFeaturedProducts() {
    try {
        const products = await api.get('/products/featured');
        const grid = document.getElementById('featured-products-grid');
        grid.innerHTML = window.productsModule.generateProductCards(products);
    } catch (error) {
        document.getElementById('featured-products-grid').innerHTML = '<p>Failed to load products.</p>';
    }
}

function renderProductsPage() {
    window.productsModule.renderProductsList();
}

// App Initialization
async function init() {
    // Load user if token exists
    if (state.token) {
        try {
            state.user = await api.get('/auth/profile');
            updateNavUI();
            await window.cartModule.fetchCart();
        } catch (error) {
            console.error('Invalid token', error);
            localStorage.removeItem('token');
            state.token = null;
            updateNavUI();
        }
    } else {
        updateNavUI();
    }

    // Setup event listeners
    window.addEventListener('hashchange', router);
    
    // User menu toggle
    const userMenu = document.getElementById('user-menu-trigger');
    if (userMenu) {
        userMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu.classList.toggle('active');
        });
        
        document.addEventListener('click', () => {
            userMenu.classList.remove('active');
        });
    }

    // Setup logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => window.authModule.logout());
    }

    // Search functionality
    const searchInput = document.getElementById('nav-search-input');
    const searchBtn = document.getElementById('nav-search-btn');
    
    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', () => handleSearch(searchInput.value));
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSearch(searchInput.value);
        });
    }

    // Initial route
    router();
}

function handleSearch(query) {
    if (query.trim()) {
        window.location.hash = `#products?search=${encodeURIComponent(query)}`;
        // if already on products page, force reload
        if (window.location.hash.startsWith('#products')) {
            window.productsModule.renderProductsList(query);
        }
    }
}

function updateNavUI() {
    const authSection = document.getElementById('auth-nav-section');
    const userSection = document.getElementById('user-nav-section');
    const cartBadge = document.getElementById('cart-badge');

    if (state.user) {
        authSection.style.display = 'none';
        userSection.style.display = 'block';
        document.getElementById('user-name-nav').textContent = state.user.name.split(' ')[0];
        document.getElementById('user-avatar-nav').textContent = state.user.name.charAt(0).toUpperCase();
        
        if (state.cart.totalItems > 0) {
            cartBadge.style.display = 'block';
            cartBadge.textContent = state.cart.totalItems;
        } else {
            cartBadge.style.display = 'none';
        }
    } else {
        authSection.style.display = 'flex';
        userSection.style.display = 'none';
        cartBadge.style.display = 'none';
    }
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);

// Expose utilities to global window object
window.api = api;
window.state = state;
window.showToast = showToast;
window.updateNavUI = updateNavUI;
window.formatPrice = (price) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);
