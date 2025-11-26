// Global App Configuration
const APP_CONFIG = {
    API_BASE_URL: 'http://localhost:8081/api/v1',
    VERSION: '1.0.0',
    TOKEN_KEY: 'attendance_token',
    USER_KEY: 'attendance_user'
};

// Global State
let currentUser = null;
let authToken = null;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize Application
function initializeApp() {
    loadUserData();
    setupEventListeners();
    checkAuthentication();
}

// Load user data from localStorage
function loadUserData() {
    const token = localStorage.getItem(APP_CONFIG.TOKEN_KEY);
    const user = localStorage.getItem(APP_CONFIG.USER_KEY);
    
    if (token && user) {
        authToken = token;
        currentUser = JSON.parse(user);
        updateUserInterface();
    }
}

// Setup global event listeners
function setupEventListeners() {
    // User dropdown toggle
    const userInfo = document.querySelector('.user-info');
    const userDropdown = document.querySelector('.user-dropdown');
    
    if (userInfo && userDropdown) {
        userInfo.addEventListener('click', function(e) {
            e.stopPropagation();
            userDropdown.style.display = userDropdown.style.display === 'block' ? 'none' : 'block';
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function() {
            userDropdown.style.display = 'none';
        });
    }
}

// Check authentication status
function checkAuthentication() {
    // Don't check authentication on login page
    if (window.location.pathname.includes('login.html') || 
        window.location.pathname.endsWith('/login')) {
        return;
    }
    
    if (!authToken) {
        // Redirect to login if no token (but not if already on login page)
        window.location.href = 'login.html';
    }
}

// Update user interface with current user data
function updateUserInterface() {
    const userNameElement = document.getElementById('userName');
    if (userNameElement && currentUser) {
        userNameElement.textContent = currentUser.name || 'Admin User';
    }
}

// API Helper Functions
async function apiRequest(endpoint, options = {}) {
    const url = `${APP_CONFIG.API_BASE_URL}${endpoint}`;
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    if (authToken) {
        defaultOptions.headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    const finalOptions = { ...defaultOptions, ...options };
    
    try {
        showLoading(true);
        const response = await fetch(url, finalOptions);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'API request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        showToast('Error: ' + error.message, 'error');
        throw error;
    } finally {
        showLoading(false);
    }
}

// Authentication Functions
async function login(credentials) {
    try {
        const response = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        authToken = response.token;
        currentUser = response.user;
        
        // Store in localStorage
        localStorage.setItem(APP_CONFIG.TOKEN_KEY, authToken);
        localStorage.setItem(APP_CONFIG.USER_KEY, JSON.stringify(currentUser));
        
        updateUserInterface();
        showToast('Login successful!', 'success');
        
        return response;
    } catch (error) {
        showToast('Login failed: ' + error.message, 'error');
        throw error;
    }
}

function logout() {
    authToken = null;
    currentUser = null;
    
    // Clear localStorage
    localStorage.removeItem(APP_CONFIG.TOKEN_KEY);
    localStorage.removeItem(APP_CONFIG.USER_KEY);
    
    // Redirect to login
    window.location.href = 'login.html';
}

// UI Helper Functions
function showLoading(show) {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = getToastIcon(type);
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 5000);
}

function getToastIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
}

// Navigation Functions
function navigateTo(page) {
    window.location.href = page;
}

// Modal Functions
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Form Helper Functions
function getFormData(formId) {
    const form = document.getElementById(formId);
    if (!form) return {};
    
    const formData = new FormData(form);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    return data;
}

function clearForm(formId) {
    const form = document.getElementById(formId);
    if (form) {
        form.reset();
    }
}

// Date Helper Functions
function formatDate(date, format = 'MM/DD/YYYY') {
    if (!date) return '';
    
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    
    switch (format) {
        case 'MM/DD/YYYY':
            return `${month}/${day}/${year}`;
        case 'DD/MM/YYYY':
            return `${day}/${month}/${year}`;
        case 'YYYY-MM-DD':
            return `${year}-${month}-${day}`;
        default:
            return d.toLocaleDateString();
    }
}

function formatTime(time) {
    if (!time) return '';
    
    const date = new Date(`2000-01-01T${time}`);
    return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    });
}

// Validation Functions
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePassword(password) {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return re.test(password);
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Error Handling
window.addEventListener('error', function(e) {
    console.error('Global Error:', e.error);
    showToast('An unexpected error occurred', 'error');
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled Promise Rejection:', e.reason);
    showToast('An unexpected error occurred', 'error');
});

// Export functions for use in other scripts
window.AppUtils = {
    apiRequest,
    login,
    logout,
    showLoading,
    showToast,
    navigateTo,
    showModal,
    closeModal,
    getFormData,
    clearForm,
    formatDate,
    formatTime,
    validateEmail,
    validatePassword,
    debounce,
    throttle
};
