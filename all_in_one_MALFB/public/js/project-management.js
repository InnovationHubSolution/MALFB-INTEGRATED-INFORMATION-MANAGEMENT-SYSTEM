/**
 * MALFB Project Management Information System
 * JavaScript for handling views, navigation, and interactions
 */

// Sample project data
const projectsData = {
    agriculture: [
        {
            code: '22A572',
            title: 'Ecosystem Restoration & Sustainable Land Management in Tongoa Island',
            dept: 'FORESTRY / DARD / LIVESTOCK',
            partner: 'GEF6 / FAO / SPREP',
            focal: 'William Bani',
            budget: 'VT 64,034,631',
            budgetNum: 64034631,
            spent: 55535599,
            timeline: '2021–2025',
            status: 'ongoing',
            description: 'Technical support for restoration activities in Tagabe, Lenakel Catchment and Port Resolution.'
        },
        {
            code: '18A472',
            title: 'Enhance availability of improved quality Canarium',
            dept: 'FORESTRY (DARD)',
            partner: 'ACIAR',
            focal: 'Michael Tabi',
            budget: 'VT 9,039,742',
            budgetNum: 9039742,
            spent: 8692714,
            timeline: '2018–2024',
            status: 'completed',
            description: 'Evaluation of wild canarium resources.'
        },
        {
            code: '24B112',
            title: 'Sustainable Kava Farming Practices & Market Linkages',
            dept: 'AGRICULTURE (DARD)',
            partner: 'Government of Australia',
            focal: 'Marie Bongnaim',
            budget: 'VT 32,400,000',
            budgetNum: 32400000,
            spent: 12800000,
            timeline: '2024–2027',
            status: 'ongoing',
            description: 'Support sustainable kava production through training.'
        }
    ],
    livestock: [
        {
            code: '24L001',
            title: 'Cattle Development Support Programme',
            dept: 'LIVESTOCK',
            partner: 'Government of New Zealand',
            focal: 'Timothy Kalua',
            budget: 'VT 50,000,000',
            budgetNum: 50000000,
            spent: 21800000,
            timeline: '2024–2027',
            status: 'ongoing',
            description: 'Development support for cattle farming on 6 focus islands.'
        },
        {
            code: '23L002',
            title: 'National Apiculture Development Program',
            dept: 'LIVESTOCK',
            partner: 'SPC',
            focal: 'Anna Vira',
            budget: 'VT 14,200,000',
            budgetNum: 14200000,
            spent: 10800000,
            timeline: '2023–2026',
            status: 'ongoing',
            description: 'Support for honey bee farmers.'
        }
    ],
    forestry: [
        {
            code: '22A572',
            title: 'ERSLMTI — Tongoa Island Ecosystem Restoration',
            dept: 'FORESTRY / DARD',
            partner: 'GEF6 / FAO',
            focal: 'William Bani',
            budget: 'VT 64,034,631',
            budgetNum: 64034631,
            spent: 55535599,
            timeline: '2021–2025',
            status: 'ongoing',
            description: 'Ecosystem restoration and land management.'
        }
    ],
    biosecurity: [
        {
            code: '24B001',
            title: 'Coconut Rhinoceros Beetle (CRB) Management',
            dept: 'BIOSECURITY',
            partner: 'ACIAR / SPC',
            focal: 'Meriam Toalak',
            budget: 'VT 38,200,000',
            budgetNum: 38200000,
            spent: 28400000,
            timeline: '2024–2026',
            status: 'ongoing',
            description: 'Emergency CRB outbreak management in Santo.'
        }
    ]
};

let currentDept = null;
let currentProject = null;

/**
 * Navigate to a specific view
 */
function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const el = document.getElementById('view-' + viewId);
    if (el) el.classList.add('active');

    document.querySelectorAll('.sb-item').forEach(i => i.classList.remove('active'));
    updateBreadcrumb([]);
}

/**
 * Go to home dashboard
 */
