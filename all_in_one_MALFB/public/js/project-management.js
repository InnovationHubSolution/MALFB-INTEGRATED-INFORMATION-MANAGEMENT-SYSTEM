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

function setActiveSb(id) {
    document.querySelectorAll('.sb-item').forEach(i => i.classList.remove('active'));
    if (id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('active');
    }
}

/**
 * Navigate to a specific view (main pane only; sidebar is set by callers).
 */
function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const el = document.getElementById('view-' + viewId);
    if (el) el.classList.add('active');
}

function goHomeUI() {
    showView('home');
    setActiveSb('sb-home');
    updateBreadcrumb([{ label: '🏠 Home', fn: goHome }]);
}

/**
 * Go to home dashboard (syncs hash when PM router is available).
 */
function goHome() {
    goHomeUI();
    if (window.pmRouter) {
        window.pmRouter.navigate('home');
    }
}

const PM_CAT_LABELS = {
    gip: 'MALFB GIP Projects',
    ext: 'External Ministry GIP Projects',
    soe: 'MALFB State-Owned Enterprise Projects',
    ika: 'In-Kind Partnership Agreement'
};

/**
 * Category screens (GIP department hub, or dedicated registers for ext / soe / ika).
 */
function showCategoryInternal(cat) {
    const catNames = PM_CAT_LABELS;

    const sb = document.getElementById('sb-' + cat);
    if (sb) setActiveSb(sb.id);

    if (cat === 'gip') {
        showView('category');
        document.getElementById('cat-title').textContent = 'MALFB GIP Projects';
        document.getElementById('cat-sub').textContent =
            'Government Investment Portfolio Projects — Select a department to view projects.';
        updateBreadcrumb([
            { label: '🏠 Home', fn: goHome },
            { label: catNames[cat], fn: () => navigatePm('gip-projects') }
        ]);
        return;
    }

    if (cat === 'ext') {
        showView('external-ministry');
        updateBreadcrumb([
            { label: '🏠 Home', fn: goHome },
            { label: catNames[cat], fn: () => navigatePm('external-ministry') }
        ]);
        return;
    }

    if (cat === 'soe') {
        showView('soe-register');
        updateBreadcrumb([
            { label: '🏠 Home', fn: goHome },
            { label: catNames[cat], fn: () => navigatePm('soe-projects') }
        ]);
        return;
    }

    if (cat === 'ika') {
        showView('inkind');
        updateBreadcrumb([
            { label: '🏠 Home', fn: goHome },
            { label: catNames[cat], fn: () => navigatePm('in-kind-partnerships') }
        ]);
        return;
    }

    showView('category');
    document.getElementById('cat-title').textContent = catNames[cat] || 'Projects';
    document.getElementById('cat-sub').textContent = 'Select a department to view projects';
    updateBreadcrumb([
        { label: '🏠 Home', fn: goHome },
        { label: catNames[cat] || 'Projects', fn: () => {} }
    ]);
}

/**
 * Public entry: updates hash when router exists so URLs are bookmarkable.
 */
function showCategory(cat) {
    const pathByCat = {
        gip: 'gip-projects',
        ext: 'external-ministry',
        soe: 'soe-projects',
        ika: 'in-kind-partnerships'
    };
    const path = pathByCat[cat];
    if (window.pmRouter && path) {
        window.pmRouter.navigate(path);
    } else {
        showCategoryInternal(cat);
    }
}

function showPortfolioReports() {
    showView('reports');
    setActiveSb('sb-reports');
    updateBreadcrumb([
        { label: '🏠 Home', fn: goHome },
        { label: 'Portfolio Reports & Exports', fn: () => navigatePm('portfolio-reports') }
    ]);
}

