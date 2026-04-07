/**
 * MALFB Annual Business Plan Performance Management System
 * JavaScript Logic - View Switching, Navigation, and Data Management
 */

// Global router instance
let appRouter = null;

// ═══════════════════════════════════════════════════════════════
// CORE NAVIGATION FUNCTIONS (Available immediately)
// ═══════════════════════════════════════════════════════════════

/**
 * Show a specific view (updated to work with router)
 * @param {string} viewId - The view identifier
 * @param {boolean} updateHash - Whether to update the URL hash (default: true)
 */
function showView(viewId, updateHash = true) {
    // Hide all views
    const views = document.querySelectorAll('.view');
    views.forEach(view => {
        view.classList.remove('active');
    });

    // Show selected view
    const selectedView = document.getElementById('view-' + viewId);
    if (selectedView) {
        selectedView.classList.add('active');
    }

    // Update top navigation active state
    const topNavItems = document.querySelectorAll('.tn');
    topNavItems.forEach(item => item.classList.remove('active'));

    // Map view IDs to top nav indices
    const navMap = {
        'dashboard': 0,
        'programs': 1,
        'departments': 2,
        'entry': 3,
        'reports': 4,
        'settings': 5
    };

    if (navMap[viewId] !== undefined) {
        topNavItems[navMap[viewId]].classList.add('active');
    }

    // Update sidebar active state
    const sidebarItems = document.querySelectorAll('.sb-item');
    sidebarItems.forEach(item => {
        item.classList.remove('active');

        // Check if this sidebar item's onclick matches the current view
        const onclickAttr = item.getAttribute('onclick');
        if (onclickAttr && (
            onclickAttr.includes(`navigateToView('${viewId}')`) ||
            onclickAttr.includes(`showView('${viewId}')`)
        )) {
            item.classList.add('active');
        }
    });

    // Scroll top nav to selected item
    if (topNavItems[navMap[viewId]]) {
        topNavItems[navMap[viewId]].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }

    // Update URL hash if router is enabled and updateHash is true
    if (updateHash && window.location.hash !== '#' + viewId) {
        window.location.hash = viewId;
    }

    console.log('View changed to:', viewId);
}

/**
 * Navigate to a view (wrapper function for router integration)
 * @param {string} viewId - The view identifier
 */
function navigateToView(viewId) {
    if (appRouter) {
        appRouter.navigate(viewId);
    } else {
        showView(viewId, true);
    }
}

/**
 * Navigate to the main MALFB dashboard (All Modules)
 */
function navigateToMainDashboard() {
    // Log navigation for audit
    if (window.MALFB_AUDIT) {
        window.MALFB_AUDIT.log('navigation', {
            description: 'Navigated from Annual Business Plan to Main Dashboard',
            module: 'Annual Business Plan',
            action: 'navigate_to_dashboard'
        });
    }

    // Navigate to dashboard
    window.location.href = 'dashboard.html';
}

/**
 * Logout function - clears session and redirects to login
 */
function logout() {
    // Use MALFB_AUTH logout if available
    if (window.MALFB_AUTH && typeof window.MALFB_AUTH.logout === 'function') {
        window.MALFB_AUTH.logout();
    } else {
        // Fallback logout implementation
        console.warn('MALFB_AUTH not available, using fallback logout');

        // Clear session storage
        ['userEmail', 'userName', 'userRole', 'userDepartment',
            'userId', 'userPermissions', 'loginTime'].forEach(key => {
                sessionStorage.removeItem(key);
            });

        // Redirect to login
        window.location.href = 'login.html';
    }
}

// Export functions to global scope immediately
window.showView = showView;
window.navigateToView = navigateToView;
window.navigateToMainDashboard = navigateToMainDashboard;
window.logout = logout;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function () {
    initializeApp();
});

/**
 * Initialize the application
 */
