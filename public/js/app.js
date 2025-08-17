// Main application entry point for LibraryFlow

class LibraryFlowApp {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        // Check if user is already logged in
        this.currentUser = utils.storage.get('currentUser');
        
        // Handle page routing
        this.handleRouting();
        
        // Setup global error handling
        this.setupErrorHandling();
        
        // Setup keyboard shortcuts
        this.setupKeyboardShortcuts();
    }

    handleRouting() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        // If user is logged in but on auth page, redirect to dashboard
        if (this.currentUser && currentPage === 'index.html') {
            this.redirectToDashboard();
            return;
        }
        
        // If user is not logged in but on dashboard page, redirect to login
        if (!this.currentUser && this.isDashboardPage(currentPage)) {
            window.location.href = 'index.html';
            return;
        }
        
        // If user is logged in but on wrong dashboard, redirect to correct one
        if (this.currentUser && this.isDashboardPage(currentPage)) {
            const correctDashboard = this.getCorrectDashboard();
            if (currentPage !== correctDashboard) {
                window.location.href = correctDashboard;
                return;
            }
        }
    }

    isDashboardPage(page) {
        const dashboardPages = [
            'student-dashboard.html',
            'librarian-dashboard.html',
            'admin-dashboard.html'
        ];
        return dashboardPages.includes(page);
    }

    getCorrectDashboard() {
        if (!this.currentUser) return 'index.html';
        
        switch (this.currentUser.role) {
            case 'STUDENT':
                return 'student-dashboard.html';
            case 'LIBRARIAN':
                return 'librarian-dashboard.html';
            case 'ADMIN':
                return 'admin-dashboard.html';
            default:
                return 'index.html';
        }
    }

    redirectToDashboard() {
        if (!this.currentUser) {
            window.location.href = 'index.html';
            return;
        }
        
        const dashboard = this.getCorrectDashboard();
        window.location.href = dashboard;
    }

    setupErrorHandling() {
        // Global error handler for unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            
            // Show user-friendly error message
            if (event.reason instanceof Error) {
                utils.showAlert('An unexpected error occurred. Please try again.', 'error');
            }
            
            // Prevent the default browser behavior
            event.preventDefault();
        });

        // Global error handler for JavaScript errors
        window.addEventListener('error', (event) => {
            console.error('JavaScript error:', event.error);
            
            // Show user-friendly error message for critical errors
            if (event.error && event.error.name !== 'ChunkLoadError') {
                utils.showAlert('An error occurred while loading the application.', 'error');
            }
        });

        // Handle network errors
        window.addEventListener('online', () => {
            utils.showAlert('Connection restored!', 'success', 3000);
        });

        window.addEventListener('offline', () => {
            utils.showAlert('You are currently offline. Some features may not be available.', 'warning', 5000);
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (event) => {
            // Only handle shortcuts when not in an input field
            if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
                return;
            }

            // Global shortcuts
            if (event.ctrlKey || event.metaKey) {
                switch (event.key) {
                    case 'k': // Ctrl+K for search
                        event.preventDefault();
                        this.focusSearch();
                        break;
                    case '/': // Ctrl+/ for help
                        event.preventDefault();
                        this.showHelp();
                        break;
                }
            }

            // Escape key to close modals
            if (event.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    focusSearch() {
        // Try to focus on the main search input
        const searchInputs = [
            '#book-search',
            '#books-search',
            '#members-search'
        ];

        for (const selector of searchInputs) {
            const input = utils.$(selector);
            if (input && !input.closest('.hidden')) {
                input.focus();
                input.select();
                break;
            }
        }
    }

    showHelp() {
        const helpText = `
            <h4>Keyboard Shortcuts</h4>
            <ul>
                <li><strong>Ctrl+K</strong> - Focus search</li>
                <li><strong>Escape</strong> - Close modals</li>
                <li><strong>Ctrl+/</strong> - Show this help</li>
            </ul>
        `;
        
        utils.showAlert(helpText, 'info', 8000);
    }

    closeAllModals() {
        const modals = utils.$$('.modal:not(.hidden)');
        modals.forEach(modal => {
            utils.hide(modal);
        });
    }

    // Utility method to check if user has required permissions
    hasPermission(requiredRole) {
        if (!this.currentUser) return false;
        
        const roleHierarchy = {
            'STUDENT': 1,
            'LIBRARIAN': 2,
            'ADMIN': 3
        };
        
        const userLevel = roleHierarchy[this.currentUser.role] || 0;
        const requiredLevel = roleHierarchy[requiredRole] || 0;
        
        return userLevel >= requiredLevel;
    }

    // Method to handle logout from any page
    logout() {
        // Clear user data
        utils.storage.remove('currentUser');
        utils.storage.remove('authToken');
        
        // Clear any cached data
        utils.storage.remove('cachedBooks');
        utils.storage.remove('cachedBorrowings');
        
        // Show logout message
        utils.showAlert('You have been logged out successfully.', 'success', 3000);
        
        // Redirect to login page
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    // Method to check session validity
    checkSession() {
        const user = utils.storage.get('currentUser');
        const loginTime = user?.loginTime;
        
        if (!loginTime) return false;
        
        // Check if session is older than 24 hours
        const sessionAge = Date.now() - new Date(loginTime).getTime();
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        
        if (sessionAge > maxAge) {
            this.logout();
            utils.showAlert('Your session has expired. Please log in again.', 'warning');
            return false;
        }
        
        return true;
    }

    // Method to refresh user session
    refreshSession() {
        if (this.currentUser) {
            this.currentUser.loginTime = new Date().toISOString();
            utils.storage.set('currentUser', this.currentUser);
        }
    }
}

// Global logout function for HTML onclick handlers
function logout() {
    if (window.app) {
        window.app.logout();
    } else {
        // Fallback if app instance not available
        utils.storage.remove('currentUser');
        utils.storage.remove('authToken');
        window.location.href = 'index.html';
    }
}

// Global function to show section (for navigation)
function showSection(sectionName) {
    // Try to call the appropriate dashboard method
    if (window.studentDashboard && typeof window.studentDashboard.showSection === 'function') {
        window.studentDashboard.showSection(sectionName);
    } else if (window.librarianDashboard && typeof window.librarianDashboard.showSection === 'function') {
        window.librarianDashboard.showSection(sectionName);
    } else if (window.adminDashboard && typeof window.adminDashboard.showSection === 'function') {
        window.adminDashboard.showSection(sectionName);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new LibraryFlowApp();
    
    // Check session validity periodically (every 5 minutes)
    setInterval(() => {
        if (window.app.currentUser) {
            window.app.checkSession();
        }
    }, 5 * 60 * 1000);
    
    // Refresh session on user activity
    let activityTimer;
    const refreshOnActivity = () => {
        clearTimeout(activityTimer);
        activityTimer = setTimeout(() => {
            if (window.app.currentUser) {
                window.app.refreshSession();
            }
        }, 1000);
    };
    
    // Listen for user activity
    ['click', 'keypress', 'scroll', 'mousemove'].forEach(event => {
        document.addEventListener(event, refreshOnActivity, { passive: true });
    });
});

// Export for use in other scripts
window.LibraryFlowApp = LibraryFlowApp;
