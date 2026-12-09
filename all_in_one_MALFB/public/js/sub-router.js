/**
 * MALFB Sub-Router - Hash-based routing for sub-navigation within modules
 * Enables bookmarkable URLs and browser history for single-page module views
 */

class SubRouter {
    constructor(options = {}) {
        this.routes = {};
        this.currentRoute = null;
        this.defaultRoute = options.defaultRoute || 'dashboard';
        this.onRouteChange = options.onRouteChange || null;
        this.basePath = options.basePath || '';

        // Initialize router
        this.init();
    }

    /**
     * Initialize the router - set up event listeners
     */
    init() {
        // Listen for hash changes
        window.addEventListener('hashchange', () => {
            this.handleRouteChange();
        });

        // Listen for popstate (browser back/forward)
        window.addEventListener('popstate', () => {
            this.handleRouteChange();
        });

        // Handle initial route on page load
        window.addEventListener('DOMContentLoaded', () => {
            this.handleRouteChange();
        });

        // If page is already loaded, handle route immediately
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            setTimeout(() => this.handleRouteChange(), 0);
        }
    }

    /**
     * Register a route
     * @param {string} path - Route path (e.g., 'dashboard', 'programs', 'departments')
     * @param {Function} handler - Function to call when route is activated
     * @param {Object} options - Optional route configuration
     */
    register(path, handler, options = {}) {
        this.routes[path] = {
            handler,
            title: options.title || path,
            requiresAuth: options.requiresAuth !== false,
            metadata: options.metadata || {}
        };
    }

    /**
     * Register multiple routes at once
     * @param {Object} routeMap - Object mapping paths to handlers
     */
    registerRoutes(routeMap) {
        Object.entries(routeMap).forEach(([path, config]) => {
            if (typeof config === 'function') {
                this.register(path, config);
            } else {
                this.register(path, config.handler, config.options || {});
            }
        });
    }

    /**
     * Navigate to a route
     * @param {string} path - Route path to navigate to
     * @param {Object} params - Optional parameters to pass to route
     * @param {boolean} replace - If true, replace history instead of pushing
     */
    navigate(path, params = {}, replace = false) {
        const hash = this.buildHash(path, params);

        if (replace) {
            window.location.replace(hash);
        } else {
            window.location.hash = hash;
        }
    }

    /**
     * Navigate without adding to history
     * @param {string} path - Route path
     * @param {Object} params - Optional parameters
     */
    replaceRoute(path, params = {}) {
        this.navigate(path, params, true);
    }

    /**
     * Build hash string from path and params
     * @param {string} path - Route path
     * @param {Object} params - Route parameters
     * @returns {string} Hash string
     */
    buildHash(path, params = {}) {
        let hash = '#' + path;

        const queryParams = Object.entries(params)
            .filter(([_, value]) => value !== null && value !== undefined)
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
            .join('&');

        if (queryParams) {
            hash += '?' + queryParams;
        }

        return hash;
    }

    /**
     * Parse current hash and extract route and params
     * @returns {Object} Parsed route object with path and params
     */
    parseHash() {
        const hash = window.location.hash.slice(1); // Remove '#'

        if (!hash) {
            return {
                path: this.defaultRoute,
                params: {}
            };
        }

        const [path, queryString] = hash.split('?');
        const params = {};

        if (queryString) {
            queryString.split('&').forEach(param => {
                const [key, value] = param.split('=');
                params[decodeURIComponent(key)] = decodeURIComponent(value);
            });
        }

        return {
            path: path || this.defaultRoute,
            params
        };
    }

    /**
     * Handle route changes
     */
    handleRouteChange() {
        const { path, params } = this.parseHash();

        // Check if route exists
        const route = this.routes[path];

        if (!route) {
            console.warn(`Route not found: ${path}. Navigating to default route.`);
            this.navigate(this.defaultRoute, {}, true);
            return;
        }

        // Check authentication if required
        if (route.requiresAuth && !this.isAuthenticated()) {
            console.warn('Route requires authentication');
            this.handleUnauthorized();
            return;
        }

        // Store current route
        this.currentRoute = { path, params, ...route };

        // Update page title if specified
        if (route.title) {
            this.updatePageTitle(route.title);
        }

        // Call route handler
        try {
            route.handler(params);

            // Call global route change handler if provided
            if (this.onRouteChange) {
                this.onRouteChange(this.currentRoute);
            }
        } catch (error) {
            console.error('Error handling route:', error);
            this.handleRouteError(error);
        }
    }

    /**
     * Update page title
     * @param {string} title - New page title
     */
    updatePageTitle(title) {
        const baseTitle = document.title.split(' - ')[0];
        document.title = `${baseTitle} - ${title}`;
    }

    /**
     * Check if user is authenticated
     * @returns {boolean} Authentication status
     */
    isAuthenticated() {
        if (window.MALFB_AUTH && typeof window.MALFB_AUTH.isAuthenticated === 'function') {
            return window.MALFB_AUTH.isAuthenticated();
        }
        const userEmail = sessionStorage.getItem('userEmail');
        const loginTime = sessionStorage.getItem('loginTime');
        const userDepartment = sessionStorage.getItem('userDepartment');
        return !!(userEmail && loginTime && userDepartment);
    }

    /**
     * Handle unauthorized access
     */
    handleUnauthorized() {
        // Redirect to login if navigation utility is available
        if (typeof navigateToLogin === 'function') {
            navigateToLogin();
        } else {
            window.location.href = '/login.html';
        }
    }

    /**
     * Handle route errors
     * @param {Error} error - Error object
     */
    handleRouteError(error) {
        console.error('Route error:', error);

        // Show error notification if available
        if (typeof showNotification === 'function') {
            showNotification('Navigation error occurred', 'error');
        }
    }

    /**
     * Get current route information
     * @returns {Object} Current route object
     */
    getCurrentRoute() {
        return this.currentRoute;
    }

    /**
     * Go back in history
     */
    back() {
        window.history.back();
    }

    /**
     * Go forward in history
     */
    forward() {
        window.history.forward();
    }

    /**
     * Check if a route is currently active
     * @param {string} path - Route path to check
     * @returns {boolean} True if route is active
     */
    isActive(path) {
        return this.currentRoute && this.currentRoute.path === path;
    }

    /**
     * Get all registered routes
     * @returns {Object} All routes
     */
    getRoutes() {
        return this.routes;
    }

    /**
     * Clear all routes
     */
    clearRoutes() {
        this.routes = {};
    }

    /**
     * Unregister a specific route
     * @param {string} path - Route path to unregister
     */
    unregister(path) {
        delete this.routes[path];
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SubRouter;
}
