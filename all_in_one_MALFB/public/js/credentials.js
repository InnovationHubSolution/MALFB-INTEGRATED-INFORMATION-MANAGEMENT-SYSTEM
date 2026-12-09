/**
 * MALFB - Unified User Credentials & Permission System
 *
 * Each user has a defined set of module permissions.
 * The System Admin can manage users and permissions via the Admin Panel.
 * Admin changes are persisted in localStorage under 'malfb_users'.
 *
 * IMPORTANT: Passwords are plaintext for demo purposes only.
 * In production, use a proper backend with hashed credentials.
 */

// Module permission keys (must match MALFB_ROUTES.MODULES keys)
const MODULE_KEYS = [
    'FPIFSTS'
];

// ─── Role Registry ────────────────────────────────────────────────────────────
const ROLES = {
    ROLE_SYSADMIN: { code: 'ROLE_SYSADMIN', display: 'System Administrator' },
    ROLE_MINISTER: { code: 'ROLE_MINISTER', display: 'Minister' },
    ROLE_DG: { code: 'ROLE_DG', display: 'Director General' },
    ROLE_DIRECTOR: { code: 'ROLE_DIRECTOR', display: 'Department Director' },
    ROLE_PM: { code: 'ROLE_PM', display: 'Project Manager' },
    ROLE_PROCUREMENT: { code: 'ROLE_PROCUREMENT', display: 'Procurement Officer' },
    ROLE_WAREHOUSE: { code: 'ROLE_WAREHOUSE', display: 'Warehouse Officer' },
    ROLE_ME: { code: 'ROLE_ME', display: 'M&E Officer' },
    ROLE_INSTITUTION: { code: 'ROLE_INSTITUTION', display: 'Institution Officer' },
    ROLE_USER: { code: 'ROLE_USER', display: 'General User' }
};

