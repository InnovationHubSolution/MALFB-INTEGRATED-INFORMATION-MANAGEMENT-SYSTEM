/**
 * MALFB Business Plan 2026 - Enhanced Department View with Editable Fields
 * This script enhances the setDept function to use real data and provide inline editing
 */

// Override the original setDept function with real data integration
window.setDept = async function (dept) {
    // Load business plan data
    const bpData = window.businessPlanData || await loadBusinessPlanData();

    if (!bpData || !bpData.departments[dept]) {
        console.error('Department data not found:', dept);
        return;
    }

    // Update active tab
    const deptTabs = document.querySelectorAll('.dept-tab');
    deptTabs.forEach(tab => tab.classList.remove('active'));
    if (event && event.target) {
        event.target.classList.add('active');
    }

    const deptData = bpData.departments[dept];
    const deptIcons = {
        corporate: '🏢',
        dard: '🌾',
        livestock: '🐄',
        forests: '🌲',
        biosecurity: '🛡️'
    };

    // Build alert header
    const icon = deptIcons[dept] || '📊';
    let alertClass = 'info';
    let html = `<div class="alert ${alertClass}">
        <span>${icon}</span>
        <span><strong>${deptData.name}</strong> — Budget: VT ${deptData.budget.toLocaleString()} | 
        Director: ${deptData.director} | ${deptData.subPrograms.length} Sub-Programs</span>
    </div>`;

    // Build card header with export button
    html += '<div class="card">';
    html += `<div class="card-header">
        <span class="card-title">${deptData.name} — Sub-Program KPI Tracker (FY 2026)</span>
        <div style="display:flex;gap:10px;">
            <button onclick="exportToCSV('${dept}')" class="btn-export" title="Export to CSV">
                📊 Export Data
            </button>
            <button onclick="toggleEditMode()" class="btn-edit" id="editModeBtn" title="Enable editing">
                ✏️ Edit Mode
            </button>
            <span class="badge b-blue">FY 2026</span>
        </div>
    </div>`;

    // Build table
    html += '<div class="card-body" style="padding:0"><table class="tbl" id="deptTable"><thead><tr>';
    html += '<th>Code</th><th>Sub-Program</th><th>Program</th><th>Budget (VT)</th>';
    html += '<th>KPI Indicator</th><th>Annual Target</th>';
    html += '<th>Q1 Target</th><th class="editable-col">Q1 Actual</th>';
    html += '<th>Q2 Target</th><th class="editable-col">Q2 Actual</th>';
    html += '<th>Q3 Target</th><th class="editable-col">Q3 Actual</th>';
    html += '<th>Q4 Target</th><th class="editable-col">Q4 Actual</th>';
    html += '<th>Progress</th><th>Status</th>';
    html += '</tr></thead><tbody>';

    // Add sub-program rows
    deptData.subPrograms.forEach((sp, spIndex) => {
        if (!sp.kpis || sp.kpis.length === 0) {
            // Sub-program without KPIs (e.g., Admin)
            html += '<tr class="row-admin">';
            html += `<td>${sp.code}</td>`;
            html += `<td>${sp.name}</td>`;
            html += `<td><span class="badge b-${getProgramColor(sp.program)}">${sp.program}</span></td>`;
            html += `<td class="num">${sp.budget.toLocaleString()}</td>`;
            html += '<td colspan="12" style="text-align:center;color:#999;">Administrative Program</td>';
            html += '</tr>';
        } else {
            // Sub-program with KPIs
            sp.kpis.forEach((kpi, kpiIndex) => {
                const progress = calculateKPIProgress(kpi);
                const statusInfo = getKPIStatus(progress);

                html += '<tr>';
                html += `<td>${sp.code}</td>`;
                html += `<td>${sp.name}</td>`;
                html += `<td><span class="badge b-${getProgramColor(sp.program)}">${sp.program}</span></td>`;
                html += `<td class="num">${sp.budget.toLocaleString()}</td>`;
                html += `<td>${kpi.indicator}</td>`;
                html += `<td>${kpi.annualTarget}</td>`;

                // Q1
                html += `<td>${kpi.q1Target}</td>`;
                html += `<td class="editable" data-dept="${dept}" data-sp="${sp.code}" data-kpi="${kpiIndex}" data-quarter="1">
                    <span class="view-mode">${kpi.q1Actual || '—'}</span>
                    <input type="text" class="edit-mode" value="${kpi.q1Actual || ''}" style="display:none;" />
                </td>`;

                // Q2
                html += `<td>${kpi.q2Target}</td>`;
                html += `<td class="editable" data-dept="${dept}" data-sp="${sp.code}" data-kpi="${kpiIndex}" data-quarter="2">
                    <span class="view-mode">${kpi.q2Actual || '—'}</span>
                    <input type="text" class="edit-mode" value="${kpi.q2Actual || ''}" style="display:none;" />
                </td>`;

                // Q3
                html += `<td>${kpi.q3Target}</td>`;
                html += `<td class="editable" data-dept="${dept}" data-sp="${sp.code}" data-kpi="${kpiIndex}" data-quarter="3">
                    <span class="view-mode">${kpi.q3Actual || '—'}</span>
                    <input type="text" class="edit-mode" value="${kpi.q3Actual || ''}" style="display:none;" />
                </td>`;

                // Q4
                html += `<td>${kpi.q4Target}</td>`;
                html += `<td class="editable" data-dept="${dept}" data-sp="${sp.code}" data-kpi="${kpiIndex}" data-quarter="4">
                    <span class="view-mode">${kpi.q4Actual || '—'}</span>
                    <input type="text" class="edit-mode" value="${kpi.q4Actual || ''}" style="display:none;" />
                </td>`;

                html += `<td class="num"><div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div><span>${progress}%</span></div></td>`;
                html += `<td><span class="status-badge status-${statusInfo.class}">${statusInfo.status}</span></td>`;
                html += '</tr>';
            });
        }
    });

    html += '</tbody></table></div></div>';

    // Update content
    const contentDiv = document.getElementById('dept-content');
    if (contentDiv) {
        contentDiv.innerHTML = html;
        setupEditableFields();
    }
};

