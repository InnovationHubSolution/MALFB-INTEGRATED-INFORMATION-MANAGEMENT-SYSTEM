/**
 * MALFB - Centralized Routing Configuration
 * Defines all modules, routes, and navigation mappings
 */

const MALFB_ROUTES = {
    // Home and Authentication
    HOME: {
        path: '/',
        name: 'Home',
        display: 'MALFB Dashboard',
        icon: '🏠',
        requiresAuth: false
    },
    DEPARTMENTS: {
        path: '/departments.html',
        name: 'Departments',
        display: 'Select Department',
        icon: '🏛️',
        requiresAuth: false
    },
    LOGIN: {
        path: '/login.html',
        name: 'Login',
        display: 'Login',
        icon: '🔐',
        requiresAuth: false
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
        NFI_INVENTORY: {
            path: '/nfi-inventory.html',
            name: 'NFI Inventory',
            display: 'NFI Inventory',
            icon: '📦',
            description: 'Manage and track inventory items',
            requiresAuth: true,
            department: 'Supply Chain'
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
        EXECUTIVE_TASKS: {
            path: '/executive-tasks.html',
            name: 'Executive Tasks',
            display: 'Executive Tasks',
            icon: '⚡',
            description: 'Manage executive-level tasks',
            requiresAuth: true,
            department: 'Executive'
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
            name: 'FSI',
            display: 'FSI',
            icon: '💼',
            description: 'Financial Strategic Intelligence',
            requiresAuth: true,
            department: 'Finance'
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
 * Navigate to a module after login
 * @param {string} moduleName - The name or display name of the module
 */
function navigateToModule(moduleName) {
    const module = getModuleRoute(moduleName);
    if (module) {
        window.location.href = module.path;
    } else {
        console.error(`Module not found: ${moduleName}`);
        window.location.href = MALFB_ROUTES.HOME.path;
    }
}

/**
 * Navigate to home page
 */
function navigateHome() {
    window.location.href = MALFB_ROUTES.HOME.path;
}

/**
 * Navigate to departments page
 */
function navigateToDepartments() {
    window.location.href = MALFB_ROUTES.DEPARTMENTS.path;
}

/**
 * Navigate to departments page with optional module selection
 * @param {string} moduleName - Optional module name to pre-select
 */
function navigateToLogin(moduleName) {
    if (moduleName) {
        sessionStorage.setItem('selectedModule', moduleName);
    }
    // Navigate to departments page first
    navigateToDepartments();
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

/**
 * Check if user is authenticated
 * @returns {boolean} True if user has active session
 */
function isAuthenticated() {
    return !!sessionStorage.getItem('userEmail');
}

/**
 * Log out user
 */
function logout() {
    sessionStorage.removeItem('userEmail');
    sessionStorage.removeItem('loginTime');
    sessionStorage.removeItem('selectedModule');
    sessionStorage.removeItem('selectedDepartment');
    sessionStorage.removeItem('userDepartment');
    console.log('User logged out');
    navigateHome();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MALFB_ROUTES,
        getAllModules,
        getModuleRoute,
        getModuleRouteByPath,
        getModulesByDepartment,
        getAllDepartments,
        navigateToModule,
        navigateHome,
        navigateToDepartments,
        navigateToLogin,
        isAuthRequired,
        isAuthenticated,
        logout
    };
}
