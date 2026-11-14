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
        MALFB_TRADE_IMS: {
            path: '/MALFB_Trade_IMS.html',
            name: 'MALFB Trade IMS',
            display: 'MALFB Trade IMS',
            icon: '🌐',
            description: 'Trade Information Management — import/export and trade program tracking',
            requiresAuth: true,
            department: 'Operations'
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
        PERFORMANCE_DASHBOARD: {
            path: 'performance-dashboard',
            name: 'Performance Dashboard',
            display: 'Performance Dashboard (alias)',
            icon: '📊',
            description: 'Hash alias for dashboard'
        },
        PROGRAMS: {
            path: 'programs',
            name: 'Strategic Programs',
            display: 'Strategic Programs',
            icon: '🎯',
            description: '5 strategic objectives progress tracking'
        },
        STRATEGIC_PROGRAMS: {
            path: 'strategic-programs',
            name: 'Strategic Programs',
            display: 'Strategic Programs (alias)',
            icon: '🎯',
            description: 'Hash alias for programs'
        },
        DEPARTMENTS: {
            path: 'departments',
            name: 'Departments',
            display: 'Departments',
            icon: '🏢',
            description: 'Department-level performance tracking'
        },
        DEPARTMENT_PERFORMANCE: {
            path: 'department-performance',
            name: 'Department Performance',
            display: 'Department Performance (alias)',
            icon: '🏢',
            description: 'Hash alias for departments'
        },
        UPDATE_PROGRESS: {
            path: 'entry',
            name: 'Update Progress',
            display: 'Update Progress',
            icon: '✏️',
            description: 'Submit quarterly progress updates'
        },
        DATA_ENTRY: {
            path: 'data-entry',
            name: 'Data Entry',
            display: 'Quarterly Data Entry (alias)',
            icon: '✏️',
            description: 'Alias of entry / quarterly data capture'
        },
        PMIS_DATA_ENTRY: {
            path: 'pmis-data-entry',
            name: 'PMIS Data Entry',
            display: 'PMIS Data Entry (alias)',
            icon: '✏️',
            description: 'Bookmark-friendly alias for Update Progress'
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
        PERFORMANCE_REPORTS: {
            path: 'performance-reports',
            name: 'Performance Reports',
            display: 'Performance Reports (alias)',
            icon: '📑',
            description: 'Hash alias for reports hub'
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

    // Project Management Sub-Routes (hash paths on project-management.html)
    PROJECT_MANAGEMENT: {
        HOME: {
            path: 'home',
            name: 'PMU Database',
            display: 'PMU Database',
            icon: '🏠',
            description: 'All project categories dashboard'
        },
        DASHBOARD: {
            path: 'dashboard',
            name: 'Dashboard',
            display: 'Projects Dashboard',
            icon: '📊',
            description: 'Overview of all projects (alias of home)'
        },
        ACTIVE_PROJECTS: {
            path: 'active',
            name: 'Active Projects',
            display: 'Active Projects',
            icon: '🟢',
            description: 'Currently active projects (alias of home)'
        },
        MILESTONES: {
            path: 'milestones',
            name: 'Milestones',
            display: 'Milestones',
            icon: '🎯',
            description: 'Project milestones (alias of home)'
        },
        GIP_PROJECTS: {
            path: 'gip-projects',
            name: 'GIP Projects',
            display: 'MALFB GIP Projects',
            icon: '🌾',
            description: 'Government Investment Portfolio by department'
        },
        EXTERNAL_MINISTRY: {
            path: 'external-ministry',
            name: 'External Ministry GIP',
            display: 'External Ministry GIP Projects',
            icon: '🤝',
            description: 'Partner ministry projects register'
        },
        SOE_PROJECTS: {
            path: 'soe-projects',
            name: 'SOE Projects',
            display: 'SOE Project Register',
            icon: '🏢',
            description: 'State-owned enterprise projects'
        },
        IN_KIND: {
            path: 'in-kind-partnerships',
            name: 'In-Kind Partnerships',
            display: 'In-Kind Partnership Register',
            icon: '🤲',
            description: 'Bilateral and multilateral in-kind support'
        },
        PORTFOLIO_REPORTS: {
            path: 'portfolio-reports',
            name: 'Portfolio Reports',
            display: 'Portfolio Reports & Exports',
            icon: '📑',
            description: 'PDF, Excel, and donor reporting exports'
        },
        REPORTS: {
            path: 'reports',
            name: 'Reports',
            display: 'Project Reports',
            icon: '📄',
            description: 'Alias of portfolio reports'
        },
        ADMIN: {
            path: 'admin',
            name: 'Administration',
            display: 'Add New Project',
            icon: '➕',
            description: 'Project and system administration'
        },
        ADMIN_USERS: {
            path: 'admin-users',
            name: 'Users & Access',
            display: 'Users & Access',
            icon: '👤',
            description: 'User management'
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

    // FPIFSTS / FSI — Farm-to-Public Institution Food Supply (see fsi.html + fsi.js)
    FSI: {
        NATIONAL_DASHBOARD: {
            path: 'national-dashboard',
            name: 'National Dashboard',
            display: 'National Dashboard',
            icon: '📊',
            description: 'FPIFSTS national overview'
        },
        // Aliases for #institutions: public-institution-register (see fsi.js)
        INSTITUTIONS: {
            path: 'institutions',
            name: 'Public Institution Register',
            display: 'Public Institution Register',
            icon: '🏛️',
            description: 'Schools, hospitals, correctional, boarding, disaster relief'
        },
        FARMERS_SUPPLIERS: {
            path: 'farmers-suppliers',
            name: 'Farmer & Supplier Register',
            display: 'Farmer & Supplier Register',
            icon: '🌾',
            description: 'Registered farmers, coops, vendors, distributors'
        },
        // Canonical hash: #record-purchase. Aliases #record-food-purchase and #records-purchase are registered in fsi.js only.
        RECORD_PURCHASE: {
            path: 'record-purchase',
            name: 'Record Food Purchase',
            display: 'Record Food Purchase',
            icon: '🛒',
            description: 'Log institution food purchases (national DB + nutrition)'
        },
        PURCHASE_HISTORY: {
            path: 'purchase-history',
            name: 'Purchase History',
            display: 'Purchase History',
            icon: '📜',
            description: 'Historical procurement ledger'
        },
        MARKET_PRICES: {
            path: 'market-prices',
            name: 'Market Price Monitor',
            display: 'Market Price Monitor',
            icon: '💹',
            description: 'Market and import parity prices'
        },
        NUTRITION_MONITORING: {
            path: 'nutrition-monitoring',
            name: 'Nutrition Monitoring',
            display: 'Nutrition Monitoring',
            icon: '🥗',
            description: 'Institution nutrition adequacy'
        },
        SUPPLY_FORECASTING: {
            path: 'supply-forecasting',
            name: 'Supply Forecasting Module',
            display: 'Supply Forecasting Module',
            icon: '📈',
            description: 'Demand and supply forecasts'
        },
        LOCAL_SOURCING: {
            path: 'local-sourcing',
            name: 'Local Sourcing Tracker',
            display: 'Local Sourcing Tracker',
            icon: '🧭',
            description: 'Local vs imported sourcing analytics'
        },
        REPORTS_EXPORT: {
            path: 'reports-export',
            name: 'Reports & Export',
            display: 'Reports & Export',
            icon: '📤',
            description: 'Reports and data export'
        },
        FARMER_REGISTRATION: {
            path: 'farmer-registration',
            name: 'Farmer Registration',
            display: 'Farmer Registration',
            icon: '📝',
            description: 'Onboard suppliers'
        },
        SETTINGS: {
            path: 'settings',
            name: 'Settings',
            display: 'Settings',
            icon: '⚙️',
            description: 'FPIFSTS configuration'
        },
        LEGACY_DASHBOARD: {
            path: 'dashboard',
            name: 'National Dashboard',
            display: 'National Dashboard (legacy #)',
            icon: '📊',
            description: 'Alias for national-dashboard'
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
    },

    // MALFB Trade IMS — hash routes (see malfb-trade-ims.js + MALFB_Trade_IMS.html)
    MALFB_TRADE_IMS: {
        NATIONAL_DASHBOARD: {
            path: 'national-dashboard',
            name: 'National Trade Dashboard',
            display: 'National Trade Dashboard',
            icon: '🏠',
            description: 'Ag import/export overview'
        },
        TRADE_BALANCE: {
            path: 'trade-balance',
            name: 'Trade Balance — Historical Analysis',
            display: 'Trade Balance',
            icon: '🔭',
            description: 'Historical export vs import trends and annual table'
        },
        PERFORMANCE_INDEX: {
            path: 'performance-index',
            name: 'MALFB Performance Index',
            display: 'MALFB Performance Index',
            icon: '✨',
            description: 'Composite trade and program performance index'
        },
        EXPORT_PERFORMANCE: {
            path: 'export-performance',
            name: 'Export Performance Analysis',
            display: 'Export Performance',
            icon: '📊',
            description: 'Commodity table, destinations, opportunities'
        },
        KAVA_EXPORTS: {
            path: 'kava-exports',
            name: 'Kava Exports',
            display: 'Kava Exports',
            icon: '☘',
            description: 'Prepared kava and export markets'
        },
        BEEF_CATTLE: {
            path: 'beef-cattle',
            name: 'Beef & Cattle',
            display: 'Beef & Cattle',
            icon: '🐄',
            description: 'Live cattle and beef exports'
        },
        COCONUT_PRODUCTS: {
            path: 'coconut-products',
            name: 'Coconut Products',
            display: 'Coconut Products',
            icon: '🥥',
            description: 'Copra, oil, and processing'
        },
        CACAO_COFFEE_TIMBER: {
            path: 'cacao-coffee-timber',
            name: 'Cacao, Coffee, Timber',
            display: 'Cacao, Coffee, Timber',
            icon: '🌿',
            description: 'Wood and tree-crop export lines'
        },
        IMPORT_MONITORING: {
            path: 'import-monitoring',
            name: 'Import Monitoring',
            display: 'Import Monitoring',
            icon: '📥',
            description: 'Import values, alerts, and risk flags'
        },
        FOOD_IMPORTS: {
            path: 'food-imports',
            name: 'Food Import Monitoring',
            display: 'Food Import Monitoring',
            icon: '🍽',
            description: 'Food imports vs local production capacity'
        },
        IMPORT_SUBSTITUTION: {
            path: 'import-substitution',
            name: 'Import Substitution Tracker',
            display: 'Import Substitution Tracker',
            icon: '🔄',
            description: 'Substitution savings by category (2021–2026)'
        },
        LOCAL_PRODUCTION_DATA: {
            path: 'local-production-data',
            name: 'Local Production Data',
            display: 'Local Production Data',
            icon: '🌽',
            description: 'National and program production indicators'
        },
        DOMESTIC_DEMAND_ANALYSIS: {
            path: 'domestic-demand-analysis',
            name: 'Domestic Demand Analysis',
            display: 'Domestic Demand Analysis',
            icon: '🏟',
            description: 'Domestic consumption and demand drivers'
        },
        EXTERNAL_MARKET_DEMAND: {
            path: 'external-market-demand',
            name: 'External Market Demand',
            display: 'External Market Demand',
            icon: '🌐',
            description: 'Buyer demand and export pipelines'
        },
        VBS_DATA_INTEGRATION: {
            path: 'vbs-data-integration',
            name: 'VBS Data Integration',
            display: 'VBS Data Integration',
            icon: '📊',
            description: 'VBS / customs sync and data quality'
        },
        WORLD_MARKET_PRICES: {
            path: 'world-market-prices',
            name: 'World Market Prices',
            display: 'World Market Prices',
            icon: '💰',
            description: 'International commodity benchmarks'
        },
        REPORTS_EXPORT: {
            path: 'reports-export',
            name: 'Reports & Export',
            display: 'Reports & Export',
            icon: '📄',
            description: 'Ministry reports and data extracts'
        },
        // Legacy hashes (see LEGACY_ROUTE in malfb-trade-ims.js)
        EXPORT_TRENDS: {
            path: 'export-trends',
            name: 'Export trends',
            display: 'Export trends (→ Export Performance)',
            icon: '📈',
            description: 'Alias route'
        },
        IMPORT_SUBSTITUTION_OUTLOOK: {
            path: 'import-substitution-outlook',
            name: 'Import substitution outlook',
            display: 'Substitution outlook (→ Import Substitution)',
            icon: '🔁',
            description: 'Alias route'
        },
        TRADE_PROMOTION: {
            path: 'trade-promotion',
            name: 'Trade promotion data',
            display: 'Trade promotion (→ External Market Demand)',
            icon: '★',
            description: 'Alias route'
        },
        VBS_CUSTOMS: {
            path: 'vbs-customs',
            name: 'VBS / customs integration',
            display: 'VBS / customs (→ VBS Data Integration)',
            icon: '⬡',
            description: 'Alias route'
        },
        HISTORICAL_ANALYSIS: {
            path: 'historical-analysis',
            name: 'Historical trade analysis',
            display: 'Historical analysis (→ Trade Balance)',
            icon: '📈',
            description: 'Alias route'
        },
        FOOD_IMPORT_MONITORING_ALIAS: {
            path: 'food-import-monitoring',
            name: 'Food import monitoring',
            display: 'Food import monitoring (alias)',
            icon: '🍽',
            description: 'Alias → food-imports'
        },
        SUBSTITUTION_TRACKER_ALIAS: {
            path: 'import-substitution-tracker',
            name: 'Import substitution tracker',
            display: 'Substitution tracker (alias)',
            icon: '🔄',
            description: 'Alias → import-substitution'
        },
        DOMESTIC_DEMAND_ALIAS: {
            path: 'domestic-demand',
            name: 'Domestic demand',
            display: 'Domestic demand (alias)',
            icon: '🏟',
            description: 'Alias → domestic-demand-analysis'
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
        'MALFB Executive Todo': 'MALFB_EXECUTIVE_TODO',
        'MALFB Trade IMS': 'MALFB_TRADE_IMS'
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