function goHome() {
    showView('home');
    document.getElementById('sb-home').classList.add('active');
    updateBreadcrumb([{ label: '🏠 Home', fn: goHome }]);
}

/**
 * Show a project category
 */
function showCategory(cat) {
    document.querySelectorAll('.sb-item').forEach(i => i.classList.remove('active'));
    const catNames = {
        gip: 'MALFB GIP Projects',
        ext: 'External Ministry GIP',
        soe: 'State-Owned Enterprise',
        ika: 'In-Kind Partnership'
    };

    const sb = document.getElementById('sb-' + cat);
    if (sb) sb.classList.add('active');

    showView('category');

    document.getElementById('cat-title').textContent = catNames[cat] || 'Projects';
    document.getElementById('cat-sub').textContent = 'Select a department to view projects';

    updateBreadcrumb([
        { label: '🏠 Home', fn: goHome },
        { label: catNames[cat], fn: () => showCategory(cat) }
    ]);
}

/**
 * Show department projects
 */
function showDept(dept) {
    currentDept = dept;
    const projects = projectsData[dept] || [];

    const deptNames = {
        agriculture: 'Agriculture Department (DARD)',
        livestock: 'Livestock Department',
        forestry: 'Forestry Department (DOF)',
        biosecurity: 'Bio-Security Department (BIOV)'
    };

    document.getElementById('dept-title').textContent = deptNames[dept];

    // Populate project list
    const listEl = document.getElementById('proj-list');
    listEl.innerHTML = projects.map((p, i) => `
        <div class="proj-row" onclick="showProjectDetail('${dept}', ${i})">
            <div class="proj-arrow">P${i + 1}</div>
            <div style="flex:1;min-width:0">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px">
                    <span class="proj-code">${p.code}</span>
                    <span class="proj-name">${p.title}</span>
                </div>
                <div style="display:flex;gap:12px;font-size:11px;color:#6c757d">
                    <span>📊 ${p.partner}</span>
                    <span>📅 ${p.timeline}</span>
                    <span>💰 ${p.budget}</span>
                </div>
            </div>
            <div class="proj-status">${statusBadge(p.status)}</div>
        </div>
    `).join('');

    showView('dept');
}

/**
 * Show project detail
 */
function showProjectDetail(dept, idx) {
    const p = projectsData[dept][idx];
    currentProject = p;

    document.getElementById('proj-title').textContent = p.title;
    document.getElementById('proj-sub').textContent = `${p.code} • ${p.partner} • ${p.timeline}`;

    // Populate activities
    populateActivities(p);

    // Populate finance data
    const budgetNum = p.budgetNum;
    const spent = p.spent;
    const remaining = budgetNum - spent;
    const utilisation = Math.round((spent / budgetNum) * 100);

    document.getElementById('fin-total').textContent = formatCurrency(budgetNum);
    document.getElementById('fin-spent').textContent = formatCurrency(spent);
    document.getElementById('fin-remain').textContent = formatCurrency(remaining);
    document.getElementById('fin-pct').textContent = utilisation + '%';
    document.getElementById('db-budget').textContent = formatCurrency(budgetNum);

    showView('project');
}

/**
 * Populate activities for a project
 */
function populateActivities(project) {
    const tbody = document.getElementById('activities-tbody');
    const activities = [
        { status: 'Done', activity: 'Project initiation and stakeholder engagement', timeline: '2024', budget: '500,000', spent: '490,000' },
        { status: 'In Progress', activity: 'Implementation phase - Phase 1', timeline: '2025', budget: '2,000,000', spent: '1,200,000' },
        { status: 'Planned', activity: 'Monitoring and evaluation', timeline: '2025-2026', budget: '800,000', spent: '—' }
    ];

    tbody.innerHTML = activities.map(a => `
        <tr>
            <td><span class="sc ${a.status === 'Done' ? 'sc-done' : a.status === 'In Progress' ? 'sc-ongoing' : 'sc-delayed'}">${a.status}</span></td>
            <td>${a.activity}</td>
            <td>${a.timeline}</td>
            <td style="text-align:right">VT ${a.budget}</td>
            <td style="text-align:right">${a.spent}</td>
        </tr>
    `).join('');
}

