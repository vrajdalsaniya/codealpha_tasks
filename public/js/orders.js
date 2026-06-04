window.ordersModule = {
    renderCheckoutPage: async function() {
        if (!window.state.token) {
            window.location.hash = '#login';
            return;
        }

        const cart = window.state.cart;
        if (!cart.items || cart.items.length === 0) {
            window.location.hash = '#cart';
            return;
        }

        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="container mt-4">
                <h2 class="mb-4">Checkout</h2>
                
                <div class="cart-layout">
                    <div>
                        <div class="auth-container" style="max-width:100%; margin: 0 0 2rem 0;">
                            <h3 style="margin-bottom: 1.5rem;">Shipping Address</h3>
                            <form id="checkout-form">
                                <div class="form-group">
                                    <label>Full Name</label>
                                    <input type="text" id="ship-name" class="form-control" value="${window.state.user.name}" required>
                                </div>
                                <div class="form-group">
                                    <label>Street Address</label>
                                    <input type="text" id="ship-street" class="form-control" required>
                                </div>
                                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1rem;">
                                    <div class="form-group">
                                        <label>City</label>
                                        <input type="text" id="ship-city" class="form-control" required>
                                    </div>
                                    <div class="form-group">
                                        <label>State</label>
                                        <input type="text" id="ship-state" class="form-control" required>
                                    </div>
                                </div>
                                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1rem;">
                                    <div class="form-group">
                                        <label>PIN Code</label>
                                        <input type="text" id="ship-zip" class="form-control" required>
                                    </div>
                                    <div class="form-group">
                                        <label>Phone Number</label>
                                        <input type="text" id="ship-phone" class="form-control" required>
                                    </div>
                                </div>
                                
                                <h3 style="margin: 2rem 0 1.5rem 0;">Payment Method</h3>
                                <div class="form-group">
                                    <select id="payment-method" class="form-control" required>
                                        <option value="Cash on Delivery">Cash on Delivery (COD)</option>
                                        <option value="Credit Card">Credit Card (Mock)</option>
                                        <option value="UPI">UPI (Mock)</option>
                                    </select>
                                </div>
                                
                                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem; padding: 1rem; font-size:1.1rem;">Place Order</button>
                            </form>
                        </div>
                    </div>
                    
                    <div>
                        <div class="summary-card" id="checkout-summary">
                            <!-- populated via JS -->
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Calculate totals
        let itemsPrice = 0;
        cart.items.forEach(item => itemsPrice += (item.product.price * item.quantity));
        const taxPrice = itemsPrice * 0.18;
        const shippingPrice = itemsPrice > 5000 ? 0 : 500;
        const totalPrice = itemsPrice + taxPrice + shippingPrice;

        document.getElementById('checkout-summary').innerHTML = `
            <h3 style="margin-bottom: 1.5rem;">Order Summary</h3>
            <div style="max-height: 250px; overflow-y: auto; margin-bottom: 1rem; padding-right:0.5rem;">
                ${cart.items.map(item => `
                    <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; font-size:0.9rem;">
                        <span>${item.quantity}x ${item.product.name.substring(0, 20)}...</span>
                        <span>${window.formatPrice(item.product.price * item.quantity)}</span>
                    </div>
                `).join('')}
            </div>
            <div class="summary-row" style="margin-top: 1rem; padding-top:1rem; border-top:1px solid var(--border);">
                <span>Items Subtotal</span>
                <span>${window.formatPrice(itemsPrice)}</span>
            </div>
            <div class="summary-row">
                <span>Tax (18%)</span>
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
        `;

        document.getElementById('checkout-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = e.target.querySelector('button');
            btn.disabled = true;
            btn.textContent = 'Processing...';

            const shippingAddress = {
                fullName: document.getElementById('ship-name').value,
                street: document.getElementById('ship-street').value,
                city: document.getElementById('ship-city').value,
                state: document.getElementById('ship-state').value,
                zipCode: document.getElementById('ship-zip').value,
                country: 'India',
                phone: document.getElementById('ship-phone').value
            };

            const paymentMethod = document.getElementById('payment-method').value;

            // Format items for backend
            const orderItems = cart.items.map(item => ({
                product: item.product._id,
                name: item.product.name,
                image: item.product.image,
                price: item.product.price,
                quantity: item.quantity
            }));

            try {
                const order = await window.api.post('/orders', {
                    orderItems, // Note: backend expects 'items', but let's check orderController.js... ah, it expects 'items'.
                    items: orderItems, 
                    shippingAddress,
                    paymentMethod,
                    itemsPrice,
                    taxPrice,
                    shippingPrice,
                    totalPrice
                });

                window.showToast('Order placed successfully!');
                window.state.cart = { items: [], totalItems: 0 };
                window.updateNavUI();
                window.location.hash = `#order/${order._id}`;
            } catch (error) {
                btn.disabled = false;
                btn.textContent = 'Place Order';
            }
        });
    },

    renderOrdersPage: async function() {
        if (!window.state.token) {
            window.location.hash = '#login';
            return;
        }

        const app = document.getElementById('app');
        app.innerHTML = `<div class="page-loader"><div class="loader-spinner"></div></div>`;

        try {
            const orders = await window.api.get('/orders/my');
            
            if (orders.length === 0) {
                app.innerHTML = `
                    <div class="container text-center" style="margin-top: 4rem;">
                        <div style="font-size: 4rem; margin-bottom: 1rem;">📦</div>
                        <h2>No orders yet</h2>
                        <p class="text-muted mb-4 mt-2">You haven't placed any orders.</p>
                        <a href="#products" class="btn btn-primary">Start Shopping</a>
                    </div>
                `;
                return;
            }

            const ordersHtml = orders.map(order => `
                <div class="cart-item" style="display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <div class="cart-item-title">Order #${order._id.substring(18)}</div>
                        <div class="text-muted" style="font-size:0.9rem;">Placed on ${new Date(order.createdAt).toLocaleDateString()}</div>
                        <div style="margin-top:0.5rem;">
                            Status: <span style="color: ${order.status === 'delivered' ? 'var(--success)' : 'var(--warning)'}; font-weight:600; text-transform:capitalize;">${order.status}</span>
                        </div>
                    </div>
                    <div style="text-align:right;">
                        <div class="cart-item-price" style="margin-bottom:0.5rem;">${window.formatPrice(order.totalPrice)}</div>
                        <a href="#order/${order._id}" class="btn btn-outline" style="padding:0.5rem 1rem; font-size:0.9rem;">View Details</a>
                    </div>
                </div>
            `).join('');

            app.innerHTML = `
                <div class="container mt-4">
                    <h2 class="mb-4">My Orders</h2>
                    <div style="max-width: 800px; margin:0 auto;">
                        ${ordersHtml}
                    </div>
                </div>
            `;
        } catch (error) {
            app.innerHTML = `<div class="container mt-4"><h3>Failed to load orders.</h3></div>`;
        }
    },

    renderOrderDetail: async function(id) {
        if (!window.state.token) {
            window.location.hash = '#login';
            return;
        }

        const app = document.getElementById('app');
        app.innerHTML = `<div class="page-loader"><div class="loader-spinner"></div></div>`;

        try {
            const order = await window.api.get(`/orders/${id}`);
            
            const itemsHtml = order.items.map(item => `
                <div style="display:flex; align-items:center; gap:1rem; padding: 1rem 0; border-bottom: 1px solid var(--border);">
                    <img src="${item.image}" alt="${item.name}" style="width:60px; height:60px; object-fit:cover; border-radius:8px;">
                    <div style="flex:1;">
                        <div style="font-weight:600;">${item.name}</div>
                        <div class="text-muted" style="font-size:0.9rem;">Qty: ${item.quantity}</div>
                    </div>
                    <div style="font-weight:700;">${window.formatPrice(item.price * item.quantity)}</div>
                </div>
            `).join('');

            app.innerHTML = `
                <div class="container mt-4">
                    <a href="#orders" class="btn btn-outline mb-4" style="border:none; padding-left:0;">← Back to Orders</a>
                    
                    <div class="cart-layout">
                        <div>
                            <div class="auth-container" style="max-width:100%; margin: 0 0 2rem 0;">
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem;">
                                    <h3 style="margin:0;">Order #${order._id.substring(18)}</h3>
                                    <span style="background-color:rgba(245, 158, 11, 0.2); color:var(--warning); padding:0.25rem 0.75rem; border-radius:999px; font-size:0.9rem; font-weight:600; text-transform:capitalize;">${order.status}</span>
                                </div>
                                
                                <div style="margin-bottom: 2rem;">
                                    <h4 style="margin-bottom:0.5rem; color:var(--text-muted);">Shipping Address</h4>
                                    <div>${order.shippingAddress.fullName}</div>
                                    <div>${order.shippingAddress.street}</div>
                                    <div>${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}</div>
                                    <div>Ph: ${order.shippingAddress.phone}</div>
                                </div>

                                <div style="margin-bottom: 2rem;">
                                    <h4 style="margin-bottom:0.5rem; color:var(--text-muted);">Payment Method</h4>
                                    <div>${order.paymentMethod}</div>
                                    <div>Status: <span style="color:${order.isPaid ? 'var(--success)' : 'var(--warning)'}">${order.isPaid ? 'Paid' : 'Pending'}</span></div>
                                </div>

                                <div>
                                    <h4 style="margin-bottom:0.5rem; color:var(--text-muted);">Order Items</h4>
                                    ${itemsHtml}
                                </div>
                            </div>
                        </div>
                        
                        <div>
                            <div class="summary-card">
                                <h3 style="margin-bottom: 1.5rem;">Order Summary</h3>
                                <div class="summary-row">
                                    <span>Items Subtotal</span>
                                    <span>${window.formatPrice(order.itemsPrice)}</span>
                                </div>
                                <div class="summary-row">
                                    <span>Tax</span>
                                    <span>${window.formatPrice(order.taxPrice)}</span>
                                </div>
                                <div class="summary-row">
                                    <span>Shipping</span>
                                    <span>${order.shippingPrice === 0 ? 'Free' : window.formatPrice(order.shippingPrice)}</span>
                                </div>
                                <div class="summary-total">
                                    <span>Total</span>
                                    <span>${window.formatPrice(order.totalPrice)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        } catch (error) {
            app.innerHTML = `<div class="container mt-4"><h3>Order not found.</h3></div>`;
        }
    }
};