// Default user registry — used when no localStorage override exists
const DEFAULT_USERS = [
    // ── System Level ─────────────────────────────────────────────────────────
    {
        id: 'u_sysadmin',
        email: 'admin@malfb.gov.vu',
        password: 'malfb2026',
        name: 'System Administrator',
        role: 'System Administrator',
        roleCode: 'ROLE_SYSADMIN',
        department: 'System',
        permissions: ['*']
    },
    // ── Executive Level ───────────────────────────────────────────────────────
    {
        id: 'u_minister',
        email: 'minister@malfb.gov.vu',
        password: 'minister2026',
        name: 'Minister',
        role: 'Minister',
        roleCode: 'ROLE_MINISTER',
        department: 'Executive',
        permissions: ['*'],  // All modules visible — view only enforced by auth-guard
        viewOnly: true
    },
    {
        id: 'u_dg',
        email: 'dg@malfb.gov.vu',
        password: 'director2026',
        name: 'Director General',
        role: 'Director General',
        roleCode: 'ROLE_DG',
        department: 'Executive',
        permissions: ['*']
    },
    // ── Department Directors ──────────────────────────────────────────────────
    {
        id: 'u_bio_dir',
        email: 'biosecurity@malfb.gov.vu',
        password: 'biosecurity2026',
        name: 'Director of Biosecurity',
        role: 'Department Director',
        roleCode: 'ROLE_DIRECTOR',
        department: 'Department of Biosecurity',
        permissions: ['Project Management', 'Annual Business Plan Tracker', 'MALFB Executive Todo', 'NFI Management System', 'Procurement', 'MALFB Trade IMS']
    },
    {
        id: 'u_for_dir',
        email: 'forestry@malfb.gov.vu',
        password: 'forestry2026',
        name: 'Director of Forestry',
        role: 'Department Director',
        roleCode: 'ROLE_DIRECTOR',
        department: 'Department of Forestry',
        permissions: ['Project Management', 'Annual Business Plan Tracker', 'MALFB Executive Todo', 'NFI Management System', 'Procurement', 'MALFB Trade IMS']
    },
    {
        id: 'u_agri_dir',
        email: 'agriculture@malfb.gov.vu',
        password: 'agriculture2026',
        name: 'Director of Agriculture',
        role: 'Department Director',
        roleCode: 'ROLE_DIRECTOR',
        department: 'Department of Agriculture',
        permissions: ['Project Management', 'Annual Business Plan Tracker', 'MALFB Executive Todo', 'NFI Management System', 'Procurement', 'MALFB Trade IMS']
    },
    {
        id: 'u_live_dir',
        email: 'livestock@malfb.gov.vu',
        password: 'livestock2026',
        name: 'Director of Livestock',
        role: 'Department Director',
        roleCode: 'ROLE_DIRECTOR',
        department: 'Department of Livestock',
        permissions: ['Project Management', 'Annual Business Plan Tracker', 'MALFB Executive Todo', 'NFI Management System', 'Procurement', 'MALFB Trade IMS']
    },
    // ── Project Managers ──────────────────────────────────────────────────────
    {
        id: 'u_bio_pm',
        email: 'biosecurity.pm@malfb.gov.vu',
        password: 'bio123',
        name: 'Biosecurity Project Manager',
        role: 'Project Manager',
        roleCode: 'ROLE_PM',
        department: 'Department of Biosecurity',
        permissions: ['Project Management']
    },
    {
        id: 'u_for_pm',
        email: 'forestry.pm@malfb.gov.vu',
        password: 'forest123',
        name: 'Forestry Project Manager',
        role: 'Project Manager',
        roleCode: 'ROLE_PM',
        department: 'Department of Forestry',
        permissions: ['Project Management']
    },
    {
        id: 'u_agri_pm',
        email: 'agriculture.pm@malfb.gov.vu',
        password: 'agri123',
        name: 'Agriculture Project Manager',
        role: 'Project Manager',
        roleCode: 'ROLE_PM',
        department: 'Department of Agriculture',
        permissions: ['Project Management']
    },
    {
        id: 'u_live_pm',
        email: 'livestock.pm@malfb.gov.vu',
        password: 'live123',
        name: 'Livestock Project Manager',
        role: 'Project Manager',
        roleCode: 'ROLE_PM',
        department: 'Department of Livestock',
        permissions: ['Project Management']
    },
    // ── Procurement Officers ───────────────────────────────────────────────────
    {
        id: 'u_bio_proc',
        email: 'biosecurity.procurement@malfb.gov.vu',
        password: 'bio123',
        name: 'Biosecurity Procurement Officer',
        role: 'Procurement Officer',
        roleCode: 'ROLE_PROCUREMENT',
        department: 'Department of Biosecurity',
        permissions: ['Procurement']
    },
    {
        id: 'u_agri_proc',
        email: 'agriculture.procurement@malfb.gov.vu',
        password: 'agri123',
        name: 'Agriculture Procurement Officer',
        role: 'Procurement Officer',
        roleCode: 'ROLE_PROCUREMENT',
        department: 'Department of Agriculture',
        permissions: ['Procurement']
    },
    // ── Warehouse Officers ────────────────────────────────────────────────────
    {
        id: 'u_bio_wh',
        email: 'biosecurity.warehouse@malfb.gov.vu',
        password: 'bio123',
        name: 'Biosecurity Warehouse Officer',
        role: 'Warehouse Officer',
        roleCode: 'ROLE_WAREHOUSE',
        department: 'Department of Biosecurity',
        permissions: ['NFI Management System']
    },
    {
        id: 'u_live_wh',
        email: 'livestock.warehouse@malfb.gov.vu',
        password: 'live123',
        name: 'Livestock Warehouse Officer',
        role: 'Warehouse Officer',
        roleCode: 'ROLE_WAREHOUSE',
        department: 'Department of Livestock',
        permissions: ['NFI Management System']
    },
    // ── M&E Officers ──────────────────────────────────────────────────────────
    {
        id: 'u_bio_me',
        email: 'biosecurity.me@malfb.gov.vu',
        password: 'bio123',
        name: 'Biosecurity M&E Officer',
        role: 'M&E Officer',
        roleCode: 'ROLE_ME',
        department: 'Department of Biosecurity',
        permissions: ['Annual Business Plan Tracker']
    },
    {
        id: 'u_agri_me',
        email: 'agriculture.me@malfb.gov.vu',
        password: 'agri123',
        name: 'Agriculture M&E Officer',
        role: 'M&E Officer',
        roleCode: 'ROLE_ME',
        department: 'Department of Agriculture',
        permissions: ['Annual Business Plan Tracker']
    },
    // ── Institution Officers ───────────────────────────────────────────────────
    {
        id: 'u_fin_inst',
        email: 'finance@malfb.gov.vu',
        password: 'finance2026',
        name: 'Finance Institution Officer',
        role: 'Institution Officer',
        roleCode: 'ROLE_INSTITUTION',
        department: 'Finance',
        permissions: ['FPIFSTS', 'Annual Business Plan Tracker', 'Procurement', 'Project Management', 'MALFB Trade IMS']
    },
    // ── General Users ─────────────────────────────────────────────────────────
    {
        id: 'u_gen_bio',
        email: 'biosecurity.user@malfb.gov.vu',
        password: 'bio123',
        name: 'Biosecurity General User',
        role: 'General User',
        roleCode: 'ROLE_USER',
        department: 'Department of Biosecurity',
        permissions: ['Project Management', 'NFI Management System']
    },
    {
        id: 'u_gen_agri',
        email: 'agriculture.user@malfb.gov.vu',
        password: 'agri123',
        name: 'Agriculture General User',
        role: 'General User',
        roleCode: 'ROLE_USER',
        department: 'Department of Agriculture',
        permissions: ['Project Management', 'NFI Management System']
    },
    // ── Department admins and officers (published demo accounts) ──────────────
    {
        id: 'u_bio_admin',
        email: 'biosecurity.admin@malfb.gov.vu',
        password: 'bio123',
        name: 'Biosecurity Admin',
        role: 'Department Admin',
        roleCode: 'ROLE_DIRECTOR',
        department: 'Department of Biosecurity',
        permissions: ['Project Management', 'Annual Business Plan Tracker', 'MALFB Executive Todo', 'NFI Management System', 'Procurement', 'MALFB Trade IMS']
    },
    {
        id: 'u_bio_officer',
        email: 'biosecurity.officer@malfb.gov.vu',
        password: 'bio123',
        name: 'Biosecurity Officer',
        role: 'Officer',
        roleCode: 'ROLE_USER',
        department: 'Department of Biosecurity',
        permissions: ['Project Management', 'NFI Management System', 'Annual Business Plan Tracker']
    },
    {
        id: 'u_for_admin',
        email: 'forestry.admin@malfb.gov.vu',
        password: 'forest123',
        name: 'Forestry Admin',
        role: 'Department Admin',
        roleCode: 'ROLE_DIRECTOR',
        department: 'Department of Forestry',
        permissions: ['Project Management', 'Annual Business Plan Tracker', 'MALFB Executive Todo', 'NFI Management System', 'Procurement', 'MALFB Trade IMS']
    },
    {
        id: 'u_for_officer',
        email: 'forestry.officer@malfb.gov.vu',
        password: 'forest123',
        name: 'Forestry Officer',
        role: 'Officer',
        roleCode: 'ROLE_USER',
        department: 'Department of Forestry',
        permissions: ['Project Management', 'NFI Management System', 'Annual Business Plan Tracker']
    },
    {
        id: 'u_agri_admin',
        email: 'agriculture.admin@malfb.gov.vu',
        password: 'agri123',
        name: 'Agriculture Admin',
        role: 'Department Admin',
        roleCode: 'ROLE_DIRECTOR',
        department: 'Department of Agriculture',
        permissions: ['Project Management', 'Annual Business Plan Tracker', 'MALFB Executive Todo', 'NFI Management System', 'Procurement', 'MALFB Trade IMS']
    },
    {
        id: 'u_agri_officer',
        email: 'agriculture.officer@malfb.gov.vu',
        password: 'agri123',
        name: 'Agriculture Officer',
        role: 'Officer',
        roleCode: 'ROLE_USER',
        department: 'Department of Agriculture',
        permissions: ['Project Management', 'NFI Management System', 'Annual Business Plan Tracker']
    },
    {
        id: 'u_live_admin',
        email: 'livestock.admin@malfb.gov.vu',
        password: 'live123',
        name: 'Livestock Admin',
        role: 'Department Admin',
        roleCode: 'ROLE_DIRECTOR',
        department: 'Department of Livestock',
        permissions: ['Project Management', 'Annual Business Plan Tracker', 'MALFB Executive Todo', 'NFI Management System', 'Procurement', 'MALFB Trade IMS']
    },
    {
        id: 'u_live_officer',
        email: 'livestock.officer@malfb.gov.vu',
        password: 'live123',
        name: 'Livestock Officer',
        role: 'Officer',
        roleCode: 'ROLE_USER',
        department: 'Department of Livestock',
        permissions: ['Project Management', 'NFI Management System', 'Annual Business Plan Tracker']
    }
];

