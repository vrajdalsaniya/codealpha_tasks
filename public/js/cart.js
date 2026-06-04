window.cartModule = {
    fetchCart: async function() {
        if (!window.state.token) return;
        try {
            const cart = await window.api.get('/cart');
            window.state.cart = cart;
            window.updateNavUI();
            return cart;
        } catch (error) {
            console.error('Failed to fetch cart', error);
        }
    },

    addToCart: async function(productId, quantity = 1) {
        if (!window.state.token) {
            window.showToast('Please login to add items to cart', 'error');
            window.location.hash = '#login';
            return;
        }

        try {
            const cart = await window.api.post('/cart', { productId, quantity });
            window.state.cart = cart;
            window.updateNavUI();
            window.showToast('Item added to cart!');
        } catch (error) {
            // error toast handled by api wrapper
        }
    },

    updateQuantity: async function(productId, quantity) {
        if (quantity < 1) return;
        try {
            const cart = await window.api.put(`/cart/${productId}`, { quantity });
            window.state.cart = cart;
            window.updateNavUI();
            this.renderCartPage(); // Re-render to update totals
        } catch (error) {
            console.error('Update failed', error);
        }
    },

    removeItem: async function(productId) {
        try {
            const cart = await window.api.delete(`/cart/${productId}`);
            window.state.cart = cart;
            window.updateNavUI();
            window.showToast('Item removed from cart');
            this.renderCartPage();
        } catch (error) {
            console.error('Remove failed', error);
        }
    },

    clearCart: async function() {
        try {
            await window.api.delete('/cart/clear');
            window.state.cart = { items: [], totalItems: 0 };
            window.updateNavUI();
            this.renderCartPage();
        } catch (error) {
            console.error('Clear failed', error);
        }
    },

    renderCartPage: async function() {
        if (!window.state.token) {
            window.location.hash = '#login';
            return;
        }

        const app = document.getElementById('app');
        app.innerHTML = `<div class="page-loader"><div class="loader-spinner"></div></div>`;

        await this.fetchCart();
        const cart = window.state.cart;

        if (!cart.items || cart.items.length === 0) {
            app.innerHTML = `
                <div class="container text-center" style="margin-top: 4rem;">
                    <div style="font-size: 4rem; margin-bottom: 1rem;">🛒</div>
                    <h2>Your cart is empty</h2>
                    <p class="text-muted mb-4 mt-2">Looks like you haven't added anything yet.</p>
                    <a href="#products" class="btn btn-primary">Start Shopping</a>
                </div>
            `;
            return;
        }

        let itemsPrice = 0;

        const cartItemsHtml = cart.items.map(item => {
            const product = item.product;
            if (!product) return ''; // defensive
            
            const itemTotal = product.price * item.quantity;
            itemsPrice += itemTotal;

            return `
                <div class="cart-item">
                    <img src="${product.image}" alt="${product.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${product.name}</div>
                        <div class="cart-item-price">${window.formatPrice(product.price)}</div>
                    </div>
                    <div class="qty-selector" style="margin-bottom: 0;">
                        <button class="qty-btn" onclick="window.cartModule.updateQuantity('${product._id}', ${item.quantity - 1})" style="width:30px;height:30px;">-</button>
                        <input type="number" class="qty-input" value="${item.quantity}" readonly style="width:40px;height:30px;">
                        <button class="qty-btn" onclick="window.cartModule.updateQuantity('${product._id}', ${item.quantity + 1})" style="width:30px;height:30px;">+</button>
                    </div>
                    <button class="remove-btn" onclick="window.cartModule.removeItem('${product._id}')">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                    </button>
                </div>
            `;
        }).join('');

        const taxPrice = itemsPrice * 0.18; // 18% GST mock
        const shippingPrice = itemsPrice > 5000 ? 0 : 500;
        const totalPrice = itemsPrice + taxPrice + shippingPrice;

        app.innerHTML = `
            <div class="container mt-4">
                <div class="products-header">
                    <h2>Shopping Cart</h2>
                    <button class="btn btn-outline" onclick="window.cartModule.clearCart()">Clear Cart</button>
                </div>
                
                <div class="cart-layout">
                    <div class="cart-items-container">
                        ${cartItemsHtml}
                    </div>
                    
                    <div>
                        <div class="summary-card">
                            <h3 style="margin-bottom: 1.5rem;">Order Summary</h3>
                            
                            <div class="summary-row">
                                <span>Items Subtotal</span>
                                <span>${window.formatPrice(itemsPrice)}</span>
                            </div>
                            <div class="summary-row">
                                <span>Estimated Tax (18%)</span>
                                <span>${window.formatPrice(taxPrice)}</span>
                            </div>
                            <div class="summary-row">
                                <span>Shipping</span>
                                <span>${shippingPrice === 0 ? 'Free' : window.formatPrice(shippingPrice)}</span>
                            </div>
                            
                            <div class="summary-total">
                                <span>Total</span>
                                <span>${window.formatPrice(totalPrice)}</span>
                            </div>
                            
                            <a href="#checkout" class="btn btn-primary" style="width: 100%; margin-top: 1.5rem;">Proceed to Checkout</a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
};
