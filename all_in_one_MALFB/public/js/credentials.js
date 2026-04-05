/**
 * MALFB - Department Credentials
 * Test/Demo credentials for each department
 * 
 * IMPORTANT: This is for demonstration purposes only.
 * In production, use a proper backend authentication system.
 */

const DEPARTMENT_CREDENTIALS = {
    'Department of Biosecurity': {
        users: [
            { email: 'biosecurity@malfb.gov.vu', password: 'biosecurity2026', name: 'Director of Biosecurity', role: 'Director' },
            { email: 'biosecurity.admin@malfb.gov.vu', password: 'bio123', name: 'Biosecurity Admin', role: 'Admin' },
            { email: 'biosecurity.officer@malfb.gov.vu', password: 'bio123', name: 'Biosecurity Officer', role: 'Officer' }
        ]
    },
    'Department of Forestry': {
        users: [
            { email: 'forestry@malfb.gov.vu', password: 'forestry2026', name: 'Director of Forestry', role: 'Director' },
            { email: 'forestry.admin@malfb.gov.vu', password: 'forest123', name: 'Forestry Admin', role: 'Admin' },
            { email: 'forestry.officer@malfb.gov.vu', password: 'forest123', name: 'Forestry Officer', role: 'Officer' }
        ]
    },
    'Department of Agriculture': {
        users: [
            { email: 'agriculture@malfb.gov.vu', password: 'agriculture2026', name: 'Director of Agriculture', role: 'Director' },
            { email: 'agriculture.admin@malfb.gov.vu', password: 'agri123', name: 'Agriculture Admin', role: 'Admin' },
            { email: 'agriculture.officer@malfb.gov.vu', password: 'agri123', name: 'Agriculture Officer', role: 'Officer' }
        ]
    },
    'Department of Livestock': {
        users: [
            { email: 'livestock@malfb.gov.vu', password: 'livestock2026', name: 'Director of Livestock', role: 'Director' },
            { email: 'livestock.admin@malfb.gov.vu', password: 'live123', name: 'Livestock Admin', role: 'Admin' },
            { email: 'livestock.officer@malfb.gov.vu', password: 'live123', name: 'Livestock Officer', role: 'Officer' }
        ]
    },
    // System Admin - Can access all departments
    'System Admin': {
        users: [
            { email: 'admin@malfb.gov.vu', password: 'malfb2026', name: 'System Administrator', role: 'System Admin' },
            { email: 'dg@malfb.gov.vu', password: 'director2026', name: 'Director General', role: 'Director General' }
        ]
    }
};

/**
 * Validate user credentials
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {string} department - Selected department
 * @returns {Object|null} User object if valid, null otherwise
 */
function validateCredentials(email, password, department) {
    // Check department-specific users
    if (DEPARTMENT_CREDENTIALS[department]) {
        const user = DEPARTMENT_CREDENTIALS[department].users.find(
            u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        if (user) {
            return { ...user, department };
        }
    }

    // Check system admin (can access any department)
    if (DEPARTMENT_CREDENTIALS['System Admin']) {
        const admin = DEPARTMENT_CREDENTIALS['System Admin'].users.find(
            u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        if (admin) {
            return { ...admin, department };
        }
    }

    return null;
}

/**
 * Get all users for a department (for display purposes)
 * @param {string} department - Department name
 * @returns {Array} Array of users (without passwords)
 */
function getDepartmentUsers(department) {
    if (!DEPARTMENT_CREDENTIALS[department]) {
        return [];
    }
    return DEPARTMENT_CREDENTIALS[department].users.map(u => ({
        email: u.email,
        name: u.name,
        role: u.role
    }));
}
