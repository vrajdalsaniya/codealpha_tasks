window.authModule = {
    renderLogin: function () {
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="auth-container">
                <h2>Login to ShopWave</h2>
                <form id="login-form">
                    <div class="form-group">
                        <label for="email">Email Address</label>
                        <input type="email" id="email" class="form-control" required autocomplete="email">
                    </div>
                    <div class="form-group">
                        <label for="password">Password</label>
                        <input type="password" id="password" class="form-control" required autocomplete="current-password">
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Login</button>
                    <p class="text-center mt-4 text-muted">Don't have an account? <a href="#register" style="color: var(--primary);">Sign Up</a></p>
                </form>
            </div>
        `;

        document.getElementById('login-form').addEventListener('submit', this.handleLogin);
    },

    renderRegister: function () {
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="auth-container">
                <h2>Create Account</h2>
                <form id="register-form">
                    <div class="form-group">
                        <label for="name">Full Name</label>
                        <input type="text" id="name" class="form-control" required autocomplete="name">
                    </div>
                    <div class="form-group">
                        <label for="email">Email Address</label>
                        <input type="email" id="email" class="form-control" required autocomplete="email">
                    </div>
                    <div class="form-group">
                        <label for="password">Password</label>
                        <input type="password" id="password" class="form-control" required minlength="6" autocomplete="new-password">
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Sign Up</button>
                    <p class="text-center mt-4 text-muted">Already have an account? <a href="#login" style="color: var(--primary);">Login</a></p>
                </form>
            </div>
        `;

        document.getElementById('register-form').addEventListener('submit', this.handleRegister);
    },

    handleLogin: async function (e) {
        e.preventDefault();
        const btn = e.target.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Logging in...';

        try {
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            const res = await window.api.post('/auth/login', { email, password });

            window.state.user = res;
            window.state.token = res.token;
            localStorage.setItem('token', res.token);

            window.showToast('Login successful!');
            window.updateNavUI();
            await window.cartModule.fetchCart();
            window.location.hash = '#home';
        } catch (error) {
            btn.disabled = false;
            btn.textContent = 'Login';
        }
    },

    handleRegister: async function (e) {
        e.preventDefault();
        const btn = e.target.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Creating account...';

        try {
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            const res = await window.api.post('/auth/register', { name, email, password });

            window.state.user = res;
            window.state.token = res.token;
            localStorage.setItem('token', res.token);

            window.showToast('Account created successfully!');
            window.updateNavUI();
            await window.cartModule.fetchCart();
            window.location.hash = '#home';
        } catch (error) {
            btn.disabled = false;
            btn.textContent = 'Sign Up';
        }
    },

    logout: function () {
        window.state.user = null;
        window.state.token = null;
        window.state.cart = { items: [], totalItems: 0 };
        localStorage.removeItem('token');

        window.updateNavUI();
        window.showToast('Logged out successfully');
        window.location.hash = '#home';

        // Hide user menu
        document.getElementById('user-menu-trigger').classList.remove('active');
    }
};