function showAdmin(which) {
    showView('admin');
    setActiveSb(which === 'users' ? 'sb-admin-users' : 'sb-admin-add');
    updateBreadcrumb([
        { label: '🏠 Home', fn: goHome },
        { label: 'Administration', fn: () => navigatePm('admin') }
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
    if (!window.pmRouter) {
        goHomeUI();
    }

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
window.goHomeUI = goHomeUI;
window.showCategory = showCategory;
window.showCategoryInternal = showCategoryInternal;
window.showDept = showDept;
window.showProjectDetail = showProjectDetail;
window.showTab = showTab;
window.showPortfolioReports = showPortfolioReports;
window.showAdmin = showAdmin;
window.statusBadge = statusBadge;

function pmNavFallback(path) {
    const p = (path || '').split('?')[0];
    if (p === 'home' || p === 'dashboard' || p === 'active' || p === 'milestones' || !p) {
        goHomeUI();
    } else if (p === 'gip-projects' || p === 'gip') {
        showCategoryInternal('gip');
    } else if (p === 'external-ministry' || p === 'ext' || p === 'external') {
        showCategoryInternal('ext');
    } else if (p === 'soe-projects' || p === 'soe') {
        showCategoryInternal('soe');
    } else if (p === 'in-kind-partnerships' || p === 'in-kind' || p === 'ika') {
        showCategoryInternal('ika');
    } else if (p === 'portfolio-reports' || p === 'reports') {
        showPortfolioReports();
    } else if (p === 'admin-users' || p === 'users') {
        showAdmin('users');
    } else if (p === 'admin') {
        showAdmin('add');
    } else {
        goHomeUI();
    }
}

function navigatePm(path) {
    if (window.pmRouter) {
        window.pmRouter.navigate(path);
    } else {
        pmNavFallback(path);
    }
}

window.navigatePm = navigatePm;

// ═══ SUB-ROUTER INTEGRATION ══════════════════════════════════════════════════

/**
 * navigateToView - Wrapper for SubRouter integration (legacy / external callers)
 */
window.navigateToView = function (viewName) {
    const legacy = {
        dashboard: 'home',
        home: 'home',
        active: 'active',
        milestones: 'milestones',
        reports: 'portfolio-reports',
        gip: 'gip-projects',
        ext: 'external-ministry',
        soe: 'soe-projects',
        ika: 'in-kind-partnerships'
    };
    const path = legacy[viewName] || viewName;
    navigatePm(path);
};

if (typeof SubRouter !== 'undefined') {
    window.pmRouter = new SubRouter({ defaultRoute: 'home' });

    const reg = (path, handler, title) => {
        window.pmRouter.register(path, handler, { requiresAuth: false, title: title || path });
    };

    reg('home', () => goHomeUI(), 'PMU Database');
    reg('dashboard', () => goHomeUI(), 'PMU Database');
    reg('active', () => goHomeUI(), 'Active Projects');
    reg('milestones', () => goHomeUI(), 'Milestones');

    reg('gip-projects', () => showCategoryInternal('gip'), 'GIP Projects');
    reg('gip', () => showCategoryInternal('gip'), 'GIP Projects');

    reg('external-ministry', () => showCategoryInternal('ext'), 'External Ministry GIP');
    reg('ext', () => showCategoryInternal('ext'), 'External Ministry GIP');
    reg('external', () => showCategoryInternal('ext'), 'External Ministry GIP');

    reg('soe-projects', () => showCategoryInternal('soe'), 'SOE Projects');
    reg('soe', () => showCategoryInternal('soe'), 'SOE Projects');

    reg('in-kind-partnerships', () => showCategoryInternal('ika'), 'In-Kind Partnerships');
    reg('in-kind', () => showCategoryInternal('ika'), 'In-Kind Partnerships');
    reg('ika', () => showCategoryInternal('ika'), 'In-Kind Partnerships');

    reg('portfolio-reports', () => showPortfolioReports(), 'Portfolio Reports');
    reg('reports', () => showPortfolioReports(), 'Portfolio Reports');

    reg('admin', () => showAdmin('add'), 'Administration');
    reg('admin-users', () => showAdmin('users'), 'Users & Access');
    reg('users', () => showAdmin('users'), 'Users & Access');
}
