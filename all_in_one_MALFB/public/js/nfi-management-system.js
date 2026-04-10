/**
 * NFI Management System - Module JavaScript
 * Handles routing and view switching for the NFI module
 */

// ═══ VIEW MANAGEMENT ═════════════════════════════════════════════════════════

/**
 * Return only real content view elements (exclude sidebar/menu items)
 */
function getContentViews() {
    const knownViews = new Set(['dashboard', 'programs', 'beneficiaries', 'distribution']);

    return Array.from(document.querySelectorAll('[data-view]')).filter(el => {
        const viewName = el.dataset.view;
        const isKnownView = knownViews.has(viewName);
        const isSidebarItem = el.classList.contains('sidebar-item') || el.closest('.sidebar');
        return isKnownView && !isSidebarItem;
    });
}

/**
 * Switch between views
 * @param {string} viewId - The ID of the view to show
 */
function showView(viewId) {
    // Hide only content views (not nav/sidebar items)
    getContentViews().forEach(el => {
        el.style.display = 'none';
        el.classList.remove('active');
    });

    // Show the requested content view
    const targetView = getContentViews().find(el => el.dataset.view === viewId);
    if (targetView) {
        targetView.style.display = 'block';
        targetView.classList.add('active');
    }

    // Update active sidebar item (and recover if old code hid them)
    document.querySelectorAll('.sidebar-item').forEach(item => {
        item.classList.remove('active');
        item.style.display = ''; // reset accidental inline "display:none"
        if (item.dataset.view === viewId) {
            item.classList.add('active');
        }
    });

    // Update page title if available
    const titleMap = {
        'dashboard': 'NFI Dashboard',
        'programs': 'NFI Programs',
        'beneficiaries': 'Beneficiaries',
        'distribution': 'Distribution Tracking'
    };

    const titleEl = document.querySelector('.topbar-title, .page-title, h1');
    if (titleEl && titleMap[viewId]) {
        titleEl.textContent = titleMap[viewId];
    }
}

/**
 * Go to home/dashboard view
 */
function goHome() {
    showView('dashboard');
}

// ═══ SUB-ROUTER INTEGRATION ══════════════════════════════════════════════════

/**
 * navigateToView - Wrapper for SubRouter integration
 */
function navigateToView(viewName) {
    if (typeof window.SubRouter !== 'undefined') {
        window.SubRouter.navigate(viewName);
    } else {
        showView(viewName);
    }
}

/**
 * Initialize SubRouter with all NFI routes
 */
if (typeof window.SubRouter !== 'undefined') {
    window.addEventListener('DOMContentLoaded', function () {
        const routes = {
            'dashboard': () => showView('dashboard'),
            'programs': () => showView('programs'),
            'beneficiaries': () => showView('beneficiaries'),
            'distribution': () => showView('distribution')
        };

        Object.keys(routes).forEach(route => {
            try {
                window.SubRouter.register(route, routes[route]);
            } catch (e) {
                console.warn(`Failed to register NFI route: ${route}`, e);
            }
        });

        // Handle initial hash
        const initialHash = window.location.hash.slice(1);
        if (initialHash && routes[initialHash]) {
            routes[initialHash]();
        } else {
            // Default to dashboard
            showView('dashboard');
        }
    });
} else {
    // Fallback initialization
    window.addEventListener('DOMContentLoaded', function () {
        showView('dashboard');
    });
}

// Export to global scope
window.navigateToView = navigateToView;
window.showView = showView;
window.goHome = goHome;

// Logout function
function logout() {
    if (window.MALFB_AUTH && typeof window.MALFB_AUTH.logout === 'function') {
        window.MALFB_AUTH.logout();
    } else {
        sessionStorage.clear();
        window.location.href = '/login.html';
    }
}
window.logout = logout;