// ─── User Store (localStorage-backed) ────────────────────────────────────────

// Bump this string whenever DEFAULT_USERS changes so stale localStorage
// data is automatically discarded and fresh defaults are used.
const USERS_STORE_VERSION = '2.5.0';

/**
 * Get the current user list.
 * Returns admin-managed list from localStorage only when the version matches.
 * Stale or malformed data is cleared and DEFAULT_USERS are returned instead.
 * @returns {Array}
 */
function getUsers() {
    try {
        const stored = localStorage.getItem('malfb_users');
        if (stored) {
            const parsed = JSON.parse(stored);
            // Version guard — discard data saved by a previous app version
            if (parsed._version === USERS_STORE_VERSION && Array.isArray(parsed.users)) {
                return parsed.users;
            }
            // Stale or legacy format — wipe it
            localStorage.removeItem('malfb_users');
        }
    } catch (e) {
        console.warn('Could not read malfb_users from localStorage', e);
        localStorage.removeItem('malfb_users');
    }
    return DEFAULT_USERS.map(u => ({ ...u }));
}

/**
 * Save the user list to localStorage (System Admin only).
 * Syncs across tabs/windows via MALFB_DATA.
 * @param {Array} users
 */
function saveUsers(users) {
    const data = { _version: USERS_STORE_VERSION, users: users };
    localStorage.setItem('malfb_users', JSON.stringify(data));

    // Sync to MALFB_DATA for cross-tab communication
    if (window.MALFB_DATA) {
        window.MALFB_DATA.set('malfb_users_data', data, {
            module: 'Admin',
            user: sessionStorage.getItem('userName') || 'System'
        });
    }
}

