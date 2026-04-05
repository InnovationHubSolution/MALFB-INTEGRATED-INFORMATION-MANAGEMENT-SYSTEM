/**
 * MALFB - Authentication Guard
 * Protects pages that require authentication
 * Include this script FIRST on all protected module pages
 */

(function () {
    'use strict';

    /**
     * Check if user is authenticated
     * @returns {boolean} True if authenticated
     */
    function isUserAuthenticated() {
        const userEmail = sessionStorage.getItem('userEmail');
        const loginTime = sessionStorage.getItem('loginTime');
        const userDepartment = sessionStorage.getItem('userDepartment');
        const selectedModule = sessionStorage.getItem('selectedModule');

        // All required session data must be present
        return !!(userEmail && loginTime && userDepartment && selectedModule);
    }

    /**
     * Redirect to module selection if not authenticated
     */
    function redirectToLogin() {
        console.warn('Authentication required. Redirecting to module selection...');

        // Clear any partial session data
        sessionStorage.removeItem('userEmail');
        sessionStorage.removeItem('loginTime');
        sessionStorage.removeItem('userDepartment');
        // Keep selectedModule so user can resume after login

        // Redirect to home page
        window.location.href = '/';
    }

    /**
     * Check session validity (30 minute timeout)
     */
    function isSessionValid() {
        const loginTime = sessionStorage.getItem('loginTime');
        if (!loginTime) return false;

        const loginDate = new Date(loginTime);
        const now = new Date();
        const timeDiff = now - loginDate;
        const thirtyMinutes = 30 * 60 * 1000;

        return timeDiff < thirtyMinutes;
    }

    /**
     * Extend session on user activity
     */
    function extendSession() {
        if (isUserAuthenticated()) {
            sessionStorage.setItem('loginTime', new Date().toISOString());
        }
    }

    // Run authentication check immediately
    if (!isUserAuthenticated()) {
        redirectToLogin();
        // Stop script execution
        throw new Error('Authentication required');
    }

    // Check session validity
    if (!isSessionValid()) {
        console.warn('Session expired. Please login again.');
        sessionStorage.removeItem('userEmail');
        sessionStorage.removeItem('loginTime');
        sessionStorage.removeItem('userDepartment');
        redirectToLogin();
        throw new Error('Session expired');
    }

    // Extend session on user activity
    const activityEvents = ['click', 'keypress', 'scroll', 'mousemove'];
    let lastActivity = Date.now();

    activityEvents.forEach(event => {
        document.addEventListener(event, function () {
            const now = Date.now();
            // Only update every 60 seconds to avoid excessive writes
            if (now - lastActivity > 60000) {
                extendSession();
                lastActivity = now;
            }
        }, { passive: true });
    });

    // Auto check session every 5 minutes
    setInterval(function () {
        if (!isSessionValid()) {
            alert('Your session has expired. Please login again.');
            redirectToLogin();
        }
    }, 5 * 60 * 1000);

    console.log('✅ Auth guard: User authenticated');

    // Expose auth status for use in other scripts
    window.MALFB_AUTH = {
        isAuthenticated: isUserAuthenticated,
        isSessionValid: isSessionValid,
        extendSession: extendSession,
        getUserEmail: () => sessionStorage.getItem('userEmail'),
        getUserDepartment: () => sessionStorage.getItem('userDepartment'),
        getSelectedModule: () => sessionStorage.getItem('selectedModule')
    };

})();