// Get program badge color
function getProgramColor(program) {
    const colors = {
        'MAA': 'blue',
        'MAB': 'yellow',
        'MAC': 'teal',
        'MAD': 'red',
        'MAE': 'purple',
        'MAH': 'purple'
    };
    return colors[program] || 'gray';
}

// Setup editable field handlers
function setupEditableFields() {
    const editableCells = document.querySelectorAll('td.editable');

    editableCells.forEach(cell => {
        const input = cell.querySelector('.edit-mode');
        if (!input) return;

        // Double-click to edit
        cell.addEventListener('dblclick', () => {
            if (window.editModeEnabled) {
                cell.querySelector('.view-mode').style.display = 'none';
                input.style.display = 'block';
                input.focus();
                input.select();
            }
        });

        // Save on blur or Enter
        input.addEventListener('blur', () => saveFieldValue(cell, input));
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                input.blur();
            } else if (e.key === 'Escape') {
                input.value = cell.querySelector('.view-mode').textContent.replace('—', '');
                input.style.display = 'none';
                cell.querySelector('.view-mode').style.display = 'block';
            }
        });
    });
}

// Save field value
function saveFieldValue(cell, input) {
    const dept = cell.dataset.dept;
    const spCode = cell.dataset.sp;
    const kpiIndex = parseInt(cell.dataset.kpi);
    const quarter = cell.dataset.quarter;
    const value = input.value.trim();

    // Update display
    cell.querySelector('.view-mode').textContent = value || '—';
    input.style.display = 'none';
    cell.querySelector('.view-mode').style.display = 'block';

    // Save to data
    updateKPIActual(dept, spCode, kpiIndex, quarter, value);

    // Refresh the view to update progress
    setTimeout(() => {
        if (window.currentDept) {
            setDept(window.currentDept);
        }
    }, 100);
}

// Toggle edit mode
window.editModeEnabled = false;
window.toggleEditMode = function () {
    window.editModeEnabled = !window.editModeEnabled;
    const btn = document.getElementById('editModeBtn');

    if (window.editModeEnabled) {
        btn.textContent = '💾 Save Mode';
        btn.style.background = '#27ae60';
        document.querySelectorAll('.editable-col').forEach(col => {
            col.style.background = 'rgba(46, 125, 50, 0.1)';
        });
        showNotification('Edit mode enabled. Double-click cells to edit.', 'success');
    } else {
        btn.textContent = '✏️ Edit Mode';
        btn.style.background = '#3498db';
        document.querySelectorAll('.editable-col').forEach(col => {
            col.style.background = '';
        });
        showNotification('Edit mode disabled. Changes saved.', 'success');
    }
};

// Store current department
document.addEventListener('DOMContentLoaded', () => {
    const originalSetDept = window.setDept;
    window.setDept = function (dept) {
        window.currentDept = dept;
        return originalSetDept(dept);
    };
});
