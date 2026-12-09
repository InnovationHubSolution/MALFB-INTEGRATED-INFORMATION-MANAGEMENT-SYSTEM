/**
 * FPIFSTS (FSI) — Farm-to-Public Institution Food Supply Tracking
 * Hash routes aligned with MALFB_SUB_ROUTES.FSI in routes.js
 */

(function () {
    'use strict';

    var TITLE_MAP = {
        'national-dashboard': 'National Dashboard',
        institutions: 'Public Institution Register',
        'farmers-suppliers': 'Farmer & Supplier Register',
        'record-purchase': 'Record Food Purchase',
        'purchase-history': 'Purchase History',
        'market-prices': 'Market Price Monitor',
        'nutrition-monitoring': 'Nutrition Monitoring',
        'supply-forecasting': 'Supply Forecasting Module',
        'local-sourcing': 'Local Sourcing Tracker',
        'reports-export': 'Reports & Export',
        'farmer-registration': 'Farmer Registration',
        settings: 'Settings',
        'record-food-purchase': 'Record Food Purchase',
        'records-purchase': 'Record Food Purchase',
        // Legacy hash aliases
        dashboard: 'National Dashboard',
        suppliers: 'Farmer & Supplier Register',
        orders: 'Record Food Purchase',
        deliveries: 'Purchase History',
        products: 'Market Price Monitor',
        reports: 'Reports & Export'
    };

    var CANONICAL = {
        dashboard: 'national-dashboard',
        suppliers: 'farmers-suppliers',
        orders: 'record-purchase',
        deliveries: 'purchase-history',
        products: 'market-prices',
        reports: 'reports-export',
        'record-food-purchase': 'record-purchase',
        'records-purchase': 'record-purchase',
        'public-institution-register': 'institutions',
        'farmer-supplier-register': 'farmers-suppliers',
        'register-farmers': 'farmers-suppliers',
        'market-price-monitor': 'market-prices',
        nutrition: 'nutrition-monitoring',
        'supply-forecast': 'supply-forecasting',
        'local-sourcing-tracker': 'local-sourcing',
        'purchase-ledger': 'purchase-history'
    };

    function canonicalId(viewId) {
        return CANONICAL[viewId] || viewId;
    }

    function showView(viewId) {
        var id = canonicalId(viewId);

        document.querySelectorAll('.fpi-page').forEach(function (el) {
            var on = el.id === 'view-' + id;
            el.classList.toggle('active', on);
            el.hidden = !on;
        });

        document.querySelectorAll('.fpi-nav-item[data-route]').forEach(function (n) {
            var r = n.getAttribute('data-route');
            n.classList.toggle('active', r === id);
        });

        var titleEl = document.getElementById('fpi-page-title');
        if (titleEl) {
            titleEl.textContent = TITLE_MAP[id] || TITLE_MAP[viewId] || 'FPIFSTS';
        }

        scrollFpiMainTop();
    }

    function registerAll(router) {
        var configured = (typeof MALFB_SUB_ROUTES !== 'undefined' && MALFB_SUB_ROUTES.FSI)
            ? Object.keys(MALFB_SUB_ROUTES.FSI).map(function (key) { return MALFB_SUB_ROUTES.FSI[key]; })
            : [];
        var paths = configured.length
            ? configured.map(function (route) { return route.path; })
            : [
                'national-dashboard',
                'institutions',
                'farmers-suppliers',
                'record-purchase',
                'purchase-history',
                'market-prices',
                'nutrition-monitoring',
                'supply-forecasting',
                'local-sourcing',
                'reports-export',
                'farmer-registration',
                'settings'
            ];
        var seen = {};

        paths.forEach(function (path) {
            if (!path || seen[path]) return;
            seen[path] = true;
            var configuredRoute = configured.filter(function (route) { return route.path === path; })[0];
            router.register(
                path,
                function () {
                    showView(path);
                },
                { requiresAuth: false, title: (configuredRoute && configuredRoute.display) || TITLE_MAP[path] || path }
            );
        });

        // Legacy bookmarks / old slugs
        router.register(
            'dashboard',
            function () {
                showView('national-dashboard');
            },
            { requiresAuth: false, title: TITLE_MAP['national-dashboard'] }
        );
        ['suppliers', 'orders', 'deliveries', 'products', 'reports'].forEach(function (legacy) {
            var c = CANONICAL[legacy];
            router.register(
                legacy,
                function () {
                    showView(c);
                },
                { requiresAuth: false, title: TITLE_MAP[c] }
            );
        });

        ['record-food-purchase', 'records-purchase'].forEach(function (alias) {
            router.register(
                alias,
                function () {
                    showView('record-purchase');
                },
                { requiresAuth: false, title: TITLE_MAP['record-purchase'] }
            );
        });

        [
            'public-institution-register',
            'farmer-supplier-register',
            'register-farmers',
            'market-price-monitor',
            'nutrition',
            'supply-forecast',
            'local-sourcing-tracker',
            'purchase-ledger'
        ].forEach(function (alias) {
            var target = CANONICAL[alias];
            if (!target) return;
            router.register(
                alias,
                function () {
                    showView(target);
                },
                { requiresAuth: false, title: TITLE_MAP[target] }
            );
        });
    }

    function navigateFpi(path, router) {
        if (!path) return;
        if (router && typeof router.navigate === 'function') {
            router.navigate(path);
        } else {
            showView(path);
            try {
                window.location.hash = path;
            } catch (e) { /* ignore */ }
        }
    }

    /**
     * Event delegation: sidebar, badges, and any [data-route] inside .fpi-app (e.g. quick actions).
     */
    function wireFpiNavigation(router) {
        var app = document.querySelector('.fpi-app');
        if (!app) return;

        app.addEventListener('click', function (ev) {
            var el = ev.target.closest('[data-route]');
            if (!el || !app.contains(el)) return;
            ev.preventDefault();
            var path = el.getAttribute('data-route');
            navigateFpi(path, router);
        });

        app.addEventListener('keydown', function (ev) {
            if (ev.key !== 'Enter' && ev.key !== ' ') return;
            var el = ev.target.closest('[data-route]');
            if (!el || !app.contains(el)) return;
            ev.preventDefault();
            navigateFpi(el.getAttribute('data-route'), router);
        });
    }

    function scrollFpiMainTop() {
        var main = document.querySelector('.fpi-content');
        if (main) main.scrollTop = 0;
    }

    function fillUserBadge() {
        var nameEl = document.getElementById('fpi-user-name');
        var roleEl = document.getElementById('fpi-user-role');
        try {
            var n = sessionStorage.getItem('userName');
            var r = sessionStorage.getItem('userRole');
            if (nameEl && n) nameEl.textContent = n;
            if (roleEl) roleEl.textContent = r || 'Institution Officer';
        } catch (e) { /* ignore */ }
    }

    window.showView = showView;

    window.navigateToView = function (path) {
        if (window.fsiRouter && typeof window.fsiRouter.navigate === 'function') {
            window.fsiRouter.navigate(path);
        } else {
            showView(path);
        }
    };

    function bootFpi(router) {
        wireFpiNavigation(router);
        fillUserBadge();
    }

    if (typeof SubRouter === 'undefined') {
        function startNoRouter() {
            showView('national-dashboard');
            bootFpi(null);
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', startNoRouter);
        } else {
            startNoRouter();
        }
        return;
    }

    var fsiRouter = new SubRouter({ defaultRoute: 'national-dashboard' });
    window.fsiRouter = fsiRouter;
    registerAll(fsiRouter);

    function startFpi() {
        bootFpi(fsiRouter);
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startFpi);
    } else {
        startFpi();
    }

    window.logout = function () {
        if (window.MALFB_AUTH && typeof window.MALFB_AUTH.logout === 'function') {
            window.MALFB_AUTH.logout();
        } else {
            sessionStorage.clear();
            window.location.href = '/login.html';
        }
    };

    window.goHome = function () {
        navigateToView('national-dashboard');
    };
})();