/**
 * Reset all users to system defaults (System Admin only).
 */
function resetUsersToDefault() {
    localStorage.removeItem('malfb_users');
}

// ─── Authentication ───────────────────────────────────────────────────────────

/**
 * Validate login credentials.
 * @param {string} email
 * @param {string} password
 * @returns {Object|null} Full user object (without password) or null
 */
function validateLogin(email, password) {
    const users = getUsers();
    const user = users.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!user) return null;
    const { password: _pw, ...safeUser } = user;
    return safeUser;
}

// ─── Permission Helpers ───────────────────────────────────────────────────────

/**
 * Check if a user has a wildcard (all-access) permission.
 * @param {Object} user
 * @returns {boolean}
 */
function isAllAccess(user) {
    return Array.isArray(user.permissions) && user.permissions.includes('*');
}

/**
 * Check if a user can access a specific module.
 * @param {Object} user - User object with permissions array
 * @param {string} moduleName - Module name to check
 * @returns {boolean}
 */
function canAccessModule(user, moduleName) {
    if (!user || !user.permissions) return false;
    return isAllAccess(user) || user.permissions.includes(moduleName);
}

/**
 * Get the list of module names this user can access.
 * @param {Object} user
 * @returns {string[]}
 */
function getUserModulePermissions(user) {
    if (isAllAccess(user)) return [...MODULE_KEYS];
    return (user.permissions || []).filter(p => MODULE_KEYS.includes(p));
}

/**
 * Check if a user has the System Admin role.
 * @param {Object} user
 * @returns {boolean}
 */
function isSystemAdmin(user) {
    return user && user.role === 'System Administrator';
}

// ─── Legacy compatibility (still used by kava_app login.js) ──────────────────

/**
 * @deprecated Use validateLogin() instead.
 */
function validateCredentials(email, password, department) {
    return validateLogin(email, password);
}