/**
 * Switch between tabs in project detail
 */
function showTab(tabName) {
    // Hide all panes
    document.getElementById('pane-activities').style.display = 'none';
    document.getElementById('pane-finance').style.display = 'none';
    document.getElementById('pane-dash').style.display = 'none';

    // Deactivate all tabs
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));

    // Show selected pane and activate tab
    const paneId = 'pane-' + tabName;
    const paneEl = document.getElementById(paneId);
    if (paneEl) {
        paneEl.style.display = 'block';
    }

    document.getElementById('tab-' + tabName).classList.add('active');
}

/**
 * Create a status badge
 */
function statusBadge(status) {
    const badges = {
        completed: '<span class="sc sc-done">✓ Completed</span>',
        ongoing: '<span class="sc sc-ongoing">● Ongoing</span>',
        delayed: '<span class="sc sc-delayed">⚠ Delayed</span>'
    };
    return badges[status] || '<span class="sc sc-ongoing">Unknown</span>';
}

/**
 * Format currency
 */
function formatCurrency(num) {
    return 'VT ' + num.toLocaleString('en-US');
}

/**
 * Update breadcrumb navigation
 */
function updateBreadcrumb(items) {
    const breadcrumb = document.getElementById('breadcrumb');
    breadcrumb.innerHTML = items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return `<span class="bc-item ${isLast ? 'active' : ''}" onclick="${item.fn.toString().replace('function ', '')} ; return false;">${item.label}</span>
        ${!isLast ? '<span style="color:rgba(255,255,255,0.3)"> / </span>' : ''}`;
    }).join('');
}

/**
 * Initialize on page load
 */
document.addEventListener('DOMContentLoaded', function () {
    // Set default view
    goHome();

    // Add search functionality
    const searchInput = document.getElementById('proj-search');
    if (searchInput) {
        searchInput.addEventListener('keyup', function (e) {
            const query = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('.proj-row');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(query) ? 'flex' : 'none';
            });
        });
    }
});

// Export functions to global scope
window.showView = showView;
window.goHome = goHome;
window.showCategory = showCategory;
window.showDept = showDept;
window.showProjectDetail = showProjectDetail;
window.showTab = showTab;
window.statusBadge = statusBadge;

// ═══ SUB-ROUTER INTEGRATION ══════════════════════════════════════════════════

/**
 * navigateToView - Wrapper for SubRouter integration
 */
window.navigateToView = function (viewName) {
    if (typeof window.SubRouter !== 'undefined') {
        window.SubRouter.navigate(viewName);
    } else {
        // Map view names to appropriate functions
        if (viewName === 'dashboard' || viewName === 'home') {
            goHome();
        } else if (['gip', 'ext', 'soe', 'ika'].includes(viewName)) {
            showCategory(viewName);
        } else {
            showView(viewName);
        }
    }
};

/**
 * Initialize SubRouter with all PM routes
 */
if (typeof window.SubRouter !== 'undefined') {
    window.addEventListener('DOMContentLoaded', function () {
        const routes = {
            'dashboard': () => goHome(),
            'active': () => goHome(),
            'milestones': () => goHome(),
            'reports': () => showView('reports'),
            'gip': () => showCategory('gip'),
            'ext': () => showCategory('ext'),
            'soe': () => showCategory('soe'),
            'ika': () => showCategory('ika')
        };

        Object.keys(routes).forEach(route => {
            try {
                window.SubRouter.register(route, routes[route]);
            } catch (e) {
                console.warn(`Failed to register PM route: ${route}`, e);
            }
        });

        // Handle initial hash
        const initialHash = window.location.hash.slice(1);
        if (initialHash && routes[initialHash]) {
            routes[initialHash]();
        }
    });
}
