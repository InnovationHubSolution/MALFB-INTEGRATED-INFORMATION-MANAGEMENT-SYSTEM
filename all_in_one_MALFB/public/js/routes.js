/**
 * MALFB - Centralized Routing Configuration
 * Defines all modules, routes, and navigation mappings
 */

// Department Configuration with Logos, Colors and Full Names
const MALFB_DEPARTMENTS = {
    'Administration': {
        logo: '🏛️',
        color: '#2C3E50',
        bgColor: '#E8EAF6',
        name: 'Administration',
        fullName: 'Administration & Corporate Services'
    },
    'Operations': {
        logo: '⚙️',
        color: '#16A085',
        bgColor: '#E0F2F1',
        name: 'Operations',
        fullName: 'Operations & Procurement'
    },
    'Supply Chain': {
        logo: '📦',
        color: '#2980B9',
        bgColor: '#E3F2FD',
        name: 'Supply Chain',
        fullName: 'Supply Chain Management'
    },
    'Planning': {
        logo: '📈',
        color: '#8E44AD',
        bgColor: '#F3E5F5',
        name: 'Planning & M&E',
        fullName: 'Planning & Policy'
    },
    'Executive': {
        logo: '👔',
        color: '#C0392B',
        bgColor: '#FDECEA',
        name: 'Executive Office',
        fullName: 'Executive Office'
    },
    'Finance': {
        logo: '💰',
        color: '#D68910',
        bgColor: '#FFF8E1',
        name: 'Finance',
        fullName: 'Finance & Accounting'
    },
    'Livestock': {
        logo: '🐄',
        color: '#27AE60',
        bgColor: '#E8F5E9',
        name: 'Livestock Department',
        fullName: 'Department of Livestock'
    },
    'Agriculture': {
        logo: '🌾',
        color: '#E67E22',
        bgColor: '#FFF3E0',
        name: 'Agriculture (DARD)',
        fullName: 'Department of Agriculture & Rural Development'
    },
    'DARD': {
        logo: '🌾',
        color: '#558B2F',
        bgColor: '#F1F8E9',
        name: 'Agriculture (DARD)',
        fullName: 'Department of Agriculture & Rural Development'
    },
    'Forestry': {
        logo: '🌲',
        color: '#1E8449',
        bgColor: '#E8F5E9',
        name: 'Forestry Department',
        fullName: 'Department of Forests'
    },
    'Forests': {
        logo: '🌲',
        color: '#2E7D32',
        bgColor: '#E8F5E9',
        name: 'Forestry Department',
        fullName: 'Department of Forests'
    },
    'Biosecurity': {
        logo: '🛡️',
        color: '#C0392B',
        bgColor: '#FFEBEE',
        name: 'Biosecurity',
        fullName: 'Biosecurity Vanuatu'
    },
    'Corporate': {
        logo: '🏢',
        color: '#34495E',
        bgColor: '#ECEFF1',
        name: 'Corporate Services',
        fullName: 'Corporate Services'
    }
};

/**
 * Get department information including logo (used by module pages)
 * @param {string} deptName - Department name
 * @returns {Object} Department configuration
 */
function getDepartmentInfo(deptName) {
    return MALFB_DEPARTMENTS[deptName] || {
        logo: '📋',
        color: '#7F8C8D',
        bgColor: '#ECEFF1',
        name: deptName || 'MALFB',
        fullName: deptName || 'MALFB'
    };
}

/**
 * Get department configuration (alias for getDepartmentInfo)
 * @param {string} departmentName - Name of the department
 * @returns {Object|null} Department configuration or null
 */
function getDepartmentConfig(departmentName) {
    return MALFB_DEPARTMENTS[departmentName] || null;
}

/**
 * Get department logo emoji
 * @param {string} departmentName - Name of the department
 * @returns {string} Department logo emoji
 */
function getDepartmentLogo(departmentName) {
    const dept = MALFB_DEPARTMENTS[departmentName];
    return dept ? dept.logo : '🏛️';
}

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

// ================================
// DEPARTMENT CONFIGURATION
// ================================
// (Merged into top of file — see MALFB_DEPARTMENTS above)

/**
 * Get module's department info
 * @param {string} modulePath - Path of the module (e.g., '/annual-business-plan.html')
 * @returns {Object|null} Department config with module info
 */
