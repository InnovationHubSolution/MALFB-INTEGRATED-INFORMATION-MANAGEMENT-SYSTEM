// Procurement data - Initialize from MALFB_DATA or use defaults
function getProcurementData() {
  const saved = window.MALFB_DATA ? window.MALFB_DATA.get('malfb_procurement_data') : null;
  if (saved && saved.procurements) {
    return saved;
  }

  // Default data - will be saved to MALFB_DATA on first load
  return {
    procurements: {
      'RFQ-G-2026-018': { title: 'Office Supplies & Stationery — Q2 2026', type: 'RFQ Goods', cat: 'lv', value: 'VT 2,450,000', dept: 'Corporate', status: 'Awarded' },
      'RFQ-G-2026-019': { title: 'Agricultural Hand Tools — DARD Field Teams', type: 'RFQ Goods', cat: 'lv', value: 'VT 4,800,000', dept: 'DARD', status: 'Evaluating' },
      'RFQ-W-2026-011': { title: 'Livestock Shed Repair — Luganville Station', type: 'RFQ Works', cat: 'lv', value: 'VT 7,200,000', dept: 'Livestock', status: 'Advertised' },
      'RFQ-P-2026-009': { title: 'Vehicle Maintenance Services — Port Vila Fleet', type: 'RFQ Physical', cat: 'lv', value: 'VT 12,800,000', dept: 'Corporate', status: 'Contracted' },
      'RFQ-C-2026-012': { title: 'M&E Consultancy — Kava Sub-program', type: 'RFQ Consulting', cat: 'lv', value: 'VT 8,200,000', dept: 'DARD', status: 'Advertised' },
      'RFQ-G-2026-020': { title: 'Laboratory Equipment — Biosecurity Testing', type: 'RFQ Goods', cat: 'lv', value: 'VT 22,500,000', dept: 'BIOV', status: 'Draft' },
      'RFT-W-2026-004': { title: 'Extension of DARD Luganville Office Building', type: 'RFT Works', cat: 'hv', value: 'VT 48,600,000', dept: 'DARD', status: 'Evaluating' },
      'RFP-C-2026-003': { title: 'ICT Systems Design — MALFB Integrated IMS', type: 'RFP', cat: 'hv', value: 'VT 65,000,000', dept: 'Corporate', status: 'Evaluating' },
      'RFT-G-2026-002': { title: 'Ministry Vehicle Fleet — 8 Pickup Trucks', type: 'RFT Goods', cat: 'hv', value: 'VT 92,000,000', dept: 'Corporate', status: 'Advertised' },
      'RFT-P-2026-001': { title: 'Nationwide CRB Surveillance Services', type: 'RFT Physical', cat: 'hv', value: 'VT 38,500,000', dept: 'BIOV', status: 'Draft' },
      'REOI-C-2026-001': { title: 'Livestock Development Strategy Consulting', type: 'REOI', cat: 'hv', value: 'VT 42,000,000', dept: 'Livestock', status: 'Advertised' },
      'RPQ-W-2026-001': { title: 'Prequalification — Building Contractors', type: 'RPQ', cat: 'hv', value: 'VT 0', dept: 'Corporate', status: 'Contracted' },
    },
    suppliers: [
      { name: 'Vanuatu Pacific Supplies Ltd', location: 'Port Vila', tax: '100245', cats: ['Goods', 'Physical'], contracts: 12 },
      { name: 'South Island Hardware', location: 'Luganville', tax: '100312', cats: ['Goods', 'Works'], contracts: 8 },
      { name: 'Pacific Agri Supplies', location: 'Port Vila', tax: '100189', cats: ['Goods'], contracts: 5 },
      { name: 'Vanuatu Construction Co.', location: 'Port Vila', tax: '100451', cats: ['Works'], contracts: 6 },
      { name: 'Pacific Security Services', location: 'Port Vila', tax: '100298', cats: ['Physical'], contracts: 4 },
      { name: 'SPREP Regional Consultants', location: 'Samoa', tax: 'INT-001', cats: ['Consulting'], contracts: 3 },
    ],
    contracts: [
      { ref: 'CONT-2026-018', procRef: 'RFQ-G-2026-018', supplier: 'Vanuatu Pacific Supplies', type: 'Goods', value: 'VT 2,200,000', start: '1 Apr', end: '30 Apr', status: 'Active' },
      { ref: 'CONT-2026-009', procRef: 'RFQ-P-2026-009', supplier: 'Pacific Security Services', type: 'Physical', value: 'VT 12,800,000', start: '1 Jan', end: '31 Dec', status: 'Active' },
      { ref: 'CONT-2026-003', procRef: 'RFP-C-2026-001', supplier: 'SPREP Regional Consultants', type: 'Consulting', value: 'VT 42,000,000', start: '15 Feb', end: '14 Aug', status: 'Active' },
    ],
    lastUpdated: new Date().toISOString()
  };
}

// Save procurement data to MALFB_DATA
function saveProcurementData(data) {
  if (window.MALFB_DATA) {
    data.lastUpdated = new Date().toISOString();
    window.MALFB_DATA.set('malfb_procurement_data', data, {
      module: 'Procurement',
      user: sessionStorage.getItem('userName') || 'System'
    });
  }
}

