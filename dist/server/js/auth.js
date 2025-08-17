// Authentication functionality for LibraryFlow

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        // Check if user is already logged in
        this.currentUser = utils.storage.get('currentUser');
        
        // Setup page navigation
        this.setupPageNavigation();
        
        // Setup form handlers
        this.setupFormHandlers();
        
        // Setup real-time validation
        this.setupValidation();
        
        // Route to appropriate page
        this.route();
    }

    setupPageNavigation() {
        // Check URL for page parameter
        const urlParams = utils.getUrlParams();
        const page = urlParams.get('page');
        
        if (page === 'register') {
            this.showRegister();
        } else if (page === 'forgot-password') {
            this.showForgotPassword();
        } else {
            this.showLogin();
        }
    }

    setupFormHandlers() {
        // Login form
        const loginForm = utils.$('#login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Registration form
        const registerForm = utils.$('#register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Forgot password form
        const forgotForm = utils.$('#forgot-password-form');
        if (forgotForm) {
            forgotForm.addEventListener('submit', (e) => this.handleForgotPassword(e));
        }
    }

    setupValidation() {
        // Setup login form validation
        const loginForm = utils.$('#login-form');
        if (loginForm) {
            validation.setupRealTimeValidation(loginForm, validation.loginValidationRules);
        }

        // Setup registration form validation
        const registerForm = utils.$('#register-form');
        if (registerForm) {
            validation.setupRealTimeValidation(registerForm, validation.registrationValidationRules);
            validation.setupPasswordValidation('register-password', 'register-confirmPassword');
        }

        // Setup forgot password form validation
        const forgotForm = utils.$('#forgot-password-form');
        if (forgotForm) {
            validation.setupRealTimeValidation(forgotForm, {
                email: validation.email
            });
        }
    }

    route() {
        if (this.currentUser) {
            // User is logged in, redirect to dashboard
            this.redirectToDashboard();
        } else {
            // User not logged in, show login page
            this.showAuthPages();
        }
    }

    showAuthPages() {
        // Hide loading and show auth pages
        utils.hideLoading();
        
        // Check which page to show
        const urlParams = utils.getUrlParams();
        const page = urlParams.get('page');
        
        if (page === 'register') {
            this.showRegister();
        } else if (page === 'forgot-password') {
            this.showForgotPassword();
        } else {
            this.showLogin();
        }
    }

    showLogin() {
        utils.hide('#register-page');
        utils.hide('#forgot-password-page');
        utils.show('#login-page');
        
        // Update URL
        utils.setUrlParam('page', 'login');
        
        // Focus on email field
        const emailField = utils.$('#login-email');
        if (emailField) emailField.focus();
    }

    showRegister() {
        utils.hide('#login-page');
        utils.hide('#forgot-password-page');
        utils.show('#register-page');
        
        // Update URL
        utils.setUrlParam('page', 'register');
        
        // Focus on first name field
        const firstNameField = utils.$('#register-firstName');
        if (firstNameField) firstNameField.focus();
    }

    showForgotPassword() {
        utils.hide('#login-page');
        utils.hide('#register-page');
        utils.show('#forgot-password-page');
        
        // Update URL
        utils.setUrlParam('page', 'forgot-password');
        
        // Focus on email field
        const emailField = utils.$('#forgot-email');
        if (emailField) emailField.focus();
    }

    async handleLogin(event) {
        event.preventDefault();
        
        const form = event.target;
        const formData = utils.getFormData(form);
        
        // Validate form
        const { isValid, errors } = validation.validateForm(formData, validation.loginValidationRules);
        
        if (!isValid) {
            this.displayFormErrors(errors);
            return;
        }

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        this.setButtonLoading(submitBtn, true);

        try {
            // For demo purposes, use hardcoded credentials
            const success = this.authenticateUser(formData);
            
            if (success) {
                utils.showAlert('Login successful! Redirecting...', 'success', 2000);
                
                setTimeout(() => {
                    this.redirectToDashboard();
                }, 1000);
            } else {
                utils.showAlert('Invalid credentials. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            utils.showAlert('An error occurred during login. Please try again.', 'error');
        } finally {
            this.setButtonLoading(submitBtn, false);
        }
    }

    authenticateUser(credentials) {
        // Demo credentials - in real app, this would call the backend API
        const demoUsers = [
            {
                email: 'student@library.com',
                password: 'student123',
                role: 'STUDENT',
                firstName: 'John',
                lastName: 'Student',
                userId: 'STU001'
            },
            {
                email: 'librarian@library.com',
                password: 'lib123',
                role: 'LIBRARIAN',
                firstName: 'Jane',
                lastName: 'Librarian',
                userId: 'LIB001'
            },
            {
                email: 'admin@library.com',
                password: 'admin123',
                role: 'ADMIN',
                firstName: 'Admin',
                lastName: 'User',
                userId: 'ADM001'
            }
        ];

        const user = demoUsers.find(u => 
            u.email === credentials.email && 
            u.password === credentials.password &&
            u.role === credentials.role
        );

        if (user) {
            // Store user session
            this.currentUser = {
                id: user.userId,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                loginTime: new Date().toISOString()
            };
            
            utils.storage.set('currentUser', this.currentUser);
            return true;
        }

        return false;
    }

    async handleRegister(event) {
        event.preventDefault();
        
        const form = event.target;
        const formData = utils.getFormData(form);
        
        // Custom validation for confirm password
        const customRules = {
            ...validation.registrationValidationRules,
            confirmPassword: (value) => validation.confirmPassword(formData.password, value)
        };
        
        // Validate form
        const { isValid, errors } = validation.validateForm(formData, customRules);
        
        if (!isValid) {
            this.displayFormErrors(errors);
            return;
        }

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        this.setButtonLoading(submitBtn, true);

        try {
            // Simulate API call
            await this.delay(2000);
            
            // For demo purposes, always succeed
            utils.showAlert('Registration successful! Please login with your credentials.', 'success', 5000);
            
            // Clear form and redirect to login
            utils.clearForm(form);
            setTimeout(() => {
                this.showLogin();
            }, 2000);
            
        } catch (error) {
            console.error('Registration error:', error);
            utils.showAlert('An error occurred during registration. Please try again.', 'error');
        } finally {
            this.setButtonLoading(submitBtn, false);
        }
    }

    async handleForgotPassword(event) {
        event.preventDefault();
        
        const form = event.target;
        const formData = utils.getFormData(form);
        
        // Validate form
        const { isValid, errors } = validation.validateForm(formData, {
            email: validation.email
        });
        
        if (!isValid) {
            this.displayFormErrors(errors);
            return;
        }

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        this.setButtonLoading(submitBtn, true);

        try {
            // Simulate API call
            await this.delay(2000);
            
            utils.showAlert('Password reset link sent to your email address.', 'success', 5000);
            
            // Clear form and redirect to login
            utils.clearForm(form);
            setTimeout(() => {
                this.showLogin();
            }, 2000);
            
        } catch (error) {
            console.error('Forgot password error:', error);
            utils.showAlert('An error occurred. Please try again.', 'error');
        } finally {
            this.setButtonLoading(submitBtn, false);
        }
    }

    displayFormErrors(errors) {
        // Clear previous errors
        const errorElements = utils.$$('.error-message');
        errorElements.forEach(el => el.textContent = '');
        
        const inputElements = utils.$$('input, select');
        inputElements.forEach(el => el.classList.remove('error'));

        // Display new errors
        for (const [field, message] of Object.entries(errors)) {
            utils.setFieldError(field, message);
        }
    }

    setButtonLoading(button, loading) {
        if (loading) {
            button.disabled = true;
            button.classList.add('loading');
            button.setAttribute('data-original-text', button.innerHTML);
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Please wait...';
        } else {
            button.disabled = false;
            button.classList.remove('loading');
            const originalText = button.getAttribute('data-original-text');
            if (originalText) {
                button.innerHTML = originalText;
            }
        }
    }

    redirectToDashboard() {
        if (!this.currentUser) return;
        
        // Hide auth pages
        utils.hide('#login-page');
        utils.hide('#register-page');
        utils.hide('#forgot-password-page');
        
        // Load appropriate dashboard based on role
        switch (this.currentUser.role) {
            case 'STUDENT':
                this.loadStudentDashboard();
                break;
            case 'LIBRARIAN':
                this.loadLibrarianDashboard();
                break;
            case 'ADMIN':
                this.loadAdminDashboard();
                break;
            default:
                console.error('Unknown user role:', this.currentUser.role);
                this.logout();
        }
    }

    loadStudentDashboard() {
        window.location.href = 'student-dashboard.html';
    }

    loadLibrarianDashboard() {
        window.location.href = 'librarian-dashboard.html';
    }

    loadAdminDashboard() {
        window.location.href = 'admin-dashboard.html';
    }

    logout() {
        // Clear user session
        this.currentUser = null;
        utils.storage.remove('currentUser');
        utils.storage.remove('authToken');
        
        // Redirect to login
        window.location.href = 'index.html';
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }

    hasRole(role) {
        return this.currentUser && this.currentUser.role === role;
    }

    hasAnyRole(roles) {
        return this.currentUser && roles.includes(this.currentUser.role);
    }

    // Utility function for delays
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Navigation functions for HTML onclick handlers
function showLogin() {
    window.authManager.showLogin();
}

function showRegister() {
    window.authManager.showRegister();
}

function showForgotPassword() {
    window.authManager.showForgotPassword();
}

function showTerms() {
    utils.showAlert('Terms and Conditions would be displayed here.', 'info');
}

// Initialize auth manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});

// Export for use in other scripts
window.AuthManager = AuthManager;
