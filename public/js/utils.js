// Utility Functions for LibraryFlow

// DOM Manipulation Utilities
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Show/Hide elements
const show = (element) => {
    if (typeof element === 'string') element = $(element);
    if (element) element.classList.remove('hidden');
};

const hide = (element) => {
    if (typeof element === 'string') element = $(element);
    if (element) element.classList.add('hidden');
};

const toggle = (element) => {
    if (typeof element === 'string') element = $(element);
    if (element) element.classList.toggle('hidden');
};

// Loading Utilities
const showLoading = () => show('#loading-spinner');
const hideLoading = () => hide('#loading-spinner');

// Alert/Notification System
const showAlert = (message, type = 'info', duration = 5000) => {
    const alertContainer = $('#alert-container');
    if (!alertContainer) return;

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    
    const icon = getIconForType(type);
    alert.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
        <button class="alert-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    alertContainer.appendChild(alert);

    // Auto remove after duration
    if (duration > 0) {
        setTimeout(() => {
            if (alert.parentElement) {
                alert.remove();
            }
        }, duration);
    }

    return alert;
};

const getIconForType = (type) => {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
};

// Form Utilities
const getFormData = (form) => {
    const formData = new FormData(form);
    const data = {};
    for (let [key, value] of formData) {
        data[key] = value;
    }
    return data;
};

const clearForm = (form) => {
    if (typeof form === 'string') form = $(form);
    if (form) form.reset();
    
    // Clear error states
    const errorElements = form.querySelectorAll('.error-message');
    errorElements.forEach(el => el.textContent = '');
    
    const inputElements = form.querySelectorAll('input, select, textarea');
    inputElements.forEach(el => {
        el.classList.remove('error', 'success');
    });
};

const setFieldError = (fieldName, message) => {
    const field = $(`[name="${fieldName}"]`);
    const errorElement = $(`#${fieldName}-error`);
    
    if (field) {
        field.classList.add('error');
        field.classList.remove('success');
    }
    
    if (errorElement) {
        errorElement.textContent = message;
    }
};

const setFieldSuccess = (fieldName) => {
    const field = $(`[name="${fieldName}"]`);
    const errorElement = $(`#${fieldName}-error`);
    
    if (field) {
        field.classList.add('success');
        field.classList.remove('error');
    }
    
    if (errorElement) {
        errorElement.textContent = '';
    }
};

const clearFieldErrors = (fieldName) => {
    const field = $(`[name="${fieldName}"]`);
    const errorElement = $(`#${fieldName}-error`);
    
    if (field) {
        field.classList.remove('error', 'success');
    }
    
    if (errorElement) {
        errorElement.textContent = '';
    }
};

// Password Utilities
const togglePassword = (fieldId) => {
    const field = $(`#${fieldId}`);
    const button = field.parentElement.querySelector('.toggle-password');
    const icon = button.querySelector('i');
    
    if (field.type === 'password') {
        field.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        field.type = 'password';
        icon.className = 'fas fa-eye';
    }
};

const checkPasswordStrength = (password) => {
    let strength = 0;
    let feedback = [];

    // Length check
    if (password.length >= 8) strength += 1;
    else feedback.push('At least 8 characters');

    // Uppercase check
    if (/[A-Z]/.test(password)) strength += 1;
    else feedback.push('One uppercase letter');

    // Lowercase check
    if (/[a-z]/.test(password)) strength += 1;
    else feedback.push('One lowercase letter');

    // Number check
    if (/\d/.test(password)) strength += 1;
    else feedback.push('One number');

    // Special character check
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 1;
    else feedback.push('One special character');

    const levels = ['very-weak', 'weak', 'fair', 'good', 'strong'];
    const level = Math.min(strength, 4);
    
    return {
        level: levels[level],
        strength,
        feedback
    };
};

const updatePasswordStrength = (passwordField, strengthBar, strengthText) => {
    const password = passwordField.value;
    const result = checkPasswordStrength(password);
    
    // Update strength bar
    strengthBar.className = `strength-bar ${result.level}`;
    
    // Update strength text
    const strengthLabels = {
        'very-weak': 'Very Weak',
        'weak': 'Weak',
        'fair': 'Fair',
        'good': 'Good',
        'strong': 'Strong'
    };
    
    strengthText.textContent = `Password strength: ${strengthLabels[result.level]}`;
    
    return result;
};

