window.productsModule = {
    renderProductsList: async function(searchQuery = '') {
        const app = document.getElementById('app');
        
        const categories = ['All', 'Electronics', 'Fashion', 'Home & Living', 'Sports', 'Beauty', 'Books'];
        
        app.innerHTML = `
            <div class="container">
                <div class="products-header">
                    <h2>${searchQuery ? `Search Results for "${searchQuery}"` : 'All Products'}</h2>
                </div>
                
                <div class="filters mb-4" id="category-filters">
                    ${categories.map(c => `<button class="filter-btn ${c === 'All' ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
                </div>

                <div id="products-grid" class="grid">
                    <div class="page-loader"><div class="loader-spinner"></div></div>
                </div>
            </div>
        `;

        // Filter clicks
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.loadProducts(searchQuery, e.target.dataset.cat);
            });
        });

        await this.loadProducts(searchQuery, 'All');
    },

    loadProducts: async function(search, category) {
        try {
            const grid = document.getElementById('products-grid');
            grid.innerHTML = `<div class="page-loader"><div class="loader-spinner"></div></div>`;
            
            let url = '/products?limit=20';
            if (search) url += `&search=${search}`;
            if (category && category !== 'All') url += `&category=${category}`;

            const res = await window.api.get(url);
            
            if (res.products.length === 0) {
                grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">No products found.</div>`;
                return;
            }

            grid.innerHTML = this.generateProductCards(res.products);
        } catch (error) {
            document.getElementById('products-grid').innerHTML = '<p>Failed to load products.</p>';
        }
    },

    generateProductCards: function(products) {
        return products.map(p => `
            <div class="product-card">
                <a href="#product/${p._id}">
                    <img src="${p.image}" alt="${p.name}" class="product-img">
                </a>
                <div class="product-info">
                    <span class="product-category">${p.category}</span>
                    <a href="#product/${p._id}" class="product-name">${p.name}</a>
                    <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom: 0.5rem; color: var(--warning);">
                        <span>★ ${p.rating.toFixed(1)}</span>
                        <span style="color:var(--text-muted); font-size:0.8rem;">(${p.numReviews})</span>
                    </div>
                    <div class="product-price">
                        ${window.formatPrice(p.price)}
                        ${p.originalPrice > p.price ? `<span>${window.formatPrice(p.originalPrice)}</span>` : ''}
                    </div>
                    <button class="btn btn-outline" style="width: 100%;" onclick="window.cartModule.addToCart('${p._id}')">Add to Cart</button>
                </div>
            </div>
        `).join('');
    },

    renderProductDetail: async function(id) {
        const app = document.getElementById('app');
        app.innerHTML = `<div class="page-loader"><div class="loader-spinner"></div></div>`;

        try {
            const p = await window.api.get(`/products/${id}`);
            
            app.innerHTML = `
                <div class="container">
                    <a href="#products" class="btn btn-outline mb-4" style="border:none; padding-left:0;">← Back to Products</a>
                    
                    <div class="product-detail-layout">
                        <div>
                            <img src="${p.image}" alt="${p.name}" class="detail-img">
                        </div>
                        <div class="detail-info">
                            <span class="product-category">${p.category}</span>
                            <h1>${p.name}</h1>
                            <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom: 1.5rem; color: var(--warning); font-size: 1.2rem;">
                                <span>★ ${p.rating.toFixed(1)}</span>
                                <span style="color:var(--text-muted); font-size:1rem;">(${p.numReviews} reviews)</span>
                            </div>
                            
                            <div class="detail-price">
                                ${window.formatPrice(p.price)}
                                ${p.originalPrice > p.price ? `<span style="color:var(--text-muted); font-size:1.2rem; text-decoration:line-through; margin-left:1rem;">${window.formatPrice(p.originalPrice)}</span>` : ''}
                            </div>
                            
                            <p class="detail-desc">${p.description}</p>
                            
                            <div style="margin-bottom: 2rem; color: ${p.stock > 0 ? 'var(--success)' : 'var(--danger)'}; font-weight:600;">
                                ${p.stock > 0 ? `In Stock (${p.stock} available)` : 'Out of Stock'}
                            </div>

                            <div class="qty-selector">
                                <button class="qty-btn" id="qty-minus">-</button>
                                <input type="number" id="qty-input" class="qty-input" value="1" min="1" max="${p.stock}">
                                <button class="qty-btn" id="qty-plus">+</button>
                            </div>

                            <button class="btn btn-primary" style="width: 100%; padding: 1rem; font-size: 1.1rem;" id="add-to-cart-btn" ${p.stock === 0 ? 'disabled' : ''}>
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            `;

            // Qty logic
            const qtyInput = document.getElementById('qty-input');
            document.getElementById('qty-minus').addEventListener('click', () => {
                if(qtyInput.value > 1) qtyInput.value--;
            });
            document.getElementById('qty-plus').addEventListener('click', () => {
                if(qtyInput.value < p.stock) qtyInput.value++;
            });

            // Add to cart
            document.getElementById('add-to-cart-btn').addEventListener('click', () => {
                window.cartModule.addToCart(p._id, Number(qtyInput.value));
            });

        } catch (error) {
            app.innerHTML = `<div class="container mt-4"><h3>Product not found.</h3></div>`;
        }
    }
};
