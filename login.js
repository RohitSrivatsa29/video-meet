// Login Page JavaScript
class LoginApp {
    constructor() {
        this.captchaText = '';
        this.elements = {
            loginForm: document.getElementById('loginForm'),
            username: document.getElementById('username'),
            password: document.getElementById('password'),
            captcha: document.getElementById('captcha'),
            captchaCanvas: document.getElementById('captchaCanvas'),
            refreshCaptcha: document.getElementById('refreshCaptcha'),
            togglePassword: document.getElementById('togglePassword'),
            usernameError: document.getElementById('usernameError'),
            passwordError: document.getElementById('passwordError'),
            captchaError: document.getElementById('captchaError'),
            toastContainer: document.getElementById('toastContainer')
        };

        this.init();
    }

    init() {
        // Generate initial captcha
        this.generateCaptcha();

        // Event Listeners
        this.elements.loginForm.addEventListener('submit', (e) => this.handleSubmit(e));
        this.elements.refreshCaptcha.addEventListener('click', () => this.generateCaptcha());
        this.elements.togglePassword.addEventListener('click', () => this.togglePasswordVisibility());

        // Clear errors on input
        this.elements.username.addEventListener('input', () => {
            this.elements.usernameError.textContent = '';
        });
        this.elements.password.addEventListener('input', () => {
            this.elements.passwordError.textContent = '';
        });
        this.elements.captcha.addEventListener('input', () => {
            this.elements.captchaError.textContent = '';
        });

        // Add focus animations
        this.addFocusAnimations();
    }

    // Generate random captcha
    generateCaptcha() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
        let captcha = '';
        for (let i = 0; i < 6; i++) {
            captcha += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        this.captchaText = captcha;
        this.drawCaptcha();
    }

    // Draw captcha on canvas
    drawCaptcha() {
        const canvas = this.elements.captchaCanvas;
        const ctx = canvas.getContext('2d');

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Background with gradient
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, 'rgba(102, 126, 234, 0.1)');
        gradient.addColorStop(1, 'rgba(118, 75, 162, 0.1)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Add noise lines
        for (let i = 0; i < 5; i++) {
            ctx.strokeStyle = `rgba(102, 126, 234, ${Math.random() * 0.3})`;
            ctx.beginPath();
            ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
            ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
            ctx.stroke();
        }

        // Draw captcha text
        ctx.font = 'bold 32px Outfit';
        ctx.textBaseline = 'middle';

        const spacing = canvas.width / (this.captchaText.length + 1);

        for (let i = 0; i < this.captchaText.length; i++) {
            const char = this.captchaText[i];
            const x = spacing * (i + 1);
            const y = canvas.height / 2;

            // Random rotation
            const angle = (Math.random() - 0.5) * 0.4;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);

            // Random color
            const colors = ['#667eea', '#764ba2', '#f093fb', '#ffffff'];
            ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];

            // Draw character with shadow
            ctx.shadowColor = 'rgba(102, 126, 234, 0.5)';
            ctx.shadowBlur = 3;
            ctx.fillText(char, 0, 0);

            ctx.restore();
        }

        // Add noise dots
        for (let i = 0; i < 30; i++) {
            ctx.fillStyle = `rgba(102, 126, 234, ${Math.random() * 0.5})`;
            ctx.beginPath();
            ctx.arc(
                Math.random() * canvas.width,
                Math.random() * canvas.height,
                Math.random() * 2,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
    }

    // Toggle password visibility
    togglePasswordVisibility() {
        const passwordInput = this.elements.password;
        const toggleBtn = this.elements.togglePassword;

        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggleBtn.classList.add('active');
        } else {
            passwordInput.type = 'password';
            toggleBtn.classList.remove('active');
        }
    }

    // Add focus animations to labels
    addFocusAnimations() {
        const inputs = [this.elements.username, this.elements.password, this.elements.captcha];

        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                const label = input.closest('.form-group').querySelector('.form-label');
                label.style.color = 'var(--color-primary)';
            });

            input.addEventListener('blur', () => {
                const label = input.closest('.form-group').querySelector('.form-label');
                label.style.color = 'var(--text-secondary)';
            });
        });
    }

    // Validate form
    validateForm() {
        let isValid = true;

        // Validate username
        const username = this.elements.username.value.trim();
        if (!username) {
            this.elements.usernameError.textContent = 'Username is required';
            isValid = false;
        } else if (username.length < 3) {
            this.elements.usernameError.textContent = 'Username must be at least 3 characters';
            isValid = false;
        }

        // Validate password
        const password = this.elements.password.value;
        if (!password) {
            this.elements.passwordError.textContent = 'Password is required';
            isValid = false;
        } else if (password.length < 6) {
            this.elements.passwordError.textContent = 'Password must be at least 6 characters';
            isValid = false;
        }

        // Validate captcha
        const captcha = this.elements.captcha.value.trim();
        if (!captcha) {
            this.elements.captchaError.textContent = 'Please enter the security code';
            isValid = false;
        } else if (captcha !== this.captchaText) {
            this.elements.captchaError.textContent = 'Security code is incorrect';
            isValid = false;
        }

        return isValid;
    }

    // Handle form submission
    async handleSubmit(e) {
        e.preventDefault();

        // Clear previous errors
        this.elements.usernameError.textContent = '';
        this.elements.passwordError.textContent = '';
        this.elements.captchaError.textContent = '';

        // Validate form
        if (!this.validateForm()) {
            this.showToast('Please fix the errors and try again', 'error');
            return;
        }

        // Get form data
        const username = this.elements.username.value.trim();
        const password = this.elements.password.value;
        const rememberMe = document.getElementById('rememberMe').checked;

        // Show loading state
        const submitBtn = this.elements.loginForm.querySelector('.btn-login');
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        // Simulate login process (replace with actual authentication)
        try {
            await this.simulateLogin(username, password, rememberMe);

            this.showToast('Login successful! Redirecting...', 'success');

            // Redirect to main app after 1.5 seconds
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);

        } catch (error) {
            this.showToast(error.message, 'error');
            this.generateCaptcha(); // Refresh captcha on error
            this.elements.captcha.value = '';

            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    }

    // Simulate login (replace with actual API call)
    async simulateLogin(username, password, rememberMe) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Demo credentials (replace with actual authentication)
                if (username === 'demo' && password === 'demo123') {
                    if (rememberMe) {
                        localStorage.setItem('rememberedUser', username);
                    }
                    resolve({ success: true });
                } else {
                    reject(new Error('Invalid username or password'));
                }
            }, 1500);
        });
    }

    // Show toast notification
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icons = {
            success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
            error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
            info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type]}</div>
            <div class="toast-message">${message}</div>
        `;

        this.elements.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new LoginApp();
    console.log('Login app initialized');

    // Check if user is remembered
    const rememberedUser = localStorage.getItem('rememberedUser');
    if (rememberedUser) {
        document.getElementById('username').value = rememberedUser;
        document.getElementById('rememberMe').checked = true;
    }
});