// Local Storage Utilities
const storage = {
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Storage set error:', error);
            return false;
        }
    },
    
    get: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Storage get error:', error);
            return defaultValue;
        }
    },
    
    remove: (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Storage remove error:', error);
            return false;
        }
    },
    
    clear: () => {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Storage clear error:', error);
            return false;
        }
    }
};

// Date Utilities
const formatDate = (date, format = 'YYYY-MM-DD') => {
    if (!(date instanceof Date)) date = new Date(date);
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    switch (format) {
        case 'YYYY-MM-DD':
            return `${year}-${month}-${day}`;
        case 'DD/MM/YYYY':
            return `${day}/${month}/${year}`;
        case 'MM/DD/YYYY':
            return `${month}/${day}/${year}`;
        default:
            return date.toLocaleDateString();
    }
};

const isValidDate = (dateString) => {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
};

const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

// Pagination Utilities
const createPagination = (currentPage, totalPages, container, onPageChange) => {
    if (!container) return;
    
    container.innerHTML = '';
    
    const pagination = document.createElement('div');
    pagination.className = 'pagination';
    
    // Previous button
    const prevBtn = document.createElement('button');
    prevBtn.className = 'pagination-btn';
    prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i> Previous';
    prevBtn.disabled = currentPage <= 1;
    prevBtn.onclick = () => {
        if (currentPage > 1) onPageChange(currentPage - 1);
    };
    pagination.appendChild(prevBtn);
    
    // Page numbers
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    
    if (startPage > 1) {
        const firstBtn = createPageButton(1, onPageChange, currentPage === 1);
        pagination.appendChild(firstBtn);
        
        if (startPage > 2) {
            const ellipsis = document.createElement('span');
            ellipsis.textContent = '...';
            ellipsis.className = 'pagination-ellipsis';
            pagination.appendChild(ellipsis);
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = createPageButton(i, onPageChange, i === currentPage);
        pagination.appendChild(pageBtn);
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const ellipsis = document.createElement('span');
            ellipsis.textContent = '...';
            ellipsis.className = 'pagination-ellipsis';
            pagination.appendChild(ellipsis);
        }
        
        const lastBtn = createPageButton(totalPages, onPageChange, currentPage === totalPages);
        pagination.appendChild(lastBtn);
    }
    
    // Next button
    const nextBtn = document.createElement('button');
    nextBtn.className = 'pagination-btn';
    nextBtn.innerHTML = 'Next <i class="fas fa-chevron-right"></i>';
    nextBtn.disabled = currentPage >= totalPages;
    nextBtn.onclick = () => {
        if (currentPage < totalPages) onPageChange(currentPage + 1);
    };
    pagination.appendChild(nextBtn);
    
    container.appendChild(pagination);
};

const createPageButton = (page, onPageChange, isActive) => {
    const btn = document.createElement('button');
    btn.className = `pagination-btn ${isActive ? 'active' : ''}`;
    btn.textContent = page;
    btn.onclick = () => onPageChange(page);
    return btn;
};

// Debounce Utility
const debounce = (func, wait, immediate) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func(...args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func(...args);
    };
};

// URL Utilities
const getUrlParams = () => {
    return new URLSearchParams(window.location.search);
};

const setUrlParam = (key, value) => {
    const url = new URL(window.location);
    url.searchParams.set(key, value);
    window.history.pushState({}, '', url);
};

// Cookie Utilities
const cookies = {
    set: (name, value, days = 7) => {
        const expires = new Date();
        expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
        document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
    },
    
    get: (name) => {
        const nameEQ = name + "=";
        const ca = document.cookie.split(';');
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) === ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
        }
        return null;
    },
    
    remove: (name) => {
        document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
    }
};

// Export utilities for use in other scripts
window.utils = {
    $, $$, show, hide, toggle,
    showLoading, hideLoading,
    showAlert, getFormData, clearForm,
    setFieldError, setFieldSuccess, clearFieldErrors,
    togglePassword, checkPasswordStrength, updatePasswordStrength,
    storage, formatDate, isValidDate, addDays,
    createPagination, debounce,
    getUrlParams, setUrlParam, cookies
};
