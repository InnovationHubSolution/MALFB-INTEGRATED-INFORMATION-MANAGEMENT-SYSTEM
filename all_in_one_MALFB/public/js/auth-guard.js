/**
 * MALFB - Authentication Guard
 * Protects pages that require authentication.
 * Include this script on all protected module pages (after routes.js).
 *
 * Session keys expected (set by login.js):
 *   userEmail, userName, userRole, userDepartment, userId,
 *   userPermissions (JSON string), loginTime
 */

(function () {
    'use strict';

    /**
     * Check if user is authenticated (all required session keys present).
     * @returns {boolean}
     */
    function isUserAuthenticated() {
        const userEmail = sessionStorage.getItem('userEmail');
        const loginTime = sessionStorage.getItem('loginTime');
        const userDepartment = sessionStorage.getItem('userDepartment');
        return !!(userEmail && loginTime && userDepartment);
    }

    /**
     * Redirect unauthenticated visitors to login.
     */
    function redirectToLogin() {
        // Clear partial session data
        sessionStorage.removeItem('userEmail');
        sessionStorage.removeItem('loginTime');
        sessionStorage.removeItem('userDepartment');
        sessionStorage.removeItem('userId');
        sessionStorage.removeItem('userPermissions');
        sessionStorage.removeItem('userName');
        sessionStorage.removeItem('userRole');
        sessionStorage.removeItem('userAuthenticated');
        sessionStorage.removeItem('malfb_user_id');
        window.location.href = '/login.html';
    }

    /**
     * Check whether the session is within the 8-hour timeout.
     * @returns {boolean}
     */
    function isSessionValid() {
        const loginTime = sessionStorage.getItem('loginTime');
        if (!loginTime) return false;
        const elapsed = Date.now() - new Date(loginTime).getTime();
        return elapsed < (8 * 60 * 60 * 1000); // 8 hours
    }

    /**
     * Refresh the loginTime timestamp (keeps session alive on activity).
     */
    function extendSession() {
        if (isUserAuthenticated()) {
            sessionStorage.setItem('loginTime', new Date().toISOString());
        }
    }

    /**
     * Get the current user's permissions array from session.
     * Returns ['*'] for all-access, or a specific module list.
     * @returns {string[]}
     */
    function getSessionPermissions() {
        try {
            return JSON.parse(sessionStorage.getItem('userPermissions') || '[]');
        } catch (e) {
            return [];
        }
    }

    /**
     * Check if the current user may access a given module.
     * @param {string} moduleName
     * @returns {boolean}
     */
    function canAccess(moduleName) {
        const perms = getSessionPermissions();
        return perms.includes('*') || perms.includes(moduleName);
    }

    /**
     * Module required by the current page, or null for shared pages.
     * @returns {string|null}
     */
    function moduleForCurrentPage() {
        var file = window.location.pathname.split('/').pop();
        var pages = {
            'project-management.html': 'Project Management',
            'procurement.html': 'Procurement',
            'nfi-management-system.html': 'NFI Management System',
            'annual-business-plan.html': 'Annual Business Plan Tracker',
            'malfb-executive-todo.html': 'MALFB Executive Todo',
            'fsi.html': 'FPIFSTS',
            'MALFB_Trade_IMS.html': 'MALFB Trade IMS'
        };
        return pages[file] || null;
    }

    // ── Run checks immediately ────────────────────────────────────────────────
    if (!isUserAuthenticated()) {
        redirectToLogin();
        throw new Error('MALFB: Authentication required');
    }

    if (!isSessionValid()) {
        alert('Your session has expired. Please login again.');
        redirectToLogin();
        throw new Error('MALFB: Session expired');
    }

    var requiredModule = moduleForCurrentPage();
    if (requiredModule && !canAccess(requiredModule)) {
        var deniedUrl = '/dashboard.html?denied=' + encodeURIComponent(requiredModule);
        window.location.href = deniedUrl;
        throw new Error('MALFB: Module access denied');
    }

    // ── Activity-based session extension ─────────────────────────────────────
    let lastActivity = Date.now();
    ['click', 'keypress', 'scroll', 'mousemove'].forEach(function (ev) {
        document.addEventListener(ev, function () {
            const now = Date.now();
            if (now - lastActivity > 60000) { // throttle to once/minute
                extendSession();
                lastActivity = now;
            }
        }, { passive: true });
    });

    // Periodic session check every 10 minutes
    setInterval(function () {
        if (!isSessionValid()) {
            alert('Your session has expired. Please login again.');
            redirectToLogin();
        }
    }, 10 * 60 * 1000);

    // ── Expose to page scripts ────────────────────────────────────────────────
    window.MALFB_AUTH = {
        isAuthenticated: isUserAuthenticated,
        isSessionValid: isSessionValid,
        extendSession: extendSession,
        canAccess: canAccess,
        getPermissions: getSessionPermissions,
        getUserEmail: () => sessionStorage.getItem('userEmail'),
        getUserName: () => sessionStorage.getItem('userName'),
        getUserRole: () => sessionStorage.getItem('userRole'),
        getUserDepartment: () => sessionStorage.getItem('userDepartment'),
        isAdmin: () => sessionStorage.getItem('userRole') === 'System Administrator',
        isMinister: () => sessionStorage.getItem('userRole') === 'Minister',
        isViewOnly: () => sessionStorage.getItem('userRole') === 'Minister',
        logout: function () {
            // Log the logout
            try {
                const userName = sessionStorage.getItem('userName');
                const userId = sessionStorage.getItem('userId');
                const logs = JSON.parse(localStorage.getItem('malfb_audit_logs') || '[]');
                logs.push({
                    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                    timestamp: new Date().toISOString(),
                    action: 'logout',
                    user: userName || 'Unknown',
                    userId: userId || 'unknown',
                    userEmail: sessionStorage.getItem('userEmail') || '',
                    userRole: sessionStorage.getItem('userRole') || '',
                    department: sessionStorage.getItem('userDepartment') || '',
                    details: { description: 'User logged out' },
                    userAgent: navigator.userAgent,
                    sessionId: sessionStorage.getItem('loginTime')
                });
                if (logs.length > 1000) logs.splice(0, logs.length - 1000);
                localStorage.setItem('malfb_audit_logs', JSON.stringify(logs));

                // Remove from active sessions
                const sessions = JSON.parse(localStorage.getItem('malfb_active_sessions') || '[]');
                const filtered = sessions.filter(function (s) {
                    return s.email !== sessionStorage.getItem('userEmail');
                });
                localStorage.setItem('malfb_active_sessions', JSON.stringify(filtered));
            } catch (e) {
                console.error('Failed to log logout:', e);
            }

            ['userEmail', 'userName', 'userRole', 'userDepartment',
                'userId', 'userPermissions', 'loginTime',
                'userAuthenticated', 'malfb_user_id'].forEach(function (k) {
                    sessionStorage.removeItem(k);
                });
            window.location.href = '/login.html';
        }
    };

    // ── Minister: apply view-only mode after DOM is ready ─────────────────────
    if (sessionStorage.getItem('userRole') === 'Minister') {
        document.addEventListener('DOMContentLoaded', function () {
            _applyMinisterViewOnly();
        });
        // Also run immediately if DOM is already loaded (script at bottom of body)
        if (document.readyState === 'interactive' || document.readyState === 'complete') {
            _applyMinisterViewOnly();
        }
    }

    /**
     * Disable all write-capable elements and show a VIEW ONLY banner.
     * Called for Minister role on every module page.
     */
    function _applyMinisterViewOnly() {
        // ── Inject banner ────────────────────────────────────────────────────
        if (!document.getElementById('malfb-view-only-banner')) {
            var banner = document.createElement('div');
            banner.id = 'malfb-view-only-banner';
            banner.setAttribute('role', 'status');
            banner.style.cssText = [
                'position:fixed',
                'top:0',
                'left:0',
                'right:0',
                'z-index:99999',
                'background:linear-gradient(90deg,#4a0e8f,#6a1fa8)',
                'color:#fff',
                'text-align:center',
                'padding:8px 16px',
                'font-family:Poppins,sans-serif',
                'font-size:0.82rem',
                'font-weight:600',
                'letter-spacing:0.3px',
                'box-shadow:0 2px 12px rgba(0,0,0,0.3)',
                'display:flex',
                'align-items:center',
                'justify-content:center',
                'gap:10px'
            ].join(';');
            banner.innerHTML =
                '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" style="flex-shrink:0">' +
                '<path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>' +
                '</svg>' +
                '<span>VIEW ONLY &mdash; Minister access. All editing is disabled.</span>';
            document.body.insertBefore(banner, document.body.firstChild);

            // Push body content down so banner doesn't overlap
            document.body.style.paddingTop = (parseInt(document.body.style.paddingTop || 0) + 38) + 'px';
        }

        // ── Disable all interactive write elements ───────────────────────────
        // Selectors that represent write actions
        var WRITE_SELECTORS = [
            'button:not([data-view-allow]):not([data-bs-dismiss]):not(.btn-logout):not(#logoutBtn)',
            'input:not([type="search"]):not([type="checkbox"][data-view-allow])',
            'textarea',
            'select',
            'a[data-action]',
            '[contenteditable]'
        ].join(',');

        // Navigation/close buttons that should remain clickable
        var ALLOW_PATTERNS = [
            'logout', 'log-out', 'logoutBtn', 'back', 'nav', 'tab',
            'close', 'dismiss', 'bs-dismiss', 'search', 'filter',
            'sort', 'view', 'print', 'export', 'download', 'scroll',
            'sidebar', 'accordion', 'collapse', 'toggle-pwd', 'togglePwd'
        ];

        function isAllowedElement(el) {
            var id = (el.id || '').toLowerCase();
            var cls = (el.className || '').toLowerCase();
            var name = (el.name || '').toLowerCase();
            var type = (el.type || '').toLowerCase();
            var dt = el.getAttribute('data-view-allow');
            if (dt !== null) return true;
            if (type === 'search') return true;
            for (var i = 0; i < ALLOW_PATTERNS.length; i++) {
                var p = ALLOW_PATTERNS[i];
                if (id.includes(p) || cls.includes(p) || name.includes(p)) return true;
            }
            // Keep tab-switching buttons and read-only forms active
            if (el.tagName === 'BUTTON' && (
                cls.includes('tab') || cls.includes('nav') || cls.includes('accordion') ||
                cls.includes('collapse') || cls.includes('back') || cls.includes('close') ||
                cls.includes('scroll') || cls.includes('btn-logout') || cls.includes('btn-back') ||
                el.getAttribute('data-bs-toggle') || el.getAttribute('data-bs-dismiss') ||
                el.getAttribute('onclick') && (
                    el.getAttribute('onclick').includes('logout') ||
                    el.getAttribute('onclick').includes('switchTab') ||
                    el.getAttribute('onclick').includes('navigate') ||
                    el.getAttribute('onclick').includes('back') ||
                    el.getAttribute('onclick').includes('doLogout')
                )
            )) return true;
            return false;
        }

        document.querySelectorAll(WRITE_SELECTORS).forEach(function (el) {
            if (isAllowedElement(el)) return;
            el.disabled = true;
            el.setAttribute('aria-disabled', 'true');
            el.style.opacity = '0.45';
            el.style.cursor = 'not-allowed';
            el.style.pointerEvents = 'none';
            // For buttons specifically add a tooltip
            if (el.tagName === 'BUTTON' || el.tagName === 'A') {
                el.title = 'View only — Minister access';
            }
        });

        // Block form submissions entirely
        document.querySelectorAll('form').forEach(function (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                e.stopImmediatePropagation();
            }, true);
        });

        // Re-apply after any dynamic content renders (e.g. module JS populates tables)
        setTimeout(_disableWriteElements, 800);
        setTimeout(_disableWriteElements, 2000);

        function _disableWriteElements() {
            document.querySelectorAll(WRITE_SELECTORS).forEach(function (el) {
                if (isAllowedElement(el)) return;
                if (!el.disabled) {
                    el.disabled = true;
                    el.setAttribute('aria-disabled', 'true');
                    el.style.opacity = '0.45';
                    el.style.cursor = 'not-allowed';
                    el.style.pointerEvents = 'none';
                }
            });
        }
    }

})();

