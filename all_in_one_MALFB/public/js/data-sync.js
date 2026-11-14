/**
 * MALFB - Centralized Data Synchronization System
 * Ensures all modules share and update data in real-time
 * 
 * This system creates a unified data store that all modules can access and update.
 * When data changes in one module, all other modules are automatically notified.
 */

(function () {
    'use strict';

    // Central data store keys
    const DATA_KEYS = {
        PROJECTS: 'malfb_projects_data',
        PROCUREMENT: 'malfb_procurement_data',
        NFI: 'malfb_nfi_data',
        BUSINESS_PLAN: 'malfb_business_plan_data',
        EXECUTIVE_TODO: 'malfb_executive_todo_data',
        FSI: 'malfb_fsi_data',
        LIVESTOCK: 'malfb_livestock_data',
        LAST_SYNC: 'malfb_last_sync_time'
    };

    // Event listeners for data changes
    const dataChangeListeners = {};

    /**
     * Get data from centralized store
     * @param {string} key - Data key from DATA_KEYS
     * @returns {any} Parsed data or null
     */
    window.MALFB_DATA = {
        get: function (key) {
            try {
                const data = localStorage.getItem(key);
                return data ? JSON.parse(data) : null;
            } catch (e) {
                console.error('Error reading data:', key, e);
                return null;
            }
        },

        /**
         * Save data to centralized store and notify all listeners
         * @param {string} key - Data key from DATA_KEYS
         * @param {any} data - Data to save
         * @param {object} metadata - Optional metadata (user, timestamp, module)
         */
        set: function (key, data, metadata = {}) {
            try {
                const envelope = {
                    data: data,
                    metadata: {
                        updatedBy: sessionStorage.getItem('userName') || 'System',
                        updatedAt: new Date().toISOString(),
                        module: metadata.module || 'Unknown',
                        department: sessionStorage.getItem('userDepartment') || 'System',
                        ...metadata
                    }
                };

                localStorage.setItem(key, JSON.stringify(envelope));
                localStorage.setItem(DATA_KEYS.LAST_SYNC, new Date().toISOString());

                // Notify all listeners
                this.notifyChange(key, envelope);

                // Broadcast to other tabs/windows
                this.broadcastChange(key, envelope);

                return true;
            } catch (e) {
                console.error('Error saving data:', key, e);
                return false;
            }
        },

        /**
         * Update specific fields in existing data
         * @param {string} key - Data key
         * @param {object} updates - Fields to update
         */
        update: function (key, updates, metadata = {}) {
            const current = this.get(key);
            const currentData = current ? current.data : {};
            const merged = { ...currentData, ...updates };
            return this.set(key, merged, metadata);
        },

        /**
         * Subscribe to data changes
         * @param {string} key - Data key to watch
         * @param {function} callback - Function to call on change
         * @returns {string} Subscription ID
         */
        subscribe: function (key, callback) {
            if (!dataChangeListeners[key]) {
                dataChangeListeners[key] = {};
            }
            const id = 'sub_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            dataChangeListeners[key][id] = callback;
            return id;
        },

        /**
         * Unsubscribe from data changes
         * @param {string} key - Data key
         * @param {string} subscriptionId - Subscription ID to remove
         */
        unsubscribe: function (key, subscriptionId) {
            if (dataChangeListeners[key]) {
                delete dataChangeListeners[key][subscriptionId];
            }
        },

        /**
         * Notify all subscribers of data change
         * @param {string} key - Data key that changed
         * @param {object} envelope - Data envelope with metadata
         */
        notifyChange: function (key, envelope) {
            if (dataChangeListeners[key]) {
                Object.values(dataChangeListeners[key]).forEach(callback => {
                    try {
                        callback(envelope.data, envelope.metadata);
                    } catch (e) {
                        console.error('Error in data change listener:', e);
                    }
                });
            }
        },

        /**
         * Broadcast change to other tabs/windows
         */
        broadcastChange: function (key, envelope) {
            const event = new CustomEvent('malfb-data-change', {
                detail: { key, envelope }
            });
            window.dispatchEvent(event);
        },

        /**
         * Get last sync timestamp
         */
        getLastSync: function () {
            return localStorage.getItem(DATA_KEYS.LAST_SYNC);
        },

        /**
         * Clear all data (admin only)
         */
        clearAll: function () {
            if (sessionStorage.getItem('userRole') !== 'System Administrator') {
                console.error('Only System Administrators can clear data');
                return false;
            }
            Object.values(DATA_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        },

        /**
         * Export all data for backup
         */
        exportAll: function () {
            const exportData = {};
            Object.entries(DATA_KEYS).forEach(([name, key]) => {
                exportData[name] = this.get(key);
            });
            return exportData;
        },

        /**
         * Import data from backup
         */
        importAll: function (importData) {
            if (sessionStorage.getItem('userRole') !== 'System Administrator') {
                console.error('Only System Administrators can import data');
                return false;
            }
            Object.entries(importData).forEach(([name, value]) => {
                const key = DATA_KEYS[name];
                if (key && value) {
                    this.set(key, value.data, { ...value.metadata, module: 'Import' });
                }
            });
            return true;
        }
    };

    // Expose DATA_KEYS for module use
    window.MALFB_DATA.KEYS = DATA_KEYS;

    // Listen for storage events from other tabs
    window.addEventListener('storage', function (e) {
        if (e.key && e.key.startsWith('malfb_') && e.newValue) {
            try {
                const envelope = JSON.parse(e.newValue);
                window.MALFB_DATA.notifyChange(e.key, envelope);
            } catch (err) {
                console.error('Error processing storage event:', err);
            }
        }
    });

    // Cross-module data linking helpers
    window.MALFB_DATA.linking = {
        /**
         * Link project to business plan
         */
        linkProjectToBusinessPlan: function (projectId, businessPlanSubProgram) {
            const projects = window.MALFB_DATA.get(DATA_KEYS.PROJECTS) || { data: {} };
            const bp = window.MALFB_DATA.get(DATA_KEYS.BUSINESS_PLAN) || { data: {} };

            if (!projects.data[projectId]) {
                console.error('Project not found:', projectId);
                return false;
            }

            // Add link in project
            projects.data[projectId].linkedBusinessPlan = businessPlanSubProgram;

            // Add link in business plan
            if (!bp.data.linkedProjects) bp.data.linkedProjects = {};
            if (!bp.data.linkedProjects[businessPlanSubProgram]) {
                bp.data.linkedProjects[businessPlanSubProgram] = [];
            }
            if (!bp.data.linkedProjects[businessPlanSubProgram].includes(projectId)) {
                bp.data.linkedProjects[businessPlanSubProgram].push(projectId);
            }

            window.MALFB_DATA.set(DATA_KEYS.PROJECTS, projects.data, { module: 'Data Linking' });
            window.MALFB_DATA.set(DATA_KEYS.BUSINESS_PLAN, bp.data, { module: 'Data Linking' });

            return true;
        },

        /**
         * Link procurement to project
         */
        linkProcurementToProject: function (procurementId, projectId) {
            const procurement = window.MALFB_DATA.get(DATA_KEYS.PROCUREMENT) || { data: {} };
            const projects = window.MALFB_DATA.get(DATA_KEYS.PROJECTS) || { data: {} };

            if (!procurement.data[procurementId]) {
                console.error('Procurement not found:', procurementId);
                return false;
            }

            // Add link in procurement
            procurement.data[procurementId].linkedProject = projectId;

            // Add link in project
            if (projects.data[projectId]) {
                if (!projects.data[projectId].linkedProcurements) {
                    projects.data[projectId].linkedProcurements = [];
                }
                if (!projects.data[projectId].linkedProcurements.includes(procurementId)) {
                    projects.data[projectId].linkedProcurements.push(procurementId);
                }
            }

            window.MALFB_DATA.set(DATA_KEYS.PROCUREMENT, procurement.data, { module: 'Data Linking' });
            window.MALFB_DATA.set(DATA_KEYS.PROJECTS, projects.data, { module: 'Data Linking' });

            return true;
        },

        /**
         * Get all linked data for an entity
         */
        getLinkedData: function (entityType, entityId) {
            const links = {
                projects: [],
                procurements: [],
                businessPlans: [],
                nfi: []
            };

            const allData = {
                projects: window.MALFB_DATA.get(DATA_KEYS.PROJECTS),
                procurement: window.MALFB_DATA.get(DATA_KEYS.PROCUREMENT),
                businessPlan: window.MALFB_DATA.get(DATA_KEYS.BUSINESS_PLAN),
                nfi: window.MALFB_DATA.get(DATA_KEYS.NFI)
            };

            // Find all linked entities
            Object.entries(allData).forEach(([key, envelope]) => {
                if (!envelope || !envelope.data) return;

                Object.entries(envelope.data).forEach(([id, item]) => {
                    if (item.linkedProject === entityId) links.projects.push({ type: key, id, data: item });
                    if (item.linkedProcurement === entityId) links.procurements.push({ type: key, id, data: item });
                    if (item.linkedBusinessPlan === entityId) links.businessPlans.push({ type: key, id, data: item });
                });
            });

            return links;
        }
    };

    // ═══ AUDIT LOGGING SYSTEM ════════════════════════════════════════════════
    /**
     * Centralized audit logging for all system actions
     */
    window.MALFB_AUDIT = {
        /**
         * Log an action to the audit trail
         * @param {string} action - Action type (e.g., 'USER_LOGIN', 'USER_CREATED', 'DATA_EXPORT')
         * @param {object} details - Additional details about the action
         */
        log: function (action, details = {}) {
            try {
                const logs = this.getLogs();
                const logEntry = {
                    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                    timestamp: new Date().toISOString(),
                    action: action,
                    user: sessionStorage.getItem('userName') || 'System',
                    userId: sessionStorage.getItem('userId') || 'system',
                    userEmail: sessionStorage.getItem('userEmail') || 'system@malfb.gov.vu',
                    userRole: sessionStorage.getItem('userRole') || 'System',
                    department: sessionStorage.getItem('userDepartment') || 'System',
                    details: details,
                    userAgent: navigator.userAgent,
                    sessionId: sessionStorage.getItem('loginTime') || Date.now()
                };

                logs.push(logEntry);

                // Keep only last 1000 logs to prevent storage overflow
                if (logs.length > 1000) {
                    logs.splice(0, logs.length - 1000);
                }

                localStorage.setItem('malfb_audit_logs', JSON.stringify(logs));
                return logEntry;
            } catch (e) {
                console.error('Failed to write audit log:', e);
                return null;
            }
        },

        /**
         * Get all audit logs
         */
        getLogs: function () {
            try {
                const data = localStorage.getItem('malfb_audit_logs');
                return data ? JSON.parse(data) : [];
            } catch (e) {
                console.error('Error reading audit logs:', e);
                return [];
            }
        },

        /**
         * Get logs filtered by criteria
         */
        getFilteredLogs: function (filters = {}) {
            let logs = this.getLogs();

            if (filters.action) {
                logs = logs.filter(log => log.action === filters.action);
            }
            if (filters.user) {
                logs = logs.filter(log => log.user.toLowerCase().includes(filters.user.toLowerCase()));
            }
            if (filters.startDate) {
                logs = logs.filter(log => new Date(log.timestamp) >= new Date(filters.startDate));
            }
            if (filters.endDate) {
                logs = logs.filter(log => new Date(log.timestamp) <= new Date(filters.endDate));
            }

            return logs;
        },

        /**
         * Clear all audit logs (admin only)
         */
        clearLogs: function () {
            if (sessionStorage.getItem('userRole') !== 'System Administrator') {
                console.error('Only System Administrators can clear audit logs');
                return false;
            }
            localStorage.removeItem('malfb_audit_logs');
            return true;
        },

        /**
         * Export logs as JSON
         */
        exportLogs: function () {
            const logs = this.getLogs();
            return {
                exportDate: new Date().toISOString(),
                totalLogs: logs.length,
                logs: logs
            };
        }
    };

    // ═══ SESSION MANAGEMENT SYSTEM ════════════════════════════════════════════
    /**
     * Track and manage active user sessions
     */
    window.MALFB_SESSIONS = {
        /**
         * Register a new session (called on login)
         */
        register: function (userData) {
            try {
                const sessions = this.getAll();
                const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

                const sessionData = {
                    sessionId: sessionId,
                    userId: userData.userId || userData.id,
                    userName: userData.name,
                    userEmail: userData.email,
                    userRole: userData.role,
                    department: userData.department,
                    loginTime: new Date().toISOString(),
                    lastActivity: new Date().toISOString(),
                    userAgent: navigator.userAgent,
                    isActive: true
                };

                sessions[sessionId] = sessionData;
                localStorage.setItem('malfb_active_sessions', JSON.stringify(sessions));

                // Store session ID in sessionStorage for this tab
                sessionStorage.setItem('malfb_session_id', sessionId);

                return sessionData;
            } catch (e) {
                console.error('Failed to register session:', e);
                return null;
            }
        },

        /**
         * Update session heartbeat (called periodically)
         */
        updateHeartbeat: function () {
            try {
                const sessionId = sessionStorage.getItem('malfb_session_id');
                if (!sessionId) return false;

                const sessions = this.getAll();
                if (sessions[sessionId]) {
                    sessions[sessionId].lastActivity = new Date().toISOString();
                    sessions[sessionId].isActive = true;
                    localStorage.setItem('malfb_active_sessions', JSON.stringify(sessions));
                    return true;
                }
                return false;
            } catch (e) {
                console.error('Failed to update heartbeat:', e);
                return false;
            }
        },

        /**
         * End a session (called on logout)
         */
        end: function (sessionId) {
            try {
                sessionId = sessionId || sessionStorage.getItem('malfb_session_id');
                if (!sessionId) return false;

                const sessions = this.getAll();
                if (sessions[sessionId]) {
                    sessions[sessionId].isActive = false;
                    sessions[sessionId].logoutTime = new Date().toISOString();
                    localStorage.setItem('malfb_active_sessions', JSON.stringify(sessions));
                }

                sessionStorage.removeItem('malfb_session_id');
                return true;
            } catch (e) {
                console.error('Failed to end session:', e);
                return false;
            }
        },

        /**
         * Get all sessions
         */
        getAll: function () {
            try {
                const data = localStorage.getItem('malfb_active_sessions');
                return data ? JSON.parse(data) : {};
            } catch (e) {
                console.error('Error reading sessions:', e);
                return {};
            }
        },

        /**
         * Get only active sessions (within last 10 minutes)
         */
        getActive: function () {
            const sessions = this.getAll();
            const now = new Date();
            const activeTimeout = 10 * 60 * 1000; // 10 minutes

            return Object.values(sessions).filter(session => {
                if (!session.isActive) return false;
                const lastActivity = new Date(session.lastActivity);
                return (now - lastActivity) < activeTimeout;
            });
        },

        /**
         * Force logout a session (admin only)
         */
        forceLogout: function (sessionId) {
            if (sessionStorage.getItem('userRole') !== 'System Administrator') {
                console.error('Only System Administrators can force logout');
                return false;
            }
            return this.end(sessionId);
        },

        /**
         * Cleanup old sessions (older than 24 hours)
         */
        cleanup: function () {
            try {
                const sessions = this.getAll();
                const now = new Date();
                const cleanupThreshold = 24 * 60 * 60 * 1000; // 24 hours

                let cleaned = 0;
                Object.keys(sessions).forEach(sessionId => {
                    const session = sessions[sessionId];
                    const lastActivity = new Date(session.lastActivity);

                    if ((now - lastActivity) > cleanupThreshold) {
                        delete sessions[sessionId];
                        cleaned++;
                    }
                });

                if (cleaned > 0) {
                    localStorage.setItem('malfb_active_sessions', JSON.stringify(sessions));
                }

                return cleaned;
            } catch (e) {
                console.error('Failed to cleanup sessions:', e);
                return 0;
            }
        }
    };

    // Auto-update session heartbeat every 2 minutes
    if (sessionStorage.getItem('userName')) {
        setInterval(function () {
            window.MALFB_SESSIONS.updateHeartbeat();
        }, 2 * 60 * 1000);
    }

    // Cleanup old sessions on page load
    window.addEventListener('load', function () {
        window.MALFB_SESSIONS.cleanup();
    });

    console.log('✅ MALFB Data Sync System initialized');
})();
