/**
 * MALFB Business Plan 2026 - Data Management
 * Handles loading, saving, and updating of business plan data
 */

// Load business plan data from localStorage or default JSON
async function loadBusinessPlanData() {
    // Check if we have local data first
    const localData = localStorage.getItem('malfb_bp_2026_data');
    if (localData) {
        try {
            return JSON.parse(localData);
        } catch (e) {
            console.error('Error parsing local data:', e);
        }
    }

    // Load from JSON file
    try {
        const response = await fetch('/data/business-plan-2026.json');
        const data = await response.json();
        // Save to localStorage for future edits
        saveBusinessPlanData(data);
        return data;
    } catch (e) {
        console.error('Error loading business plan data:', e);
        return null;
    }
}

// Save business plan data to localStorage
function saveBusinessPlanData(data) {
    try {
        localStorage.setItem('malfb_bp_2026_data', JSON.stringify(data));
        localStorage.setItem('malfb_bp_2026_last_updated', new Date().toISOString());
        return true;
    } catch (e) {
        console.error('Error saving business plan data:', e);
        return false;
    }
}

// Update a specific KPI actual value
function updateKPIActual(deptKey, subProgramCode, kpiIndex, quarter, value) {
    loadBusinessPlanData().then(data => {
        if (!data || !data.departments[deptKey]) {
            console.error('Department not found:', deptKey);
            return;
        }

        const dept = data.departments[deptKey];
        const subProgram = dept.subPrograms.find(sp => sp.code === subProgramCode);

        if (!subProgram) {
            console.error('Sub-program not found:', subProgramCode);
            return;
        }

        if (!subProgram.kpis[kpiIndex]) {
            console.error('KPI not found at index:', kpiIndex);
            return;
        }

        // Update the actual value
        subProgram.kpis[kpiIndex][`q${quarter}Actual`] = value;

        // Save back to storage
        if (saveBusinessPlanData(data)) {
            console.log('KPI updated successfully');
            showNotification('Data saved successfully', 'success');
        } else {
            showNotification('Error saving data', 'error');
        }
    });
}

// Calculate progress percentage for a KPI
function calculateKPIProgress(kpi) {
    let totalTarget = 0;
    let totalActual = 0;

    for (let quarter = 1; quarter <= 4; quarter++) {
        const target = parseFloat(kpi[`q${quarter}Target`]) || 0;
        const actual = parseFloat(kpi[`q${quarter}Actual`]) || 0;

        totalTarget += target;
        totalActual += actual;
    }

    if (totalTarget === 0) return 0;
    return Math.round((totalActual / totalTarget) * 100);
}

// Get status based on progress
function getKPIStatus(progress) {
    if (progress >= 90) return { status: 'On Track', class: 'success' };
    if (progress >= 70) return { status: 'At Risk', class: 'warning' };
    if (progress > 0) return { status: 'Behind', class: 'danger' };
    return { status: 'Not Started', class: 'info' };
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
        color: white;
        border-radius: 4px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Export data to CSV
function exportToCSV(deptKey) {
    loadBusinessPlanData().then(data => {
        if (!data || !data.departments[deptKey]) return;

        const dept = data.departments[deptKey];
        let csv = 'Sub-Program Code,Sub-Program Name,Program,Budget,KPI,Annual Target,Q1 Target,Q1 Actual,Q2 Target,Q2 Actual,Q3 Target,Q3 Actual,Q4 Target,Q4 Actual,Progress %,Status\n';

        dept.subPrograms.forEach(sp => {
            sp.kpis.forEach(kpi => {
                const progress = calculateKPIProgress(kpi);
                const status = getKPIStatus(progress);
                csv += `${sp.code},"${sp.name}",${sp.program},${sp.budget},"${kpi.indicator}","${kpi.annualTarget}",${kpi.q1Target},"${kpi.q1Actual || ''}",${kpi.q2Target},"${kpi.q2Actual || ''}",${kpi.q3Target},"${kpi.q3Actual || ''}",${kpi.q4Target},"${kpi.q4Actual || ''}",${progress},${status.status}\n`;
            });
        });

        // Download CSV
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${dept.name}_BP_2026_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    });
}

// Reset data to default
function resetToDefault() {
    if (confirm('Are you sure you want to reset all data to default values? This will erase all entered data.')) {
        localStorage.removeItem('malfb_bp_2026_data');
        localStorage.removeItem('malfb_bp_2026_last_updated');
        location.reload();
    }
}
