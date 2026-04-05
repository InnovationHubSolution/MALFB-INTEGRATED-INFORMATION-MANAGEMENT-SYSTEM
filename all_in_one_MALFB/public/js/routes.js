/**
 * MALFB - Centralized Routing Configuration
 * Defines all modules, routes, and navigation mappings
 */

const MALFB_ROUTES = {
    // Home and Authentication
    HOME: {
        path: '/',
        name: 'Home',
        display: 'MALFB Home',
        icon: '🏠',
        requiresAuth: false
    },
    LOGIN: {
        path: '/login.html',
        name: 'Login',
        display: 'Login',
        icon: '🔐',
        requiresAuth: false
    },
    DASHBOARD: {
        path: '/dashboard.html',
        name: 'Dashboard',
        display: 'My Dashboard',
        icon: '🗂️',
        requiresAuth: true
    },
    ADMIN: {
        path: '/admin.html',
        name: 'Admin Panel',
        display: 'System Admin Panel',
        icon: '⚙️',
        requiresAuth: true,
        adminOnly: true
    },

    // Core Modules
    MODULES: {
        PROJECT_MANAGEMENT: {
            path: '/project-management.html',
            name: 'Project Management',
            display: 'Project Management',
            icon: '📊',
            description: 'Track projects and milestones',
            requiresAuth: true,
            department: 'Administration'
        },
        PROCUREMENT: {
            path: '/procurement.html',
            name: 'Procurement',
            display: 'Procurement',
            icon: '🛒',
            description: 'Handle procurement requests and orders',
            requiresAuth: true,
            department: 'Operations'
        },
        NFI_MANAGEMENT_SYSTEM: {
            path: '/nfi-management-system.html',
            name: 'NFI Management System',
            display: 'NFI Management System',
            icon: '📋',
            description: 'Comprehensive NFI program lifecycle management',
            requiresAuth: true,
            department: 'Supply Chain'
        },
        ANNUAL_BUSINESS_PLAN: {
            path: '/annual-business-plan.html',
            name: 'Annual Business Plan Tracker',
            display: 'Annual Business Plan Tracker',
            icon: '📈',
            description: 'Track business plan progress',
            requiresAuth: true,
            department: 'Planning'
        },
        MALFB_EXECUTIVE_TODO: {
            path: '/malfb-executive-todo.html',
            name: 'MALFB Executive Todo',
            display: 'MALFB Executive Todo',
            icon: '📝',
            description: 'Executive IMS with decision tracking',
            requiresAuth: true,
            department: 'Executive'
        },
        FSI: {
            path: '/fsi.html',
            name: 'FPIFSTS',
            display: 'FPIFSTS',
            icon: '💼',
            description: 'Farm-to-Public Institution Food Supply Tracking System',
            requiresAuth: true,
            department: 'Finance'
        },
        LIVESTOCK_MANAGEMENT: {
            path: '/livestock-management.html',
            name: 'Livestock Management',
            display: 'Livestock Management',
            icon: '🐄',
            description: 'Livestock breeding, health, and production tracking',
            requiresAuth: true,
            department: 'Livestock'
        },
        EXECUTIVE_TASKS: {
            path: '/executive-tasks.html',
            name: 'Executive Tasks',
            display: 'Executive Tasks',
            icon: '📋',
            description: 'Executive-level task management and assignments',
            requiresAuth: true,
            department: 'Executive'
        },
        NFI_INVENTORY: {
            path: '/nfi-inventory.html',
            name: 'NFI Inventory',
            display: 'NFI Inventory',
            icon: '📦',
            description: 'Non-Food Items inventory management and tracking',
            requiresAuth: true,
            department: 'Supply Chain'
        }
    }
};

/**
 * Get all available modules for display on home page
 * @returns {Array} Array of module configurations
 */
function getAllModules() {
    return Object.values(MALFB_ROUTES.MODULES);
}

/**
 * Get a module route by name
 * @param {string} moduleName - The name of the module
 * @returns {Object|null} Module configuration or null if not found
 */
function getModuleRoute(moduleName) {
    const modules = MALFB_ROUTES.MODULES;
    for (let key in modules) {
        const module = modules[key];
        if (module.name === moduleName || module.display === moduleName) {
            return module;
        }
    }
    return null;
}

/**
 * Get a module route by path
 * @param {string} modulePath - The path of the module
 * @returns {Object|null} Module configuration or null if not found
 */
function getModuleRouteByPath(modulePath) {
    const modules = MALFB_ROUTES.MODULES;
    for (let key in modules) {
        const module = modules[key];
        if (module.path === modulePath) {
            return module;
        }
    }
    return null;
}

/**
 * Get modules filtered by department
 * @param {string} department - The department to filter by
 * @returns {Array} Array of modules in the specified department
 */
function getModulesByDepartment(department) {
    return getAllModules().filter(module => module.department === department);
}

/**
 * Get all unique departments
 * @returns {Array} Array of department names
 */
function getAllDepartments() {
    const departments = new Set();
    getAllModules().forEach(module => {
        if (module.department) {
            departments.add(module.department);
        }
    });
    return Array.from(departments).sort();
}

/**
 * Navigate to the unified login page.
 */
function navigateToLogin() {
    window.location.href = MALFB_ROUTES.LOGIN.path;
}

/**
 * Navigate to the user dashboard.
 */
function navigateToDashboard() {
    window.location.href = MALFB_ROUTES.DASHBOARD.path;
}

/**
 * Navigate to the System Admin panel.
 */
function navigateToAdmin() {
    window.location.href = MALFB_ROUTES.ADMIN.path;
}

/**
 * Navigate to a specific module by name.
 * @param {string} moduleName - The module name or display name
 */
function navigateToModule(moduleName) {
    const route = getModuleRoute(moduleName);
    if (route) {
        sessionStorage.setItem('selectedModule', route.name);
        window.location.href = route.path;
    } else {
        console.warn('Module not found:', moduleName);
        navigateToDashboard();
    }
}

/**
 * Navigate to home page.
 */
function navigateHome() {
    // After login, home = dashboard
    if (sessionStorage.getItem('userEmail')) {
        navigateToDashboard();
    } else {
        navigateToLogin();
    }
}

/**
 * Log the current user out and return to login page.
 */
function logout() {
    sessionStorage.removeItem('userEmail');
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('userDepartment');
    sessionStorage.removeItem('userId');
    sessionStorage.removeItem('userPermissions');
    sessionStorage.removeItem('loginTime');
    navigateToLogin();
}

/**
 * Check if current page is behind auth wall
 * @returns {boolean} True if authentication is required
 */
function isAuthRequired() {
    const currentPath = window.location.pathname;
    const module = getModuleRouteByPath(currentPath);
    return module ? module.requiresAuth : false;
}

// ── Legacy compatibility ──────────────────────────────────────────────────────
/** @deprecated Use navigateToLogin() */
function navigateToDepartments() { navigateToLogin(); }

/**
 * Check if the current user is authenticated.
 * @returns {boolean} True if authenticated
 */
function isAuthenticated() {
    if (window.MALFB_AUTH && typeof window.MALFB_AUTH.isAuthenticated === 'function') {
        return window.MALFB_AUTH.isAuthenticated();
    }
    return !!sessionStorage.getItem('userEmail');
}