// Global data reference (loaded on init)
let PROCUREMENTS = {};
let SUPPLIERS = [];
let CONTRACTS = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function () {
  // Load data from MALFB_DATA or initialize with defaults
  const data = getProcurementData();
  PROCUREMENTS = data.procurements;
  SUPPLIERS = data.suppliers;
  CONTRACTS = data.contracts;

  // Save to MALFB_DATA if not already saved
  if (window.MALFB_DATA && !window.MALFB_DATA.get('malfb_procurement_data')) {
    saveProcurementData(data);
  }

  // Listen for data changes from other modules
  if (window.MALFB_DATA) {
    window.MALFB_DATA.subscribe('malfb_procurement_data', function (newData) {
      if (newData) {
        PROCUREMENTS = newData.procurements || {};
        SUPPLIERS = newData.suppliers || [];
        CONTRACTS = newData.contracts || [];
        // Refresh UI
        populateRegister();
        populateSuppliers();
        populateContracts();
      }
    });
  }

  populateContracts();
  goHome();
});

// View management
function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('act'));
  const view = document.getElementById('view-' + id);
  if (view) view.classList.add('act');

  document.querySelectorAll('.sb-i').forEach(i => i.classList.remove('act'));
  const sidebarItem = document.getElementById('si-' + id);
  if (sidebarItem) sidebarItem.classList.add('act');
}

// Breadcrumb management
function setBc(items) {
  const bc = document.getElementById('bc');
  bc.innerHTML = items.map((item, i) => {
    const isLast = i === items.length - 1;
    return (i ? '<span class="bc-sep">/</span>' : '') +
      `<span class="bc-i ${isLast ? 'act' : ''}" onclick="(${item.func})()">${item.label}</span>`;
  }).join('');
}

// Go home
function goHome() {
  showView('home');
  setBc([{ label: 'Home', func: 'goHome' }]);
}

// Low Value Type Navigation
function showLVType(type) {
  showView('proctype');
  const type_label = type.replace('rfq-', 'RFQ ').toUpperCase();
  setBc([{ label: 'Home', func: 'goHome' }, { label: 'Low Value', func: 'showView("lv")' }, { label: type_label, func: `showLVType('${type}')` }]);
  renderTypeContent(type, 'lv');
}

// High Value Type Navigation
function showHVType(type) {
  showView('proctype');
  const type_label = type.replace('rft-', 'RFT ').replace('rfp', 'RFP').replace('reoi', 'REOI').replace('rpq', 'RPQ').toUpperCase();
  setBc([{ label: 'Home', func: 'goHome' }, { label: 'High Value', func: 'showView("hv")' }, { label: type_label, func: `showHVType('${type}')` }]);
  renderTypeContent(type, 'hv');
}

// Render type content
function renderTypeContent(type, cat) {
  const isLV = cat === 'lv';
  const typeLabel = type.replace(/^rfq-|^rft-/, '').toUpperCase();

  let badge = isLV ?
    '<span style="background:#d4edda;color:#155724;font-size:11px;font-weight:700;padding:3px 10px;border-radius:5px">💚 LOW VALUE</span>' :
    '<span style="background:#f8d7da;color:#721c24;font-size:11px;font-weight:700;padding:3px 10px;border-radius:5px">❤️ HIGH VALUE</span>';

  document.getElementById('pt-header-badge').innerHTML = badge;
  document.getElementById('pt-title').textContent = typeLabel + (isLV ? ' — RFQ' : ' TENDER');
  document.getElementById('pt-sub').textContent = isLV ? 'VT 1 to VT 30,000,000' : 'Above VT 30,000,000';

  // Find procurements of this type
  const relevant = Object.entries(PROCUREMENTS).filter(([k, v]) =>
    v.type.toLowerCase().includes(type.replace('-', ' '))
  );

  const procList = relevant.map(([k, v]) => `
    <div class="proc-row">
      <div style="font-size:10px;font-family:monospace;color:var(--g4)">${k}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:12px;font-weight:600;color:var(--navy)">${v.title.substring(0, 50)}...</div>
        <div style="font-size:10.5px;color:var(--g4)">${v.dept} · ${v.value}</div>
      </div>
      <span class="sc s-${v.status.toLowerCase()}">${v.status}</span>
    </div>
  `).join('');

  document.getElementById('pt-content').innerHTML = `
    <div class="card">
      <div class="cb" style="padding:0">
        ${procList || '<div style="padding:20px;text-align:center;color:var(--g4)">No procurements of this type</div>'}
      </div>
    </div>
  `;
}

// Populate procurement register
function populateRegister() {
  const table = document.getElementById('registerTable');
  table.innerHTML = Object.entries(PROCUREMENTS).map(([ref, p]) => `
    <tr>
      <td class="mono" style="font-size:10px;font-weight:600">${ref}</td>
      <td><span class="badge b-${p.type.toLowerCase().includes('goods') ? 'goods' : p.type.toLowerCase().includes('works') ? 'works' : 'cons'}">${p.type.substring(0, 3)}</span></td>
      <td style="font-size:11px">${p.title.substring(0, 40)}...</td>
      <td>${p.dept}</td>
      <td>${p.value}</td>
      <td><span class="sc s-${p.status.toLowerCase()}">${p.status}</span></td>
    </tr>
  `).join('');
}