async function initializeApp() {
    // Initialize router with all views
    initializeRouter();

    // Start in a usable state immediately even if data loading is slow.
    if (!window.location.hash) {
        showView('dashboard', false);
    }

    // Load business plan data in background with timeout protection.
    loadBusinessPlanDataWithTimeout(5000)
        .then((data) => {
            window.businessPlanData = data;
            if (!data) {
                showNotification('Running with limited mode: data source unavailable.', 'warning');
            }
        })
        .catch((error) => {
            console.error('Background data load failed:', error);
            window.businessPlanData = null;
            showNotification('Data is taking too long. Page is open in limited mode.', 'warning');
        });

    // Apply department-based access control
    applyDepartmentAccess();

    // Store initial state
    sessionStorage.setItem('businessPlanLoaded', 'true');

    // Display last updated time
    const lastUpdated = localStorage.getItem('malfb_bp_2026_last_updated');
    if (lastUpdated) {
        const date = new Date(lastUpdated);
        console.log('Data last updated:', date.toLocaleString());
    }

    /**
     * Initialize the router and register all routes
     */
    function initializeRouter() {
        // Check if SubRouter is available
        if (typeof SubRouter === 'undefined') {
            console.warn('SubRouter not available. Using basic navigation.');
            return;
        }

        // Create router instance
        appRouter = new SubRouter({
            defaultRoute: 'dashboard',
            onRouteChange: (route) => {
                console.log('Route changed to:', route.path);
            }
        });

        // Register all view routes
        appRouter.registerRoutes({
            'dashboard': {
                handler: () => showView('dashboard', false),
                options: { title: 'Performance Dashboard' }
            },
            'programs': {
                handler: () => showView('programs', false),
                options: { title: 'Strategic Programs' }
            },
            'departments': {
                handler: () => showView('departments', false),
                options: { title: 'Departments' }
            },
            'entry': {
                handler: () => showView('entry', false),
                options: { title: 'Update Progress' }
            },
            'subprograms': {
                handler: () => showView('entry', false),
                options: { title: 'Sub-Programs' }
            },
            'behind-schedule': {
                handler: () => {
                    showView('programs', false);
                    setTimeout(() => filterByStatus && filterByStatus('behind'), 100);
                },
                options: { title: 'Behind Schedule' }
            },
            'on-track': {
                handler: () => {
                    showView('programs', false);
                    setTimeout(() => filterByStatus && filterByStatus('on-track'), 100);
                },
                options: { title: 'On Track' }
            },
            'reports': {
                handler: () => showView('reports', false),
                options: { title: 'Reports' }
            },
            'quarterly-report': {
                handler: () => {
                    showView('reports', false);
                    setTimeout(() => showReportType && showReportType('quarterly'), 100);
                },
                options: { title: 'Quarterly Report' }
            },
            'kpi-summary': {
                handler: () => {
                    showView('reports', false);
                    setTimeout(() => showReportType && showReportType('kpi'), 100);
                },
                options: { title: 'KPI Summary' }
            },
            'budget-utilisation': {
                handler: () => {
                    showView('reports', false);
                    setTimeout(() => showReportType && showReportType('budget'), 100);
                },
                options: { title: 'Budget Utilisation' }
            },
            'settings': {
                handler: () => showView('settings', false),
                options: { title: 'Settings' }
            }
        });
    }

    /**
     * Load data with timeout so UI does not get blocked by slow fetch responses.
     * @param {number} timeoutMs - Timeout in milliseconds
     * @returns {Promise<Object|null>}
     */
    async function loadBusinessPlanDataWithTimeout(timeoutMs) {
        const timeoutPromise = new Promise((resolve) => {
            setTimeout(() => resolve(null), timeoutMs);
        });

        try {
            return await Promise.race([loadBusinessPlanData(), timeoutPromise]);
        } catch (error) {
            console.error('Failed to load business plan data:', error);
            return null;
        }
    }

    /**
     * Filter programs by status
     * @param {string} status - Status filter (on-track, behind, at-risk)
     */
    function filterByStatus(status) {
        console.log('Filtering by status:', status);

        // Show programs view if not already shown
        showView('programs', false);

        // Add visual feedback
        const statusBadge = document.createElement('div');
        statusBadge.className = 'alert info';
        statusBadge.style.marginBottom = '16px';
        statusBadge.innerHTML = `<span>ℹ️</span><span>Filtering programs by status: <strong>${status}</strong></span>`;

        const programsView = document.getElementById('view-programs');
        if (programsView) {
            // Remove any existing filter badges
            const existingBadge = programsView.querySelector('.alert.info');
            if (existingBadge) {
                existingBadge.remove();
            }

            // Insert at the top of the view
            programsView.insertBefore(statusBadge, programsView.firstChild);

            // Implement actual filtering logic here when program data structure is ready
            // This would filter the displayed programs based on their status
        }
    }

    /**
     * Show specific report type
     * @param {string} reportType - Report type (quarterly, kpi, budget)
     */
    function showReportType(reportType) {
        console.log('Showing report type:', reportType);

        // Show reports view if not already shown
        showView('reports', false);

        // Map report types to display names
        const reportNames = {
            'quarterly': 'Quarterly Progress Report',
            'kpi': 'KPI Summary Report',
            'budget': 'Budget Utilisation Report'
        };

        // Add visual feedback
        const reportBadge = document.createElement('div');
        reportBadge.className = 'alert info';
        reportBadge.style.marginBottom = '16px';
        reportBadge.innerHTML = `<span>📊</span><span>Selected report: <strong>${reportNames[reportType] || reportType}</strong></span>`;

        const reportsView = document.getElementById('view-reports');
        if (reportsView) {
            // Remove any existing report badges
            const existingBadge = reportsView.querySelector('.alert.info');
            if (existingBadge) {
                existingBadge.remove();
            }

            // Insert at the top of the view
            reportsView.insertBefore(reportBadge, reportsView.firstChild);
        }
    }

    /**
     * Apply department-based access control.
     * Directors can only view their own department's data.
     */
    function applyDepartmentAccess() {
        const userDepartment = sessionStorage.getItem('userDepartment');
        const userRole = sessionStorage.getItem('userRole');

        // Map department names to tab identifiers
        const deptMap = {
            'Corporate': 'corporate',
            'Agriculture': 'dard',
            'DARD': 'dard',
            'Livestock': 'livestock',
            'Forests': 'forests',
            'Forestry': 'forests',
            'Biosecurity': 'biosecurity'
        };

        const userDeptKey = deptMap[userDepartment];
        const isDirector = userRole && (userRole.includes('Director') || userRole.includes('director'));
        const isAdmin = userRole && (userRole.includes('Admin') || userRole.includes('admin') || userRole.includes('Super'));

        // If user is a director (not admin), filter departments
        if (isDirector && !isAdmin && userDeptKey) {
            // Hide all department tabs except the user's department
            const deptTabs = document.querySelectorAll('.dept-tab');
            deptTabs.forEach(tab => {
                const tabText = tab.textContent.toLowerCase();
                const isUserDept = tabText.includes(userDeptKey) ||
                    (userDeptKey === 'dard' && tabText.includes('dard')) ||
                    (userDeptKey === 'livestock' && tabText.includes('livestock')) ||
                    (userDeptKey === 'forests' && tabText.includes('forests')) ||
                    (userDeptKey === 'biosecurity' && tabText.includes('biosecurity')) ||
                    (userDeptKey === 'corporate' && tabText.includes('corporate'));

                if (!isUserDept) {
                    tab.style.display = 'none';
                } else {
                    // Auto-select the user's department tab
                    tab.classList.add('active');
                    // Trigger the department view
                    if (tab.hasAttribute('onclick')) {
                        setTimeout(() => {
                            setDept(userDeptKey);
                        }, 100);
                    }
                }
            });

            // Add restriction notice
            addAccessNotice(userDepartment);
        }
    }

    /**
     * Add access restriction notice for department directors
     */
    function addAccessNotice(department) {
        const dashboardView = document.getElementById('view-dashboard');
        if (dashboardView && !document.getElementById('accessNotice')) {
            const notice = document.createElement('div');
            notice.id = 'accessNotice';
            notice.className = 'alert info';
            notice.style.marginBottom = '20px';
            notice.innerHTML = `
            <span>ℹ️</span>
            <span><strong>Department Access:</strong> You are viewing data for <strong>${department}</strong> department only. Contact your administrator for cross-department access.</span>
        `;
            dashboardView.insertBefore(notice, dashboardView.firstChild);
        }
    }

    /**
     * Set the selected department and update the department content
     * @param {string} dept - The department key (corporate, dard, livestock, forests, biosecurity)
     */
    function setDept(dept) {
        // Update active tab
        const deptTabs = document.querySelectorAll('.dept-tab');
        deptTabs.forEach(tab => tab.classList.remove('active'));
        event.target.classList.add('active');

        // Department descriptions and content
        const deptContent = {
            corporate: {
                alert: '<div class="alert info"><span>🏢</span><span><strong>MALFB Corporate Services Unit</strong> — Department Budget: VT 311,381,525 | Director: Corporate Services Director | 5 Sub-Programs</span></div>',
                title: 'Corporate Services — Sub-Program KPI Tracker',
                subPrograms: [
                    { code: '71A', name: 'Administration & Payroll', program: 'MAH', annual: '4 admin reports', q1Target: '1 report', q1Actual: '1 report', progress: 100, status: 'On Track' },
                    { code: '71C', name: 'Industrial Hemp & Cannabis', program: 'MAB', annual: '1 compliance report', q1Target: '0.25 report', q1Actual: 'Planning phase', progress: 30, status: 'At Risk' },
                    { code: '71D', name: 'Resilience in Agri', program: 'MAC', annual: '4 quarterly reports', q1Target: '1 report', q1Actual: '1 report', progress: 100, status: 'On Track' },
                    { code: '71F', name: 'CODEX', program: 'MAD', annual: '1 CODEX report', q1Target: '—', q1Actual: 'Not started', progress: 0, status: 'Not Started' }
                ]
            },
            dard: {
                alert: '<div class="alert info"><span>🌾</span><span><strong>Department of Agriculture and Rural Development (DARD)</strong> — Budget: VT 532,946,000 | 11 Sub-Programs covering Kava, Coconut, Cacao, Coffee, Spices, Fruits, Root Crops, Vegetables, Aelan Kakae, Product Standards</span></div>',
                title: 'DARD — Sub-Program KPI Tracker',
                subPrograms: [
                    { code: '47B', name: 'Kava Development', program: 'MAB', annual: '50 farmers', q1Target: '10 farmers', q1Actual: '8 farmers', progress: 80, status: 'At Risk' },
                    { code: '47C', name: 'Coconut Development', program: 'MAB', annual: '12 farmers', q1Target: '12 farmers', q1Actual: '14 farmers', progress: 100, status: 'On Track' },
                    { code: '47D', name: 'Cacao Development', program: 'MAB', annual: '10 farmers', q1Target: '10 farmers', q1Actual: '6 farmers', progress: 60, status: 'Behind' },
                    { code: '47N', name: 'Vegetable Development', program: 'MAC', annual: '15 farmers', q1Target: '15 farmers', q1Actual: '15 farmers', progress: 100, status: 'On Track' }
                ]
            },
            livestock: {
                alert: '<div class="alert info"><span>🐄</span><span><strong>Department of Livestock</strong> — Budget: VT 420,000,000 | 8 Sub-Programs: Cattle (6 focus islands), Apiculture, Small Ruminant, Poultry, Pig, Local Food, Product Standards</span></div>',
                title: 'Livestock — Sub-Program KPI Tracker',
                subPrograms: [
                    { code: '89A', name: 'Livestock Administration', program: 'MAH', annual: '4 reports', q1Target: '1 report', q1Actual: '1 report', progress: 100, status: 'On Track' },
                    { code: '89B', name: 'Cattle Development', program: 'MAB', annual: '6 islands', q1Target: '6 islands', q1Actual: '4 islands', progress: 67, status: 'At Risk' },
                    { code: '89C', name: 'Small Ruminant', program: 'MAC', annual: '12 farms', q1Target: '3 farms', q1Actual: '3 farms', progress: 100, status: 'On Track' },
                    { code: '89J', name: 'Poultry Development', program: 'MAC', annual: '8 sites', q1Target: '2 sites', q1Actual: '2 sites', progress: 100, status: 'On Track' }
                ]
            },
            forests: {
                alert: '<div class="alert warn"><span>🌲</span><span><strong>Department of Forests</strong> — Budget: VT 480,000,000 | 6 Sub-Programs | <strong>MAE program significantly behind target (22%). Budget release delays reported.</strong></span></div>',
                title: 'Forests — Sub-Program KPI Tracker',
                subPrograms: [
                    { code: '72A', name: 'Forest Administration', program: 'MAH', annual: '4 reports', q1Target: '1 report', q1Actual: '1 report', progress: 100, status: 'On Track' },
                    { code: '72B', name: 'Forest Landscape Restoration', program: 'MAE', annual: '1 plan', q1Target: '1 plan', q1Actual: '0 plans', progress: 15, status: 'Behind' },
                    { code: '72C', name: 'Commercial Timber', program: 'MAB', annual: '5 farmers', q1Target: '5 farmers', q1Actual: '2 farmers', progress: 40, status: 'Behind' },
                    { code: '72H', name: 'Forest Conservation', program: 'MAE', annual: '2 sites', q1Target: '0.5', q1Actual: '0 sites', progress: 20, status: 'Behind' }
                ]
            },
            biosecurity: {
                alert: '<div class="alert info"><span>🛡️</span><span><strong>Biosecurity Vanuatu</strong> — Budget: VT 380,000,000 | Focus: CRB management, border control, plant health, animal health, food safety</span></div>',
                title: 'Biosecurity Vanuatu — Sub-Program KPI Tracker',
                subPrograms: [
                    { code: '49A', name: 'Biosecurity Administration', program: 'MAH', annual: '4 reports', q1Target: '1 report', q1Actual: '1 report', progress: 100, status: 'On Track' },
                    { code: '49F', name: 'Plant Health', program: 'MAD', annual: '4 inspections', q1Target: '1 inspection', q1Actual: '1 inspection', progress: 100, status: 'On Track' },
                    { code: '49I', name: 'Animal Health', program: 'MAD', annual: '12 inspections', q1Target: '3 inspections', q1Actual: '2 inspections', progress: 67, status: 'At Risk' },
                    { code: '49J', name: 'Food Safety', program: 'MAD', annual: '8 audits', q1Target: '2 audits', q1Actual: '1 audit', progress: 50, status: 'At Risk' }
                ]
            }
        };

        // Get department data
        const data = deptContent[dept] || deptContent.corporate;

        // Build HTML content
        let html = data.alert;
        html += '<div class="card">';
        html += '<div class="card-header"><span class="card-title">' + data.title + '</span><span class="badge b-blue">FY 2026</span></div>';
        html += '<div class="card-body" style="padding:0"><table class="tbl"><tr>';
        html += '<th>Sub-Program</th><th>Code</th><th>Program</th><th>Annual Target</th><th>Q1 Target</th><th>Q1 Actual</th><th>Progress</th><th>Status</th>';
        html += '</tr>';

        // Add sub-program rows
        data.subPrograms.forEach(prog => {
            const statusClass = getStatusClass(prog.status);
            const progressColor = getProgressColor(prog.progress);

            html += '<tr>';
            html += '<td><strong>' + prog.name + '</strong></td>';
            html += '<td class="badge b-gray" style="display:inline">' + prog.code + '</td>';
            html += '<td><span class="badge b-gold">' + prog.program + '</span></td>';
            html += '<td>' + prog.annual + '</td>';
            html += '<td>' + prog.q1Target + '</td>';
            html += '<td>' + prog.q1Actual + '</td>';
            html += '<td><div style="display:flex;align-items:center;gap:5px">';
            html += '<div style="width:45px;height:5px;border-radius:3px;background:#e9ecef;overflow:hidden">';
            html += '<div style="width:' + prog.progress + '%;height:100%;background:' + progressColor + '"></div></div>';
            html += prog.progress + '%</div></td>';
            html += '<td><span class="status-chip ' + statusClass + '">' + prog.status + '</span></td>';
            html += '</tr>';
        });

        html += '</table></div></div>';

        // Update department content
        document.getElementById('dept-content').innerHTML = html;
    }

    /**
     * Get status chip CSS class based on status string
     * @param {string} status - The status (On Track, At Risk, Behind, Not Started)
     * @returns {string} CSS class name
     */
    function getStatusClass(status) {
        const statusMap = {
            'On Track': 's-on-track',
            'At Risk': 's-at-risk',
            'Behind': 's-behind',
            'Not Started': 's-not-started',
            'Complete': 's-complete'
        };
        return statusMap[status] || 's-not-started';
    }

    /**
     * Get progress bar color based on percentage
     * @param {number} progress - Progress percentage (0-100)
     * @returns {string} Color hex code
     */
    function getProgressColor(progress) {
        if (progress >= 90) return '#1A7A3C';    // Green - On Track
        if (progress >= 70) return '#E8A020';    // Gold - Good Progress
        if (progress >= 50) return '#D4A843';    // Amber - At Risk
        return '#C0392B';                        // Red - Behind
    }

    /**
     * Filter programs by strategic objective
     * @param {string} programCode - Program code (MAB, MAC, MAD, MAE, MAH) or 'all'
     */
    function filterByProgram(programCode) {
        console.log('Filtering by program:', programCode);

        const programsView = document.getElementById('view-programs');
        if (!programsView) return;

        // Update active tab styling
        const tabs = programsView.querySelectorAll('.dept-tab');
        tabs.forEach(tab => {
            tab.classList.remove('active');
            const onclick = tab.getAttribute('onclick');
            if (onclick && onclick.includes(`'${programCode}'`)) {
                tab.classList.add('active');
            } else if (programCode === 'all' && tab.textContent.includes('All Programs')) {
                tab.classList.add('active');
            }
        });

        // Filter program cards
        const programCards = programsView.querySelectorAll('.g3 > .card');
        programCards.forEach(card => {
            if (programCode === 'all') {
                card.style.display = 'block';
            } else {
                const cardTitle = card.querySelector('.card-title');
                if (cardTitle && cardTitle.textContent.includes(programCode.toUpperCase())) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            }
        });

        // Show notification
        const programNames = {
            'all': 'All Programs',
            'MAB': 'Program MAB — Improved Sustainable Agri Production',
            'MAC': 'Program MAC — Enhance Food Security & Local Production',
            'MAD': 'Program MAD — Safety, Protection and Quality',
            'MAE': 'Program MAE — Natural Resource Management',
            'MAH': 'Program MAH — Institutional Capacity'
        };

        showNotification(`Filtering: ${programNames[programCode] || programCode}`, 'info');
    }

    /**
     * Show notification toast
     * @param {string} message - Notification message
     * @param {string} type - Notification type (success, error, info, warning)
     */
    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existing = document.querySelector('.toast-notification');
        if (existing) existing.remove();

        // Create notification element
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 12px 20px;
            background: ${type === 'success' ? '#27AE60' : type === 'error' ? '#C0392B' : type === 'warning' ? '#E67E22' : '#2980B9'};
            color: white;
            border-radius: 6px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            font-size: 14px;
            font-weight: 500;
            animation: slideInRight 0.3s ease-out;
            max-width: 400px;
        `;
        toast.textContent = message;

        // Add animation keyframes if not already present
        if (!document.getElementById('toast-animations')) {
            const style = document.createElement('style');
            style.id = 'toast-animations';
            style.textContent = `
                @keyframes slideInRight {
                    from {
                        transform: translateX(400px);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                @keyframes slideOutRight {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(400px);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(toast);

        // Auto-remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    /**
     * Export table data to CSV format
     */
    function exportToCSV() {
        const table = document.querySelector('table.tbl');
        if (!table) return;

        let csv = [];

        // Get all rows
        const rows = table.querySelectorAll('tr');
        rows.forEach(row => {
            const cells = row.querySelectorAll('th, td');
            const rowData = [];
            cells.forEach(cell => {
                // Get text content, stripping HTML
                const text = cell.textContent.trim().replace(/\n/g, ' ').replace(/,/g, ';');
                rowData.push('"' + text + '"');
            });
            csv.push(rowData.join(','));
        });

        // Create download link
        const csvContent = csv.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'business-plan-data.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    }

    /**
     * Format currency value to VT format
     * @param {number} num - The number to format
     * @returns {string} Formatted currency string
     */
    function formatCurrency(num) {
        return 'VT ' + num.toLocaleString();
    }

    /**
     * Handle quarter button click
     */
    document.addEventListener('click', function (e) {
        if (e.target.classList.contains('q-btn')) {
            // Remove active class from all q-btn in same parent
            const parent = e.target.parentElement;
            if (parent) {
                parent.querySelectorAll('.q-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
            }
            // Add active class to clicked button
            e.target.classList.add('active');
        }
    });

    /**
     * Initialize sidebar navigation with default state
     */
    function initializeSidebarNav() {
        const sidebarItems = document.querySelectorAll('.sb-item');
        sidebarItems.forEach(item => {
            item.addEventListener('click', function () {
                sidebarItems.forEach(i => i.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }

    // Initialize sidebar on load
    initializeSidebarNav();

    // Initialize user display
    initializeUserDisplay();

    // Handle hash-based navigation on page load and hash change
    initializeHashNavigation();

    // Export functions to global scope for HTML onclick handlers
    window.showView = showView;
    window.setDept = setDept;
    window.exportToCSV = exportToCSV;
    window.formatCurrency = formatCurrency;
    window.navigateToView = navigateToView;
    window.filterByStatus = filterByStatus;
    window.showReportType = showReportType;
    window.navigateToMainDashboard = navigateToMainDashboard;
    window.logout = logout;
    window.filterByProgram = filterByProgram;
    window.showNotification = showNotification;

    /**
     * Initialize hash-based navigation
     */
    function initializeHashNavigation() {
        // Handle initial hash on page load
        if (window.location.hash) {
            const hash = window.location.hash.substring(1); // Remove the #
            if (hash) {
                // Small delay to ensure DOM is fully ready
                setTimeout(() => navigateToView(hash), 100);
            }
        }

        // Handle hash changes (back/forward browser buttons)
        window.addEventListener('hashchange', function () {
            const hash = window.location.hash.substring(1);
            if (hash) {
                navigateToView(hash);
            } else {
                navigateToView('dashboard');
            }
        });
    }

    /**
     * Initialize user display with session data
     */
    function initializeUserDisplay() {
        const userName = sessionStorage.getItem('userName');
        const userRole = sessionStorage.getItem('userRole');
        const userDepartment = sessionStorage.getItem('userDepartment');

        // Update user chip if elements exist
        const userChip = document.querySelector('.user-chip');
        if (userChip && userName) {
            const userAv = userChip.querySelector('.user-av');
            const userNameSpan = userChip.querySelector('span');

            if (userAv) {
                // Create initials from userName
                const nameParts = userName.split(' ');
                const initials = nameParts.length >= 2
                    ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
                    : userName.substring(0, 2).toUpperCase();
                userAv.textContent = initials;
            }

            if (userNameSpan) {
                userNameSpan.textContent = userRole || userName;
            }
        }

        // Log user info for debugging
        console.log('User initialized:', {
            name: userName,
            role: userRole,
            department: userDepartment
        });
    }

}