function getModuleDepartmentInfo(modulePath) {
    // Normalize path
    const normalizedPath = modulePath.startsWith('/') ? modulePath : '/' + modulePath;

    // Find module by path
    const module = getModuleRouteByPath(normalizedPath);

    if (module && module.department) {
        const deptConfig = getDepartmentConfig(module.department);
        return {
            ...deptConfig,
            departmentName: module.department,
            moduleName: module.display,
            moduleIcon: module.icon
        };
    }

    return null;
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
 * Navigate to home page.
 */
function navigateHome() {
    window.location.href = MALFB_ROUTES.HOME.path;
}

// ================================
// SUB-ROUTES CONFIGURATION
// ================================

/**
 * Sub-routes for modules with internal navigation
 * Each module can have multiple views/sections accessible via hash routing
 */
const MALFB_SUB_ROUTES = {
    // Annual Business Plan Tracker Sub-Routes
    ANNUAL_BUSINESS_PLAN: {
        DASHBOARD: {
            path: 'dashboard',
            name: 'Dashboard',
            display: 'Performance Dashboard',
            icon: '🏠',
            description: 'Overview of business plan performance metrics'
        },
        PROGRAMS: {
            path: 'programs',
            name: 'Strategic Programs',
            display: 'Strategic Programs',
            icon: '🎯',
            description: '5 strategic objectives progress tracking'
        },
        DEPARTMENTS: {
            path: 'departments',
            name: 'Departments',
            display: 'Departments',
            icon: '🏢',
            description: 'Department-level performance tracking'
        },
        UPDATE_PROGRESS: {
            path: 'entry',
            name: 'Update Progress',
            display: 'Update Progress',
            icon: '✏️',
            description: 'Submit quarterly progress updates'
        },
        SUB_PROGRAMS: {
            path: 'subprograms',
            name: 'Sub-Programs',
            display: 'Sub-Programs',
            icon: '📋',
            description: 'All 32 sub-programs tracking',
            badge: '32'
        },
        BEHIND_SCHEDULE: {
            path: 'behind-schedule',
            name: 'Behind Schedule',
            display: 'Behind Schedule',
            icon: '⚠️',
            description: 'Sub-programs requiring immediate action',
            badge: '7'
        },
        ON_TRACK: {
            path: 'on-track',
            name: 'On Track',
            display: 'On Track',
            icon: '✅',
            description: 'Sub-programs meeting targets',
            badge: '19'
        },
        REPORTS: {
            path: 'reports',
            name: 'Reports',
            display: 'Reports',
            icon: '📊',
            description: 'Quarterly and annual reports'
        },
        QUARTERLY_REPORT: {
            path: 'quarterly-report',
            name: 'Quarterly Report',
            display: 'Quarterly Report',
            icon: '📊',
            description: 'Quarterly progress report generation'
        },
        KPI_SUMMARY: {
            path: 'kpi-summary',
            name: 'KPI Summary',
            display: 'KPI Summary',
            icon: '📈',
            description: 'Key Performance Indicators summary'
        },
        BUDGET_UTILISATION: {
            path: 'budget-utilisation',
            name: 'Budget Utilisation',
            display: 'Budget Utilisation',
            icon: '💰',
            description: 'Budget tracking and utilization analysis'
        },
        SETTINGS: {
            path: 'settings',
            name: 'Settings',
            display: 'Settings',
            icon: '⚙️',
            description: 'Module settings and configuration'
        }
    },

    // Project Management Sub-Routes
    PROJECT_MANAGEMENT: {
        DASHBOARD: {
            path: 'dashboard',
            name: 'Dashboard',
            display: 'Projects Dashboard',
            icon: '📊',
            description: 'Overview of all projects'
        },
        ACTIVE_PROJECTS: {
            path: 'active',
            name: 'Active Projects',
            display: 'Active Projects',
            icon: '🟢',
            description: 'Currently active projects'
        },
        MILESTONES: {
            path: 'milestones',
            name: 'Milestones',
            display: 'Milestones',
            icon: '🎯',
            description: 'Project milestones tracking'
        },
        REPORTS: {
            path: 'reports',
            name: 'Reports',
            display: 'Project Reports',
            icon: '📄',
            description: 'Project progress reports'
        }
    },

    // Procurement Sub-Routes
    PROCUREMENT: {
        DASHBOARD: {
            path: 'dashboard',
            name: 'Dashboard',
            display: 'Procurement Dashboard',
            icon: '🛒',
            description: 'Procurement overview'
        },
        REQUESTS: {
            path: 'requests',
            name: 'Requests',
            display: 'Procurement Requests',
            icon: '📝',
            description: 'Manage procurement requests'
        },
        ORDERS: {
            path: 'orders',
            name: 'Orders',
            display: 'Purchase Orders',
            icon: '📦',
            description: 'Active purchase orders'
        },
        VENDORS: {
            path: 'vendors',
            name: 'Vendors',
            display: 'Vendor Management',
            icon: '🏪',
            description: 'Vendor information and performance'
        }
    },

    // NFI Management System Sub-Routes
    NFI_MANAGEMENT_SYSTEM: {
        DASHBOARD: {
            path: 'dashboard',
            name: 'Dashboard',
            display: 'NFI Dashboard',
            icon: '📋',
            description: 'NFI program overview'
        },
        PROGRAMS: {
            path: 'programs',
            name: 'Programs',
            display: 'NFI Programs',
            icon: '📁',
            description: 'Active NFI programs'
        },
        BENEFICIARIES: {
            path: 'beneficiaries',
            name: 'Beneficiaries',
            display: 'Beneficiaries',
            icon: '👥',
            description: 'Beneficiary management'
        },
        DISTRIBUTION: {
            path: 'distribution',
            name: 'Distribution',
            display: 'Distribution Tracking',
            icon: '🚚',
            description: 'Item distribution tracking'
        }
    },

    // Livestock Management Sub-Routes
    LIVESTOCK_MANAGEMENT: {
        DASHBOARD: {
            path: 'dashboard',
            name: 'Dashboard',
            display: 'Livestock Dashboard',
            icon: '🐄',
            description: 'Livestock overview'
        },
        BREEDING: {
            path: 'breeding',
            name: 'Breeding',
            display: 'Breeding Programs',
            icon: '🐃',
            description: 'Breeding program management'
        },
        HEALTH: {
            path: 'health',
            name: 'Health',
            display: 'Animal Health',
            icon: '💉',
            description: 'Health monitoring and vaccination'
        },
        PRODUCTION: {
            path: 'production',
            name: 'Production',
            display: 'Production Tracking',
            icon: '📊',
            description: 'Production metrics and analysis'
        }
    },

    // FSI (Farm-to-Public Institution Food Supply Tracking) Sub-Routes
    FSI: {
        DASHBOARD: {
            path: 'dashboard',
            name: 'Dashboard',
            display: 'FSI Dashboard',
            icon: '💼',
            description: 'Food supply tracking overview'
        },
        SUPPLIERS: {
            path: 'suppliers',
            name: 'Suppliers',
            display: 'Farm Suppliers',
            icon: '🌾',
            description: 'Registered farm suppliers'
        },
        INSTITUTIONS: {
            path: 'institutions',
            name: 'Institutions',
            display: 'Public Institutions',
            icon: '🏛️',
            description: 'Public institution clients'
        },
        SUPPLY_ORDERS: {
            path: 'orders',
            name: 'Supply Orders',
            display: 'Supply Orders',
            icon: '📋',
            description: 'Active supply orders'
        },
        DELIVERIES: {
            path: 'deliveries',
            name: 'Deliveries',
            display: 'Delivery Tracking',
            icon: '🚚',
            description: 'Delivery status and tracking'
        },
        PRODUCTS: {
            path: 'products',
            name: 'Products',
            display: 'Product Catalog',
            icon: '🥬',
            description: 'Available farm products'
        },
        REPORTS: {
            path: 'reports',
            name: 'Reports',
            display: 'Reports & Analytics',
            icon: '📊',
            description: 'Supply chain reports'
        }
    },

    // MALFB Executive Todo Sub-Routes
    MALFB_EXECUTIVE_TODO: {
        DASHBOARD: {
            path: 'dashboard',
            name: 'Dashboard',
            display: 'Dashboard Overview',
            icon: '🏠',
            description: 'Executive task overview'
        },
        MEETINGS: {
            path: 'meetings',
            name: 'Meetings',
            display: 'Meetings',
            icon: '📅',
            description: 'Meeting records and decisions'
        },
        TASKS_ALL: {
            path: 'tasks-all',
            name: 'All Tasks',
            display: 'All Tasks',
            icon: '📋',
            description: 'All active tasks'
        },
        MY_TASKS: {
            path: 'my-tasks',
            name: 'My Tasks',
            display: 'My Tasks',
            icon: '✅',
            description: 'Tasks assigned to me'
        },
        OVERDUE: {
            path: 'overdue',
            name: 'Overdue',
            display: 'Overdue Tasks',
            icon: '⚠️',
            description: 'Overdue tasks requiring action'
        },
        PERFORMANCE: {
            path: 'performance',
            name: 'Performance',
            display: 'Officer Performance',
            icon: '📊',
            description: 'Officer task performance metrics'
        },
        EMAIL_LOG: {
            path: 'email-log',
            name: 'Email Log',
            display: 'Email Notifications',
            icon: '📧',
            description: 'Email notification log'
        },
        NEW_TASK: {
            path: 'new-task',
            name: 'New Task',
            display: 'Create New Task',
            icon: '➕',
            description: 'Create a new task'
        },
        RECORD_MEETING: {
            path: 'record-meeting',
            name: 'Record Meeting',
            display: 'Record Meeting',
            icon: '🗓️',
            description: 'Record meeting minutes and decisions'
        }
    }
};

/**
 * Get sub-routes for a specific module
 * @param {string} moduleName - Name of the module
 * @returns {Object|null} Sub-routes configuration or null
 */
function getModuleSubRoutes(moduleName) {
    // Map module names to sub-route keys
    const moduleMap = {
        'Annual Business Plan Tracker': 'ANNUAL_BUSINESS_PLAN',
        'Project Management': 'PROJECT_MANAGEMENT',
        'Procurement': 'PROCUREMENT',
        'NFI Management System': 'NFI_MANAGEMENT_SYSTEM',
        'Livestock Management': 'LIVESTOCK_MANAGEMENT',
        'FPIFSTS': 'FSI',
        'MALFB Executive Todo': 'MALFB_EXECUTIVE_TODO'
    };

    const subRouteKey = moduleMap[moduleName];
    return subRouteKey ? MALFB_SUB_ROUTES[subRouteKey] : null;
}

/**
 * Check if a module has sub-routes
 * @param {string} moduleName - Name of the module
 * @returns {boolean} True if module has sub-routes
 */
function hasSubRoutes(moduleName) {
    return getModuleSubRoutes(moduleName) !== null;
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