// Filter register
function filterRegister() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const cat = document.getElementById('catFilter').value;
  const type = document.getElementById('typeFilter').value;
  const status = document.getElementById('statusFilter').value;

  const table = document.getElementById('registerTable');
  table.innerHTML = Object.entries(PROCUREMENTS).filter(([ref, p]) => {
    const matchSearch = ref.toLowerCase().includes(search) || p.title.toLowerCase().includes(search) || p.dept.toLowerCase().includes(search);
    const matchCat = !cat || p.cat === cat;
    const matchType = !type || p.type.toLowerCase().includes(type.toLowerCase());
    const matchStatus = !status || p.status === status;
    return matchSearch && matchCat && matchType && matchStatus;
  }).map(([ref, p]) => `
    <tr>
      <td class="mono" style="font-size:10px;font-weight:600">${ref}</td>
      <td><span class="badge b-${p.type.toLowerCase().includes('goods') ? 'goods' : p.type.toLowerCase().includes('works') ? 'works' : 'cons'}">${p.type.substring(0, 3)}</span></td>
      <td style="font-size:11px">${p.title.substring(0, 40)}...</td>
      <td>${p.dept}</td>
      <td>${p.value}</td>
      <td><span class="sc s-${p.status.toLowerCase()}">${p.status}</span></td>
    </tr>
  `).join('');
}

// Populate suppliers
function populateSuppliers() {
  const table = document.getElementById('suppliersTable');
  table.innerHTML = SUPPLIERS.map(s => `
    <tr>
      <td><strong>${s.name}</strong></td>
      <td>${s.location}</td>
      <td>${s.tax}</td>
      <td>${s.cats.map(c => `<span class="badge b-${c.toLowerCase()}">${c}</span>`).join('')}</td>
      <td>${s.contracts}</td>
      <td><span class="sc s-award">Active</span></td>
    </tr>
  `).join('');
}

// Filter suppliers
function filterSuppliers() {
  const search = document.getElementById('supplierSearch').value.toLowerCase();
  const cat = document.getElementById('supplierCatFilter').value;

  const table = document.getElementById('suppliersTable');
  table.innerHTML = SUPPLIERS.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search) || s.location.toLowerCase().includes(search);
    const matchCat = !cat || s.cats.includes(cat);
    return matchSearch && matchCat;
  }).map(s => `
    <tr>
      <td><strong>${s.name}</strong></td>
      <td>${s.location}</td>
      <td>${s.tax}</td>
      <td>${s.cats.map(c => `<span class="badge b-${c.toLowerCase()}">${c}</span>`).join('')}</td>
      <td>${s.contracts}</td>
      <td><span class="sc s-award">Active</span></td>
    </tr>
  `).join('');
}

// Populate contracts
function populateContracts() {
  const table = document.getElementById('contractsTable');
  table.innerHTML = CONTRACTS.map(c => `
    <tr>
      <td class="mono" style="font-size:10px">${c.ref}</td>
      <td class="mono" style="font-size:10px">${c.procRef}</td>
      <td>${c.supplier}</td>
      <td><span class="badge b-${c.type.toLowerCase()}">${c.type}</span></td>
      <td>${c.value}</td>
      <td>${c.start}</td>
      <td>${c.end}</td>
      <td><span class="sc s-${c.status.toLowerCase()}">${c.status}</span></td>
    </tr>
  `).join('');
}

// Logout
function logout() {
  window.location.href = '/login.html';
}

// ═══ SUB-ROUTER INTEGRATION ══════════════════════════════════════════════════

/**
 * navigateToView - Wrapper for SubRouter integration
 */
function navigateToView(viewName) {
  if (typeof window.SubRouter !== 'undefined') {
    window.SubRouter.navigate(viewName);
  } else {
    // Map view names to appropriate functions
    if (viewName === 'dashboard' || viewName === 'home') {
      goHome();
    } else {
      showView(viewName);
    }
  }
}

/**
 * Initialize SubRouter with all Procurement routes
 */
if (typeof window.SubRouter !== 'undefined') {
  window.addEventListener('DOMContentLoaded', function () {
    const routes = {
      'dashboard': () => goHome(),
      'requests': () => showView('requests'),
      'orders': () => showView('purchase-orders'),
      'vendors': () => showView('vendors'),
      'lv': () => showLVType('all'),
      'hv': () => showHVType('all')
    };

    Object.keys(routes).forEach(route => {
      try {
        window.SubRouter.register(route, routes[route]);
      } catch (e) {
        console.warn(`Failed to register Procurement route: ${route}`, e);
      }
    });

    // Handle initial hash
    const initialHash = window.location.hash.slice(1);
    if (initialHash && routes[initialHash]) {
      routes[initialHash]();
    }
  });
}

// Export to global scope
window.navigateToView = navigateToView;
window.showView = showView;
window.goHome = goHome;
