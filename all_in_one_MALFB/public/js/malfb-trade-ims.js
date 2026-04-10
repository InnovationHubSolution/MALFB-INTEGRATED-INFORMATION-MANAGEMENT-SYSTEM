/**
 * MALFB Trade IMS — hash routing and view switching
 * Routes align with MALFB_SUB_ROUTES.MALFB_TRADE_IMS in routes.js
 */

(function () {
    'use strict';

    /** Bookmark hashes that map to a canonical view (same panel). */
    var LEGACY_ROUTE = {
        'vbs-customs': 'vbs-data-integration',
        'export-trends': 'export-performance',
        'import-substitution-outlook': 'import-substitution',
        'trade-promotion': 'external-market-demand',
        'historical-analysis': 'trade-balance',
        'food-import-monitoring': 'food-imports',
        'import-substitution-tracker': 'import-substitution',
        'domestic-demand': 'domestic-demand-analysis'
    };

    var TITLE_MAP = {
        'national-dashboard': 'National Trade Dashboard',
        'trade-balance': 'Trade Balance — Historical Analysis',
        'performance-index': 'MALFB Performance Index',
        'export-performance': 'Export Performance Analysis',
        'kava-exports': 'Kava Exports',
        'beef-cattle': 'Beef & Cattle',
        'coconut-products': 'Coconut Products',
        'cacao-coffee-timber': 'Cacao, Coffee, Timber',
        'import-monitoring': 'Import Monitoring',
        'food-imports': 'Food Import Monitoring',
        'import-substitution': 'Import Substitution Tracker',
        'local-production-data': 'Local Production Data',
        'domestic-demand-analysis': 'Domestic Demand Analysis',
        'external-market-demand': 'External Market Demand',
        'vbs-data-integration': 'VBS Data Integration',
        'world-market-prices': 'World Market Prices',
        'reports-export': 'Reports & Export'
    };

    function canonicalTradeView(viewId) {
        return LEGACY_ROUTE[viewId] || viewId;
    }

    function closeTradeMobileNav() {
        var sb = document.getElementById('trade-sidebar');
        var ov = document.getElementById('trade-overlay');
        if (sb) sb.classList.remove('open');
        if (ov) ov.classList.remove('show');
    }

    function showTradeView(viewId) {
        var id = canonicalTradeView(viewId);

        document.querySelectorAll('.trade-view-root').forEach(function (el) {
            var on = el.getAttribute('data-trade-view') === id;
            el.style.display = on ? 'block' : 'none';
            el.hidden = !on;
        });

        document.querySelectorAll('[data-trade-route]').forEach(function (nav) {
            var r = nav.getAttribute('data-trade-route');
            nav.classList.toggle('active', r === id);
        });

        var titleEl = document.getElementById('trade-route-title');
        if (titleEl && TITLE_MAP[id]) {
            titleEl.textContent = TITLE_MAP[id];
        }

        var sc = document.querySelector('.trade-scroll');
        if (sc) sc.scrollTop = 0;

        closeTradeMobileNav();
    }

    function navigateTrade(path, router) {
        if (!path) return;
        if (router && typeof router.navigate === 'function') {
            router.navigate(path);
        } else {
            showTradeView(path);
            try {
                window.location.hash = path;
            } catch (e) { /* ignore */ }
        }
    }

    function wireTradeNavigation(router) {
        var app = document.querySelector('.trade-app');
        if (!app) return;

        app.addEventListener('click', function (ev) {
            var el = ev.target.closest('[data-trade-route]');
            if (!el || !app.contains(el)) return;
            ev.preventDefault();
            navigateTrade(el.getAttribute('data-trade-route'), router);
        });

        app.addEventListener('keydown', function (ev) {
            if (ev.key !== 'Enter' && ev.key !== ' ') return;
            var el = ev.target.closest('[data-trade-route]');
            if (!el || !app.contains(el)) return;
            ev.preventDefault();
            navigateTrade(el.getAttribute('data-trade-route'), router);
        });
    }

    function registerRoute(router, path) {
        var id = canonicalTradeView(path);
        router.register(
            path,
            function () {
                showTradeView(path);
            },
            { requiresAuth: false, title: TITLE_MAP[id] || path }
        );
    }

    if (typeof SubRouter === 'undefined') {
        console.warn('malfb-trade-ims: SubRouter not loaded; menu navigation disabled.');
        window.navigateToTradeView = function (path) {
            showTradeView(path);
        };
        function startNoRouter() {
            showTradeView('national-dashboard');
            wireTradeNavigation(null);
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', startNoRouter);
        } else {
            startNoRouter();
        }
        return;
    }

    var tradeImsRouter = new SubRouter({ defaultRoute: 'national-dashboard' });
    window.tradeImsRouter = tradeImsRouter;

    window.navigateToTradeView = function (path) {
        if (tradeImsRouter && typeof tradeImsRouter.navigate === 'function') {
            tradeImsRouter.navigate(path);
        } else {
            showTradeView(path);
        }
    };

    Object.keys(TITLE_MAP).forEach(function (path) {
        registerRoute(tradeImsRouter, path);
    });

    Object.keys(LEGACY_ROUTE).forEach(function (alias) {
        registerRoute(tradeImsRouter, alias);
    });

    function startTrade() {
        wireTradeNavigation(tradeImsRouter);
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startTrade);
    } else {
        startTrade();
    }
})();
