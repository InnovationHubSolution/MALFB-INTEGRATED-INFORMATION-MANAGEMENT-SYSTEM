/**
 * FSI (Farm-to-Public Institution Food Supply Tracking) - Module JavaScript
 * Handles routing and view switching for the FSI module
 */

// ═══ VIEW MANAGEMENT ═════════════════════════════════════════════════════════

/**
 * Switch between views
 * @param {string} viewId - The ID of the view to show
 */
function showView(viewId) {
    // Hide all views
    document.querySelectorAll('[data-view]').forEach(el => {
        el.style.display = 'none';
        el.classList.remove('active');
    });

    // Show the requested view
    const targetView = document.querySelector(`[data-view="${viewId}"]`);
    if (targetView) {
        targetView.style.display = 'block';
        targetView.classList.add('active');
    }

    // Update active sidebar item
    document.querySelectorAll('.sidebar-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === viewId) {
            item.classList.add('active');
        }
    });

    // Update page title if available
    const titleMap = {
        'dashboard': 'FSI Dashboard',
        'suppliers': 'Farm Suppliers',
        'institutions': 'Public Institutions',
        'orders': 'Supply Orders',
        'deliveries': 'Delivery Tracking',
        'products': 'Product Catalog',
        'reports': 'Reports & Analytics'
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
 * Initialize SubRouter with all FSI routes
 */
if (typeof window.SubRouter !== 'undefined') {
    window.addEventListener('DOMContentLoaded', function () {
        const routes = {
            'dashboard': () => showView('dashboard'),
            'suppliers': () => showView('suppliers'),
            'institutions': () => showView('institutions'),
            'orders': () => showView('orders'),
            'deliveries': () => showView('deliveries'),
            'products': () => showView('products'),
            'reports': () => showView('reports')
        };

        Object.keys(routes).forEach(route => {
            try {
                window.SubRouter.register(route, routes[route]);
            } catch (e) {
                console.warn(`Failed to register FSI route: ${route}`, e);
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
