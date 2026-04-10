/**
 * MALFB Data Sync - UI Components
 * Visual indicators and helpers for data synchronization
 */

(function () {
    'use strict';

    // Add sync status indicator to page
    function addSyncIndicator() {
        if (document.getElementById('malfb-sync-indicator')) return;

        const indicator = document.createElement('div');
        indicator.id = 'malfb-sync-indicator';
        indicator.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #fff;
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 10px 16px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            font-size: 13px;
            display: none;
            z-index: 10000;
            transition: all 0.3s ease;
        `;
        document.body.appendChild(indicator);
        return indicator;
    }

    // Show sync notification
    function showSyncNotification(message, type = 'info') {
        const indicator = addSyncIndicator();
        const colors = {
            info: { bg: '#3498db', icon: 'ℹ️' },
            success: { bg: '#27ae60', icon: '✅' },
            warning: { bg: '#f39c12', icon: '⚠️' },
            error: { bg: '#e74c3c', icon: '❌' }
        };

        const color = colors[type] || colors.info;
        indicator.style.background = color.bg;
        indicator.style.color = '#fff';
        indicator.innerHTML = `${color.icon} ${message}`;
        indicator.style.display = 'block';

        setTimeout(() => {
            indicator.style.display = 'none';
        }, 3000);
    }

    // Show last sync time
    function updateSyncStatus() {
        const lastSync = window.MALFB_DATA.getLastSync();
        if (!lastSync) return;

        const syncTime = new Date(lastSync);
        const now = new Date();
        const diff = Math.floor((now - syncTime) / 1000); // seconds

        let timeAgo;
        if (diff < 60) timeAgo = 'Just now';
        else if (diff < 3600) timeAgo = Math.floor(diff / 60) + ' min ago';
        else if (diff < 86400) timeAgo = Math.floor(diff / 3600) + ' hr ago';
        else timeAgo = Math.floor(diff / 86400) + ' days ago';

        // Add to page footer or header if exists
        const statusElements = document.querySelectorAll('[data-sync-status]');
        statusElements.forEach(el => {
            el.textContent = `Last synced: ${timeAgo}`;
            el.title = syncTime.toLocaleString();
        });
    }

    // Monitor localStorage changes from other tabs
    window.addEventListener('malfb-data-change', function (e) {
        const { key, envelope } = e.detail;
        const moduleName = key.replace('malfb_', '').replace('_data', '');
        showSyncNotification(`${moduleName} data updated by ${envelope.metadata.updatedBy}`, 'info');

        // Trigger custom event for modules to respond
        window.dispatchEvent(new CustomEvent('malfb-data-updated', {
            detail: { key, envelope }
        }));
    });

    // Helper to add sync button to any module
    window.MALFB_DATA.ui = {
        showNotification: showSyncNotification,
        updateSyncStatus: updateSyncStatus,

        /**
         * Add a "View in [Module]" link button
         */
        createViewInModuleButton: function (moduleName, entityId, label) {
            const moduleMap = {
                'Projects': '/project-management.html',
                'Procurement': '/procurement.html',
                'Business Plan': '/annual-business-plan.html',
                'NFI': '/nfi-management-system.html',
                'Executive Todo': '/malfb-executive-todo.html',
                'FSI': '/fsi.html',
                'Trade IMS': '/MALFB_Trade_IMS.html'
            };

            const url = moduleMap[moduleName];
            if (!url) return null;

            const button = document.createElement('a');
            button.href = `${url}#id=${entityId}`;
            button.className = 'malfb-link-btn';
            button.style.cssText = `
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 4px 10px;
                background: #3498db;
                color: #fff;
                text-decoration: none;
                border-radius: 4px;
                font-size: 12px;
                font-weight: 500;
                transition: all 0.2s;
            `;
            button.innerHTML = `<span>🔗</span> ${label || 'View in ' + moduleName}`;
            button.onmouseover = () => button.style.background = '#2980b9';
            button.onmouseout = () => button.style.background = '#3498db';

            return button;
        },

        /**
         * Show linked data indicator
         */
        showLinkedDataBadge: function (count, type) {
            const badge = document.createElement('span');
            badge.className = 'malfb-linked-badge';
            badge.style.cssText = `
                display: inline-flex;
                align-items: center;
                gap: 4px;
                padding: 2px 8px;
                background: #e8f4f8;
                color: #2980b9;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 600;
            `;
            badge.innerHTML = `<span>🔗</span> ${count} ${type}`;
            badge.title = `This item is linked to ${count} ${type}`;
            return badge;
        }
    };

    // Update sync status every minute
    setInterval(updateSyncStatus, 60000);
    updateSyncStatus();

    console.log('✅ MALFB Data Sync UI initialized');
})();
