/**
 * MALFB - System Admin Panel Logic
 *
 * Requires (loaded before this file in admin.html):
 *   routes.js      → getAllModules(), MODULE_KEYS
 *   credentials.js → getUsers(), saveUsers(), resetUsersToDefault(),
 *                    isSystemAdmin(), MODULE_KEYS
 *   auth-guard.js  → window.MALFB_AUTH
 */

'use strict';

// ─── Guard: System Admin only ─────────────────────────────────────────────────
(function guardAdmin() {
    const role = sessionStorage.getItem('userRole');
    if (role !== 'System Administrator') {
        alert('Access denied. System Administrators only.');
        window.location.href = 'dashboard.html';
        throw new Error('MALFB: Admin access denied');
    }
})();

// ─── State ────────────────────────────────────────────────────────────────────
let _editingUserId = null;   // null = adding new user, string = editing existing
let _deleteTargetId = null;  // user id pending delete confirmation
let _permTargetId = null;    // user id for quick-perm modal

// Bootstrap modal instances (initialised in DOMContentLoaded)
let _userModal = null;
let _permModal = null;
let _deleteModal = null;

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
    // Bootstrap modals
    _userModal = new bootstrap.Modal(document.getElementById('userModal'));
    _permModal = new bootstrap.Modal(document.getElementById('permModal'));
    _deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));

    // Header chip
    const name = sessionStorage.getItem('userName') || 'Admin';
    const initials = name.split(' ').map(function (w) { return w[0]; }).join('').toUpperCase().slice(0, 2);
    document.getElementById('userAvatar').textContent = initials;
    document.getElementById('userNameDisplay').textContent = name;

    // Settings tab info
    const settingsName = document.getElementById('settingsAdminName');
    if (settingsName) settingsName.textContent = name;

    // Populate department filter dropdown
    populateDeptFilter();

    // Render everything
    renderStats();
    renderUsersTable();
    buildPermissionsGrid('permissionsGrid');
    renderModulesOverview();
});

// ─── Stats ────────────────────────────────────────────────────────────────────
function renderStats() {
    const users = getUsers();
    const depts = new Set(users.map(function (u) { return u.department; }));
    const admins = users.filter(function (u) {
        return u.role === 'System Administrator' || u.role === 'Minister' || u.role === 'Director General';
    });

    document.getElementById('statTotalUsers').textContent = users.length;
    document.getElementById('statDepts').textContent = depts.size;
    document.getElementById('statModules').textContent = getAllModules().length;
    document.getElementById('statAdmins').textContent = admins.length;
}

// ─── Department filter dropdown ───────────────────────────────────────────────
function populateDeptFilter() {
    const users = getUsers();
    const depts = Array.from(new Set(users.map(function (u) { return u.department; }))).sort();
    const sel = document.getElementById('deptFilter');
    // clear all except first "All Departments" option
    while (sel.options.length > 1) sel.remove(1);
    depts.forEach(function (d) {
        const opt = document.createElement('option');
        opt.value = d;
        opt.textContent = d;
        sel.appendChild(opt);
    });
}

// ─── Users Table ─────────────────────────────────────────────────────────────
function renderUsersTable(filter, deptFilter) {
    const users = getUsers();
    const tbody = document.getElementById('usersTableBody');
    const search = (filter || document.getElementById('userSearch').value || '').toLowerCase().trim();
    const dept = (deptFilter !== undefined ? deptFilter : document.getElementById('deptFilter').value) || '';

    const filtered = users.filter(function (u) {
        const matchSearch = !search ||
            u.name.toLowerCase().includes(search) ||
            u.email.toLowerCase().includes(search) ||
            u.role.toLowerCase().includes(search);
        const matchDept = !dept || u.department === dept;
        return matchSearch && matchDept;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr class="no-results"><td colspan="5">No users found matching your search.</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(function (u) {
        return buildUserRow(u);
    }).join('');
}

function buildUserRow(u) {
    const initials = u.name.split(' ').map(function (w) { return w[0]; }).join('').toUpperCase().slice(0, 2);

    // Avatar colour variant
    let avClass = 'table-avatar';
    if (u.role === 'System Administrator') avClass += ' admin-av';
    else if (u.role === 'Minister' || u.role === 'Director General') avClass += ' dg-av';

    // Role badge colour class
    const roleClass = {
        'System Administrator': 'role-system-administrator',
        'Minister': 'role-minister',
        'Director General': 'role-director-general',
        'Department Director': 'role-department-director',
        'Project Manager': 'role-project-manager',
        'Procurement Officer': 'role-procurement-officer',
        'Warehouse Officer': 'role-warehouse-officer',
        'M&E Officer': 'role-me-officer',
        'Institution Officer': 'role-institution-officer',
        'General User': 'role-general-user'
    }[u.role] || 'role-general-user';

    // Permissions pills
    let permHtml;
    if (Array.isArray(u.permissions) && u.permissions.includes('*')) {
        permHtml = '<span class="perm-pill all-access"><i class="bi bi-stars me-1"></i>All Access</span>';
    } else {
        const perms = (u.permissions || []);
        if (perms.length === 0) {
            permHtml = '<span style="color:#aaa;font-size:0.75rem;">None</span>';
        } else {
            permHtml = perms.map(function (p) {
                return '<span class="perm-pill">' + escapeHtml(p) + '</span>';
            }).join('');
        }
    }

    // Disable delete/edit for own System Admin account so it cannot be removed
    const currentId = sessionStorage.getItem('userId');
    const isSelf = (u.id === currentId);
    const delDisabled = isSelf ? 'disabled title="Cannot delete your own account"' : '';

    return [
        '<tr>',
        '  <td>',
        '    <div class="user-name-cell">',
        '      <div class="' + avClass + '">' + escapeHtml(initials) + '</div>',
        '      <div>',
        '        <div class="name-main">' + escapeHtml(u.name) + (isSelf ? ' <span style="font-size:0.65rem;color:#7a8fa6;">(you)</span>' : '') + '</div>',
        '        <div class="name-email">' + escapeHtml(u.email) + '</div>',
        '      </div>',
        '    </div>',
        '  </td>',
        '  <td><span class="badge-role ' + roleClass + '">' + escapeHtml(u.role) + '</span></td>',
        '  <td><span class="dept-tag">' + escapeHtml(u.department) + '</span></td>',
        '  <td><div class="perm-pills">' + permHtml + '</div></td>',
        '  <td style="text-align:center;white-space:nowrap;">',
        '    <button class="btn-icon btn-icon-perm me-1" title="Edit Permissions" onclick="openPermModal(\'' + u.id + '\')">',
        '      <i class="bi bi-key-fill"></i>',
        '    </button>',
        '    <button class="btn-icon btn-icon-edit me-1" title="Edit User" onclick="openEditUser(\'' + u.id + '\')">',
        '      <i class="bi bi-pencil-fill"></i>',
        '    </button>',
        '    <button class="btn-icon btn-icon-del" title="Delete User" onclick="openDeleteModal(\'' + u.id + '\')" ' + delDisabled + '>',
        '      <i class="bi bi-trash3-fill"></i>',
        '    </button>',
        '  </td>',
        '</tr>'
    ].join('\n');
}

// ─── Filter handler (called by oninput / onchange) ────────────────────────────
function filterUsers() {
    renderUsersTable();
}

// ─── Tab switching ────────────────────────────────────────────────────────────
function switchTab(tab) {
    const tabs = {
        users: { btn: 'tabUsers', content: 'tabContentUsers' },
        modules: { btn: 'tabModules', content: 'tabContentModules' },
        logs: { btn: 'tabLogs', content: 'tabContentLogs' },
        sessions: { btn: 'tabSessions', content: 'tabContentSessions' },
        health: { btn: 'tabHealth', content: 'tabContentHealth' },
        backup: { btn: 'tabBackup', content: 'tabContentBackup' },
        settings: { btn: 'tabSettings', content: 'tabContentSettings' }
    };

    Object.keys(tabs).forEach(function (key) {
        const t = tabs[key];
        document.getElementById(t.btn).classList.toggle('active', key === tab);
        document.getElementById(t.content).classList.toggle('d-none', key !== tab);
    });

    if (tab === 'modules') renderModulesOverview();
    if (tab === 'logs') initActivityLogsTab();
    if (tab === 'sessions') initActiveSessionsTab();
    if (tab === 'health') initSystemHealthTab();
    if (tab === 'backup') initBackupTab();
}

// ─── Modules Overview Tab ─────────────────────────────────────────────────────
function renderModulesOverview() {
    const grid = document.getElementById('modulesOverviewGrid');
    const modules = getAllModules();
    const users = getUsers();

    const ICONS = {
        'Project Management': 'bi-bar-chart-fill',
        'Procurement': 'bi-cart-fill',
        'NFI Management System': 'bi-clipboard2-data-fill',
        'Annual Business Plan Tracker': 'bi-graph-up-arrow',
        'MALFB Executive Todo': 'bi-check2-square',
        'FSI': 'bi-briefcase-fill'
    };

    grid.innerHTML = modules.map(function (mod) {
        const authorised = users.filter(function (u) {
            return Array.isArray(u.permissions) &&
                (u.permissions.includes('*') || u.permissions.includes(mod.name));
        });

        const chips = authorised.length === 0
            ? '<span style="color:#aaa;font-size:0.75rem;">No users assigned</span>'
            : authorised.map(function (u) {
                return '<span class="module-user-chip">' + escapeHtml(u.name) + '</span>';
            }).join('');

        const iconClass = ICONS[mod.name] || 'bi-grid-fill';

        return [
            '<div class="module-overview-card">',
            '  <h6><i class="bi ' + iconClass + ' me-2" style="color:#1a3a52;"></i>' + escapeHtml(mod.display) + '</h6>',
            '  <div style="font-size:0.72rem;color:#7a8fa6;margin-bottom:4px;">' + escapeHtml(mod.department) + ' · ' + authorised.length + ' user(s) with access</div>',
            '  <div class="module-user-list">' + chips + '</div>',
            '</div>'
        ].join('\n');
    }).join('\n');
}

// ─── Add User modal ───────────────────────────────────────────────────────────
function openAddUser() {
    _editingUserId = null;

    // Reset form
    document.getElementById('userForm').reset();
    document.getElementById('userForm').classList.remove('was-validated');
    document.getElementById('editUserId').value = '';
    document.getElementById('checkAllAccess').checked = false;
    document.getElementById('userModalLabel').innerHTML =
        '<i class="bi bi-person-plus-fill me-2"></i>Add New User';
    document.getElementById('passwordLabel').innerHTML =
        'Password <span class="text-danger">*</span>';
    document.getElementById('passwordHint').textContent = '';
    document.getElementById('fieldPassword').required = true;

    buildPermissionsGrid('permissionsGrid');
    uncheckAllPermissions('permissionsGrid');
    syncAllAccessUI('permissionsGrid', 'checkAllAccess');

    _userModal.show();
}

// ─── Edit User modal ──────────────────────────────────────────────────────────
function openEditUser(userId) {
    const users = getUsers();
    const user = users.find(function (u) { return u.id === userId; });
    if (!user) { showToast('User not found.', 'error'); return; }

    _editingUserId = userId;

    document.getElementById('userForm').reset();
    document.getElementById('userForm').classList.remove('was-validated');
    document.getElementById('editUserId').value = userId;
    document.getElementById('fieldName').value = user.name;
    document.getElementById('fieldEmail').value = user.email;
    document.getElementById('fieldRole').value = user.role;
    document.getElementById('fieldDepartment').value = user.department;
    document.getElementById('fieldPassword').value = '';
    document.getElementById('fieldPassword').required = false;

    document.getElementById('userModalLabel').innerHTML =
        '<i class="bi bi-person-gear me-2"></i>Edit User';
    document.getElementById('passwordLabel').innerHTML =
        'New Password <small class="text-muted fw-normal">(leave blank to keep current)</small>';
    document.getElementById('passwordHint').textContent = 'Leave empty to keep the existing password.';

    buildPermissionsGrid('permissionsGrid');

    const hasAll = Array.isArray(user.permissions) && user.permissions.includes('*');
    document.getElementById('checkAllAccess').checked = hasAll;
    if (hasAll) {
        checkAllPermissions('permissionsGrid');
        setPermGridDisabled('permissionsGrid', true);
    } else {
        setPermissionCheckboxes('permissionsGrid', user.permissions || []);
        setPermGridDisabled('permissionsGrid', false);
    }

    _userModal.show();
}

// ─── Save User (Add or Edit) ──────────────────────────────────────────────────
function saveUser() {
    const form = document.getElementById('userForm');
    form.classList.add('was-validated');

    const name = document.getElementById('fieldName').value.trim();
    const email = document.getElementById('fieldEmail').value.trim().toLowerCase();
    const password = document.getElementById('fieldPassword').value;
    const role = document.getElementById('fieldRole').value;
    const dept = document.getElementById('fieldDepartment').value;

    if (!name || !email || !role || !dept) {
        showToast('Please fill in all required fields.', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showToast('Please enter a valid email address.', 'error');
        return;
    }

    if (!_editingUserId && !password) {
        showToast('Password is required for new users.', 'error');
        return;
    }

    // Gather permissions
    const allAccess = document.getElementById('checkAllAccess').checked;
    let permissions;
    if (allAccess) {
        permissions = ['*'];
    } else {
        permissions = getCheckedPermissions('permissionsGrid');
    }

    const users = getUsers();
    const emailConflict = users.find(function (u) {
        return u.email.toLowerCase() === email && u.id !== _editingUserId;
    });
    if (emailConflict) {
        showToast('A user with that email already exists.', 'error');
        return;
    }

    if (_editingUserId) {
        // ── Update existing ─────────────────────────────────────────────────
        const idx = users.findIndex(function (u) { return u.id === _editingUserId; });
        if (idx === -1) { showToast('User not found.', 'error'); return; }

        users[idx].name = name;
        users[idx].email = email;
        users[idx].role = role;
        users[idx].department = dept;
        users[idx].permissions = permissions;
        if (password) users[idx].password = password;

        saveUsers(users);
        showToast('User updated successfully.', 'success');
    } else {
        // ── Add new ─────────────────────────────────────────────────────────
        const newUser = {
            id: 'u_' + Date.now(),
            email: email,
            password: password,
            name: name,
            role: role,
            department: dept,
            permissions: permissions
        };
        users.push(newUser);
        saveUsers(users);
        showToast('User "' + name + '" added successfully.', 'success');
    }

    _userModal.hide();
    form.classList.remove('was-validated');
    _editingUserId = null;

    // Refresh UI
    populateDeptFilter();
    renderStats();
    renderUsersTable();
}

// ─── Delete User ──────────────────────────────────────────────────────────────
function openDeleteModal(userId) {
    const users = getUsers();
    const user = users.find(function (u) { return u.id === userId; });
    if (!user) { showToast('User not found.', 'error'); return; }

    // Prevent deleting own account
    if (userId === sessionStorage.getItem('userId')) {
        showToast('You cannot delete your own account.', 'error');
        return;
    }

    _deleteTargetId = userId;
    document.getElementById('deleteConfirmName').textContent =
        'Delete "' + user.name + '"? This action cannot be undone.';
    document.getElementById('deleteUserId').value = userId;
    _deleteModal.show();
}

function confirmDelete() {
    if (!_deleteTargetId) return;

    const users = getUsers();
    const idx = users.findIndex(function (u) { return u.id === _deleteTargetId; });
    if (idx === -1) { showToast('User not found.', 'error'); return; }

    const deletedName = users[idx].name;
    users.splice(idx, 1);
    saveUsers(users);

    _deleteModal.hide();
    _deleteTargetId = null;

    showToast('"' + deletedName + '" has been deleted.', 'success');
    populateDeptFilter();
    renderStats();
    renderUsersTable();
}

// ─── Quick Permissions Modal ──────────────────────────────────────────────────
function openPermModal(userId) {
    const users = getUsers();
    const user = users.find(function (u) { return u.id === userId; });
    if (!user) { showToast('User not found.', 'error'); return; }

    _permTargetId = userId;
    document.getElementById('permUserId').value = userId;
    document.getElementById('permModalSubtitle').textContent =
        user.name + ' · ' + user.role + ' · ' + user.department;

    buildPermissionsGrid('permModalGrid');

    const hasAll = Array.isArray(user.permissions) && user.permissions.includes('*');
    document.getElementById('permCheckAllAccess').checked = hasAll;

    if (hasAll) {
        checkAllPermissions('permModalGrid');
        setPermGridDisabled('permModalGrid', true);
    } else {
        setPermissionCheckboxes('permModalGrid', user.permissions || []);
        setPermGridDisabled('permModalGrid', false);
    }

    _permModal.show();
}

function savePermissions() {
    if (!_permTargetId) return;

    const users = getUsers();
    const idx = users.findIndex(function (u) { return u.id === _permTargetId; });
    if (idx === -1) { showToast('User not found.', 'error'); return; }

    const allAccess = document.getElementById('permCheckAllAccess').checked;
    users[idx].permissions = allAccess ? ['*'] : getCheckedPermissions('permModalGrid');

    saveUsers(users);
    _permModal.hide();
    _permTargetId = null;

    showToast('Permissions updated for ' + users[idx].name + '.', 'success');
    renderUsersTable();
    renderModulesOverview();
}

// ─── All-Access toggles ───────────────────────────────────────────────────────

/** Called when clicking the toggle wrapper div in the Add/Edit user modal */
function toggleAllAccess() {
    const cb = document.getElementById('checkAllAccess');
    cb.checked = !cb.checked;
    onAllAccessChange();
}

function onAllAccessChange() {
    const checked = document.getElementById('checkAllAccess').checked;
    if (checked) {
        checkAllPermissions('permissionsGrid');
        setPermGridDisabled('permissionsGrid', true);
    } else {
        uncheckAllPermissions('permissionsGrid');
        setPermGridDisabled('permissionsGrid', false);
    }
}

/** Called when clicking the toggle wrapper div in the quick-perm modal */
function togglePermAllAccess() {
    const cb = document.getElementById('permCheckAllAccess');
    cb.checked = !cb.checked;
    onPermAllAccessChange();
}

function onPermAllAccessChange() {
    const checked = document.getElementById('permCheckAllAccess').checked;
    if (checked) {
        checkAllPermissions('permModalGrid');
        setPermGridDisabled('permModalGrid', true);
    } else {
        uncheckAllPermissions('permModalGrid');
        setPermGridDisabled('permModalGrid', false);
    }
}

// ─── Permissions Grid Builder ─────────────────────────────────────────────────

/**
 * Inject permission checkboxes into a grid container.
 * @param {string} gridId - DOM id of the .perm-grid container
 */
function buildPermissionsGrid(gridId) {
    const grid = document.getElementById(gridId);
    grid.innerHTML = MODULE_KEYS.map(function (key) {
        const cbId = gridId + '_' + key.replace(/\s+/g, '_');
        return [
            '<div class="perm-check-item" onclick="togglePermCheckbox(\'' + cbId + '\')">',
            '  <input type="checkbox" id="' + cbId + '" value="' + escapeHtml(key) + '"',
            '         onchange="event.stopPropagation()" onclick="event.stopPropagation()">',
            '  <label for="' + cbId + '">' + escapeHtml(key) + '</label>',
            '</div>'
        ].join('\n');
    }).join('\n');
}

function togglePermCheckbox(cbId) {
    const cb = document.getElementById(cbId);
    if (!cb || cb.disabled) return;
    cb.checked = !cb.checked;
}

function checkAllPermissions(gridId) {
    document.querySelectorAll('#' + gridId + ' input[type="checkbox"]').forEach(function (cb) {
        cb.checked = true;
    });
}

function uncheckAllPermissions(gridId) {
    document.querySelectorAll('#' + gridId + ' input[type="checkbox"]').forEach(function (cb) {
        cb.checked = false;
    });
}

function setPermGridDisabled(gridId, disabled) {
    document.querySelectorAll('#' + gridId + ' input[type="checkbox"]').forEach(function (cb) {
        cb.disabled = disabled;
    });
    document.querySelectorAll('#' + gridId + ' .perm-check-item').forEach(function (el) {
        el.style.opacity = disabled ? '0.55' : '1';
        el.style.pointerEvents = disabled ? 'none' : '';
    });
}

function setPermissionCheckboxes(gridId, permissions) {
    document.querySelectorAll('#' + gridId + ' input[type="checkbox"]').forEach(function (cb) {
        cb.checked = permissions.includes(cb.value);
    });
}

function getCheckedPermissions(gridId) {
    const checked = [];
    document.querySelectorAll('#' + gridId + ' input[type="checkbox"]:checked').forEach(function (cb) {
        checked.push(cb.value);
    });
    return checked;
}

// ─── Danger Zone: Reset all users ────────────────────────────────────────────
function confirmResetUsers() {
    if (!confirm('Are you sure?\n\nThis will delete ALL admin customisations and restore the default user list. This cannot be undone.')) {
        return;
    }
    resetUsersToDefault();
    showToast('All users restored to system defaults.', 'success');
    populateDeptFilter();
    renderStats();
    renderUsersTable();
    renderModulesOverview();
}

// ═══ BACKUP & DATA MANAGEMENT ════════════════════════════════════════════════

/**
 * Initialize the backup tab - update last backup time and check for reminders
 */
function initBackupTab() {
    updateBackupTimestamps();
    checkBackupReminder();
    updateReminderNextDate();
}

/**
 * Update the displayed backup timestamps
 */
function updateBackupTimestamps() {
    // Last backup time
    const lastBackup = localStorage.getItem('malfb_last_backup_time');
    const lastBackupEl = document.getElementById('lastBackupTime');
    if (lastBackup) {
        const date = new Date(lastBackup);
        lastBackupEl.textContent = formatRelativeTime(date);
    } else {
        lastBackupEl.textContent = 'Never';
    }

    // Last data sync time (from data-sync.js)
    const lastSync = window.MALFB_DATA ? window.MALFB_DATA.getLastSync() : null;
    const lastSyncEl = document.getElementById('lastDataSync');
    if (lastSync) {
        const date = new Date(lastSync);
        lastSyncEl.textContent = formatRelativeTime(date);
    } else {
        lastSyncEl.textContent = '—';
    }
}

/**
 * Format a date as relative time (e.g., "2 hours ago")
 */
function formatRelativeTime(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return diffMins + ' minute' + (diffMins > 1 ? 's' : '') + ' ago';
    if (diffHours < 24) return diffHours + ' hour' + (diffHours > 1 ? 's' : '') + ' ago';
    if (diffDays < 30) return diffDays + ' day' + (diffDays > 1 ? 's' : '') + ' ago';

    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString();
}

/**
 * Perform a full system backup and download as JSON file
 */
function performBackup() {
    try {
        if (!window.MALFB_DATA || typeof window.MALFB_DATA.exportAll !== 'function') {
            showToast('Backup system not available. Please ensure data-sync.js is loaded.', 'error');
            return;
        }

        // Export all data
        const backupData = window.MALFB_DATA.exportAll();

        // Add backup metadata
        const backup = {
            metadata: {
                backupDate: new Date().toISOString(),
                backupBy: sessionStorage.getItem('userName') || 'System Administrator',
                systemVersion: '2.0.0',
                totalModules: Object.keys(backupData).length
            },
            data: backupData
        };

        // Convert to JSON
        const jsonString = JSON.stringify(backup, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });

        // Create download link
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        link.href = url;
        link.download = 'MALFB_Backup_' + timestamp + '.json';

        // Trigger download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        // Update last backup time
        localStorage.setItem('malfb_last_backup_time', new Date().toISOString());
        updateBackupTimestamps();
        checkBackupReminder();

        showToast('Backup created successfully! File downloaded.', 'success');
    } catch (error) {
        console.error('Backup failed:', error);
        showToast('Backup failed: ' + error.message, 'error');
    }
}

/**
 * Handle backup file selection for import
 */
function handleBackupFileSelect() {
    const fileInput = document.getElementById('backupFileInput');
    const fileName = document.getElementById('selectedFileName');

    if (!fileInput.files || fileInput.files.length === 0) {
        fileName.textContent = '';
        return;
    }

    const file = fileInput.files[0];
    fileName.textContent = 'Selected: ' + file.name;

    // Confirm before importing
    if (!confirm('⚠️ WARNING: Importing this backup will OVERWRITE all current data.\n\nThis action cannot be undone. Are you sure you want to proceed?')) {
        fileInput.value = '';
        fileName.textContent = '';
        return;
    }

    // Read and import the file
    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const backup = JSON.parse(e.target.result);

            // Validate backup structure
            if (!backup.data || !backup.metadata) {
                throw new Error('Invalid backup file format');
            }

            // Import data
            if (!window.MALFB_DATA || typeof window.MALFB_DATA.importAll !== 'function') {
                throw new Error('Import system not available');
            }

            const success = window.MALFB_DATA.importAll(backup.data);
            if (!success) {
                throw new Error('Import failed - admin privileges required');
            }

            showToast('Backup restored successfully! Page will reload...', 'success');

            // Reload page after 2 seconds
            setTimeout(function () {
                window.location.reload();
            }, 2000);

        } catch (error) {
            console.error('Import failed:', error);
            showToast('Import failed: ' + error.message, 'error');
        } finally {
            fileInput.value = '';
            fileName.textContent = '';
        }
    };

    reader.onerror = function () {
        showToast('Failed to read backup file', 'error');
        fileInput.value = '';
        fileName.textContent = '';
    };

    reader.readAsText(file);
}

/**
 * Update backup reminder frequency setting
 */
function updateBackupReminder() {
    const freq = parseInt(document.getElementById('backupReminderFreq').value);
    localStorage.setItem('malfb_backup_reminder_freq', freq);

    if (freq > 0) {
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + freq);
        localStorage.setItem('malfb_backup_reminder_next', nextDate.toISOString());
        showToast('Backup reminder updated - will remind in ' + freq + ' day(s)', 'success');
    } else {
        localStorage.removeItem('malfb_backup_reminder_next');
        showToast('Backup reminders disabled', 'success');
    }

    updateReminderNextDate();
    checkBackupReminder();
}

/**
 * Update the next reminder date display
 */
function updateReminderNextDate() {
    const nextReminder = localStorage.getItem('malfb_backup_reminder_next');
    const nextReminderEl = document.getElementById('nextBackupReminder');

    if (nextReminder) {
        const date = new Date(nextReminder);
        nextReminderEl.value = date.toLocaleDateString() + ' at ' + date.toLocaleTimeString();
    } else {
        nextReminderEl.value = 'Disabled';
    }
}

/**
 * Check if a backup reminder should be shown
 */
function checkBackupReminder() {
    const reminderEl = document.getElementById('backupReminder');
    const reminderTextEl = document.getElementById('backupReminderText');

    const freq = parseInt(localStorage.getItem('malfb_backup_reminder_freq') || '7');
    const lastBackup = localStorage.getItem('malfb_last_backup_time');

    if (freq === 0) {
        reminderEl.style.display = 'none';
        return;
    }

    let showReminder = false;
    let reminderText = 'It\'s been a while since your last backup. Create a backup to protect your data.';

    if (!lastBackup) {
        showReminder = true;
        reminderText = 'No backup has been created yet. It\'s recommended to create your first backup now.';
    } else {
        const lastBackupDate = new Date(lastBackup);
        const now = new Date();
        const daysSinceBackup = Math.floor((now - lastBackupDate) / 86400000);

        if (daysSinceBackup >= freq) {
            showReminder = true;
            reminderText = 'It\'s been ' + daysSinceBackup + ' day(s) since your last backup. Time to create a new one!';
        }
    }

    if (showReminder) {
        reminderEl.style.display = 'flex';
        reminderTextEl.textContent = reminderText;
    } else {
        reminderEl.style.display = 'none';
    }
}

/**
 * Initialize backup reminder settings on page load
 */
(function initBackupReminder() {
    // Set default reminder frequency if not set
    if (!localStorage.getItem('malfb_backup_reminder_freq')) {
        localStorage.setItem('malfb_backup_reminder_freq', '7'); // Default: weekly
    }

    // Load saved frequency into dropdown (when DOM is ready)
    document.addEventListener('DOMContentLoaded', function () {
        const freq = localStorage.getItem('malfb_backup_reminder_freq') || '7';
        const freqSelect = document.getElementById('backupReminderFreq');
        if (freqSelect) {
            freqSelect.value = freq;
        }
    });
})();

// ═══ END BACKUP & DATA MANAGEMENT ════════════════════════════════════════════

// ═══ ACTIVITY LOGS MANAGEMENT ════════════════════════════════════════════════

/**
 * Initialize the activity logs tab
 */
function initActivityLogsTab() {
    renderActivityLogs();
}

/**
 * Render activity logs table
 */
function renderActivityLogs(filterAction) {
    const logs = getActivityLogs();
    const tbody = document.getElementById('activityLogsTableBody');
    const countEl = document.getElementById('logCount');

    const filter = filterAction || document.getElementById('logActionFilter')?.value || '';

    const filtered = filter ? logs.filter(function (log) {
        return log.action === filter;
    }) : logs;

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr class="no-results"><td colspan="5">No activity logs found.</td></tr>';
        countEl.textContent = 'No logs to display';
        return;
    }

    // Show most recent first
    const sorted = filtered.slice().reverse();
    const display = sorted.slice(0, 100); // Show last 100 logs

    tbody.innerHTML = display.map(function (log) {
        return buildLogRow(log);
    }).join('');

    countEl.textContent = 'Showing ' + display.length + ' of ' + filtered.length + ' logs';
}

function buildLogRow(log) {
    const date = new Date(log.timestamp);
    const timeStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();

    const actionClass = {
        'login': 'log-action-login',
        'logout': 'log-action-logout',
        'user_create': 'log-action-create',
        'user_update': 'log-action-update',
        'user_delete': 'log-action-delete',
        'backup': 'log-action-backup',
        'restore': 'log-action-backup',
        'data_update': 'log-action-update'
    }[log.action] || 'log-action-login';

    const actionLabel = {
        'login': 'Login',
        'logout': 'Logout',
        'user_create': 'User Created',
        'user_update': 'User Updated',
        'user_delete': 'User Deleted',
        'backup': 'Backup',
        'restore': 'Restore',
        'data_update': 'Data Updated'
    }[log.action] || log.action;

    return [
        '<tr>',
        '  <td style="font-size:0.8rem;color:#5a7a9a;">' + escapeHtml(timeStr) + '</td>',
        '  <td><span class="log-action-badge ' + actionClass + '">' + escapeHtml(actionLabel) + '</span></td>',
        '  <td style="font-weight:500;">' + escapeHtml(log.user || 'System') + '</td>',
        '  <td style="font-size:0.82rem;color:#2c3e50;">' + escapeHtml(log.details || '—') + '</td>',
        '  <td style="font-size:0.8rem;color:#7a8fa6;">' + escapeHtml(log.module || '—') + '</td>',
        '</tr>'
    ].join('\n');
}

/**
 * Get activity logs from localStorage
 */
function getActivityLogs() {
    try {
        const logs = localStorage.getItem('malfb_audit_logs');
        if (!logs) return [];
        const parsed = JSON.parse(logs);
        // Map action names to display format
        return parsed.map(function (log) {
            return {
                timestamp: log.timestamp,
                action: log.action,
                user: log.user,
                details: typeof log.details === 'string' ? log.details : (log.details.description || JSON.stringify(log.details)),
                module: log.details.module || log.department || '—'
            };
        });
    } catch (e) {
        console.error('Error reading activity logs:', e);
        return [];
    }
}

/**
 * Filter logs by action type
 */
function filterLogs() {
    const filter = document.getElementById('logActionFilter').value;
    renderActivityLogs(filter);
}

/**
 * Export logs to CSV
 */
function exportLogs() {
    const logs = getActivityLogs();
    if (logs.length === 0) {
        showToast('No logs to export', 'error');
        return;
    }

    const csv = ['Timestamp,Action,User,Details,Module'];
    logs.forEach(function (log) {
        const row = [
            log.timestamp,
            log.action,
            log.user || 'System',
            (log.details || '').replace(/,/g, ';'),
            log.module || ''
        ].join(',');
        csv.push(row);
    });

    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'MALFB_Activity_Logs_' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Activity logs exported successfully', 'success');
}

/**
 * Clear old logs (older than 90 days)
 */
function clearOldLogs() {
    if (!confirm('This will delete activity logs older than 90 days. Continue?')) {
        return;
    }

    const logs = getActivityLogs();
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 90);

    const filtered = logs.filter(function (log) {
        return new Date(log.timestamp) >= cutoff;
    });

    const deleted = logs.length - filtered.length;
    // Get original audit logs and filter them
    const auditLogs = localStorage.getItem('malfb_audit_logs');
    if (auditLogs) {
        const parsed = JSON.parse(auditLogs);
        const filteredAudit = parsed.filter(function (log) {
            return new Date(log.timestamp) >= cutoff;
        });
        localStorage.setItem('malfb_audit_logs', JSON.stringify(filteredAudit));
    }

    showToast('Deleted ' + deleted + ' old log entries', 'success');
    renderActivityLogs();
}

// ═══ END ACTIVITY LOGS ═══════════════════════════════════════════════════════

// ═══ ACTIVE SESSIONS MANAGEMENT ══════════════════════════════════════════════

/**
 * Initialize the active sessions tab
 */
function initActiveSessionsTab() {
    renderActiveSessions();
    renderSessionHistory();
}

/**
 * Render active sessions table
 */
function renderActiveSessions() {
    const sessions = getActiveSessions();
    const tbody = document.getElementById('activeSessionsTableBody');
    const countEl = document.getElementById('sessionCount');

    if (sessions.length === 0) {
        tbody.innerHTML = '<tr class="no-results"><td colspan="7">No active sessions</td></tr>';
        countEl.textContent = 'No active sessions';
        return;
    }

    tbody.innerHTML = sessions.map(function (session) {
        return buildSessionRow(session);
    }).join('');

    countEl.textContent = sessions.length + ' active session(s)';
}

function buildSessionRow(session) {
    const loginDate = new Date(session.loginTime);
    const lastActivity = session.lastActivity ? new Date(session.lastActivity) : loginDate;
    const now = new Date();
    const duration = Math.floor((now - loginDate) / 60000); // minutes

    const durationStr = duration < 60
        ? duration + ' min'
        : Math.floor(duration / 60) + 'h ' + (duration % 60) + 'm';

    const initials = (session.name || '').split(' ').map(function (w) { return w[0]; }).join('').toUpperCase().slice(0, 2);

    return [
        '<tr>',
        '  <td>',
        '    <div class="user-name-cell">',
        '      <div class="table-avatar">' + initials + '</div>',
        '      <div>',
        '        <div class="name-main">' + escapeHtml(session.name) + '</div>',
        '        <div class="name-email">' + escapeHtml(session.email) + '</div>',
        '      </div>',
        '    </div>',
        '  </td>',
        '  <td><span class="badge-role">' + escapeHtml(session.role) + '</span></td>',
        '  <td><span class="dept-tag">' + escapeHtml(session.department) + '</span></td>',
        '  <td style="font-size:0.8rem;">' + loginDate.toLocaleTimeString() + '</td>',
        '  <td style="font-size:0.8rem;">' + lastActivity.toLocaleTimeString() + '</td>',
        '  <td style="font-size:0.8rem;font-weight:600;">' + durationStr + '</td>',
        '  <td style="text-align:center;">',
        '    <button class="btn-icon btn-icon-del" onclick="forceLogout(\'' + escapeHtml(session.sessionId) + '\')" title="Force Logout">',
        '      <i class="bi bi-power"></i>',
        '    </button>',
        '  </td>',
        '</tr>'
    ].join('\n');
}

/**
 * Get active sessions from localStorage
 */
function getActiveSessions() {
    try {
        const sessions = localStorage.getItem('malfb_active_sessions');
        const parsed = sessions ? JSON.parse(sessions) : [];

        // Filter out expired sessions (>8 hours)
        const now = new Date();
        return parsed.filter(function (s) {
            const loginTime = new Date(s.loginTime);
            const hours = (now - loginTime) / 3600000;
            return hours < 8;
        });
    } catch (e) {
        console.error('Error reading active sessions:', e);
        return [];
    }
}

/**
 * Force logout a specific session
 */
function forceLogout(sessionId) {
    if (!confirm('Force logout this user session?')) {
        return;
    }

    const sessions = getActiveSessions();
    const filtered = sessions.filter(function (s) { return s.sessionId !== sessionId; });

    localStorage.setItem('malfb_active_sessions', JSON.stringify(filtered));
    showToast('Session terminated', 'success');
    renderActiveSessions();
}

/**
 * Refresh active sessions
 */
function refreshSessions() {
    renderActiveSessions();
    showToast('Sessions refreshed', 'success');
}

/**
 * Render session history chart
 */
function renderSessionHistory() {
    const chartDiv = document.getElementById('sessionHistoryChart');
    const logs = getActivityLogs();

    // Count logins per day for last 7 days
    const days = {};
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const key = date.toISOString().slice(0, 10);
        days[key] = 0;
    }

    logs.forEach(function (log) {
        if (log.action === 'login') {
            const key = log.timestamp.slice(0, 10);
            if (days[key] !== undefined) {
                days[key]++;
            }
        }
    });

    const html = ['<div style="display:flex;align-items:flex-end;gap:12px;justify-content:space-around;height:180px;">'];
    Object.entries(days).forEach(function ([date, count]) {
        const height = Math.max(20, (count / 10) * 160); // Scale to max 160px
        const shortDate = new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        html.push(
            '<div style="text-align:center;flex:1;">',
            '  <div style="height:' + height + 'px;background:#1a3a52;border-radius:6px 6px 0 0;position:relative;display:flex;align-items:center;justify-content:center;">',
            '    <span style="color:#ffc107;font-weight:700;font-size:0.9rem;">' + count + '</span>',
            '  </div>',
            '  <div style="font-size:0.7rem;color:#7a8fa6;margin-top:8px;">' + shortDate + '</div>',
            '</div>'
        );
    });
    html.push('</div>');

    chartDiv.innerHTML = html.join('');
}

// ═══ END ACTIVE SESSIONS ═════════════════════════════════════════════════════

// ═══ SYSTEM HEALTH MANAGEMENT ════════════════════════════════════════════════

/**
 * Initialize the system health tab
 */
function initSystemHealthTab() {
    refreshHealth();
}

/**
 * Refresh health metrics
 */
function refreshHealth() {
    updateStorageMetrics();
    updateModuleStats();
    showToast('Health metrics refreshed', 'success');
}

/**
 * Update storage usage metrics
 */
function updateStorageMetrics() {
    let totalSize = 0;
    let totalRecords = 0;

    // Calculate total localStorage size
    for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
            totalSize += (localStorage[key].length + key.length) * 2; // UTF-16
        }
    }

    const sizeKB = Math.round(totalSize / 1024);
    const sizeMB = (sizeKB / 1024).toFixed(2);
    const maxSize = 10 * 1024; // Assume 10MB limit (varies by browser)
    const percent = Math.round((sizeKB / maxSize) * 100);

    document.getElementById('storageUsed').textContent = sizeMB + ' MB';
    document.getElementById('storagePercent').textContent = percent + '% of estimated limit';

    // Count total records across modules
    if (window.MALFB_DATA && window.MALFB_DATA.KEYS) {
        Object.values(window.MALFB_DATA.KEYS).forEach(function (key) {
            if (key !== window.MALFB_DATA.KEYS.LAST_SYNC) {
                const data = window.MALFB_DATA.get(key);
                if (data && data.data) {
                    if (Array.isArray(data.data)) {
                        totalRecords += data.data.length;
                    } else if (typeof data.data === 'object') {
                        totalRecords += Object.keys(data.data).length;
                    }
                }
            }
        });
    }

    document.getElementById('totalRecords').textContent = totalRecords.toLocaleString();

    // Last system update
    const lastSync = window.MALFB_DATA ? window.MALFB_DATA.getLastSync() : null;
    if (lastSync) {
        const date = new Date(lastSync);
        document.getElementById('lastSystemUpdate').textContent = formatRelativeTime(date);
        document.getElementById('updateModule').textContent = 'Data synchronized';
    } else {
        document.getElementById('lastSystemUpdate').textContent = 'Never';
        document.getElementById('updateModule').textContent = 'No updates yet';
    }
}

/**
 * Update module statistics table
 */
function updateModuleStats() {
    const tbody = document.getElementById('moduleStatsTableBody');
    if (!window.MALFB_DATA || !window.MALFB_DATA.KEYS) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Data sync not available</td></tr>';
        return;
    }

    const stats = [];
    const moduleNames = {
        'PROJECTS': 'Project Management',
        'PROCUREMENT': 'Procurement',
        'NFI': 'NFI Management',
        'BUSINESS_PLAN': 'Business Plan Tracker',
        'EXECUTIVE_TODO': 'Executive Todo',
        'FSI': 'FPIFSTS',
        'LIVESTOCK': 'Livestock Management'
    };

    Object.entries(window.MALFB_DATA.KEYS).forEach(function ([name, key]) {
        if (name === 'LAST_SYNC') return;

        const data = window.MALFB_DATA.get(key);
        let recordCount = 0;
        let size = 0;
        let lastUpdated = '—';
        let status = 'healthy';

        if (data) {
            if (data.data) {
                if (Array.isArray(data.data)) {
                    recordCount = data.data.length;
                } else if (typeof data.data === 'object') {
                    recordCount = Object.keys(data.data).length;
                }
            }

            const itemString = JSON.stringify(data);
            size = ((itemString.length * 2) / 1024).toFixed(2); // KB

            if (data.metadata && data.metadata.updatedAt) {
                const date = new Date(data.metadata.updatedAt);
                lastUpdated = formatRelativeTime(date);
            }
        }

        stats.push({
            name: moduleNames[name] || name,
            records: recordCount,
            size: size + ' KB',
            lastUpdated: lastUpdated,
            status: status
        });
    });

    tbody.innerHTML = stats.map(function (stat) {
        const statusBadge = stat.status === 'healthy'
            ? '<span class="badge bg-success">Healthy</span>'
            : '<span class="badge bg-warning">Warning</span>';

        return [
            '<tr>',
            '  <td style="font-weight:600;">' + escapeHtml(stat.name) + '</td>',
            '  <td>' + stat.records + '</td>',
            '  <td>' + stat.size + '</td>',
            '  <td style="font-size:0.8rem;color:#7a8fa6;">' + stat.lastUpdated + '</td>',
            '  <td>' + statusBadge + '</td>',
            '</tr>'
        ].join('');
    }).join('');
}

/**
 * Run data integrity check
 */
function runIntegrityCheck() {
    const resultsDiv = document.getElementById('integrityResults');
    resultsDiv.innerHTML = '<p class="text-center"><i class="bi bi-hourglass-split"></i> Running integrity check...</p>';

    setTimeout(function () {
        const issues = [];
        let totalChecks = 0;

        // Check if data-sync is available
        totalChecks++;
        if (!window.MALFB_DATA) {
            issues.push('Data synchronization system not loaded');
        }

        // Check each module
        if (window.MALFB_DATA && window.MALFB_DATA.KEYS) {
            Object.values(window.MALFB_DATA.KEYS).forEach(function (key) {
                if (key === window.MALFB_DATA.KEYS.LAST_SYNC) return;
                totalChecks++;

                try {
                    const data = window.MALFB_DATA.get(key);
                    if (!data) {
                        issues.push('Module ' + key + ' has no data');
                    } else if (!data.metadata) {
                        issues.push('Module ' + key + ' missing metadata');
                    }
                } catch (e) {
                    issues.push('Module ' + key + ' data is corrupted: ' + e.message);
                }
            });
        }

        // Check users
        totalChecks++;
        try {
            const users = getUsers();
            if (!users || users.length === 0) {
                issues.push('No users found in system');
            }
        } catch (e) {
            issues.push('User data is corrupted: ' + e.message);
        }

        // Display results
        const html = [];
        html.push('<div class="alert alert-' + (issues.length === 0 ? 'success' : 'warning') + '">');
        html.push('<h6 class="mb-2"><i class="bi bi-' + (issues.length === 0 ? 'check-circle' : 'exclamation-triangle') + '-fill me-2"></i>');
        html.push('Integrity Check Complete</h6>');
        html.push('<p class="mb-0">Checked ' + totalChecks + ' components, found ' + issues.length + ' issue(s)</p>');
        html.push('</div>');

        if (issues.length > 0) {
            html.push('<ul class="list-group">');
            issues.forEach(function (issue) {
                html.push('<li class="list-group-item"><i class="bi bi-exclamation-circle text-warning me-2"></i>' + escapeHtml(issue) + '</li>');
            });
            html.push('</ul>');
        }

        resultsDiv.innerHTML = html.join('');
    }, 1000);
}

// ═══ END SYSTEM HEALTH ═══════════════════════════════════════════════════════

// ─── Password visibility toggle ───────────────────────────────────────────────
function togglePwdVis() {
    const field = document.getElementById('fieldPassword');
    const icon = document.getElementById('eyeIcon');
    if (field.type === 'password') {
        field.type = 'text';
        icon.className = 'bi bi-eye-slash';
    } else {
        field.type = 'password';
        icon.className = 'bi bi-eye';
    }
}

// ─── Logout ───────────────────────────────────────────────────────────────────
function doLogout() {
    // Log the logout
    try {
        const userName = sessionStorage.getItem('userName');
        const userId = sessionStorage.getItem('userId');
        const logs = JSON.parse(localStorage.getItem('malfb_audit_logs') || '[]');
        logs.push({
            id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toISOString(),
            action: 'logout',
            user: userName || 'Unknown',
            userId: userId || 'unknown',
            userEmail: sessionStorage.getItem('userEmail') || '',
            userRole: sessionStorage.getItem('userRole') || '',
            department: sessionStorage.getItem('userDepartment') || '',
            details: { description: 'User logged out from admin panel' },
            userAgent: navigator.userAgent,
            sessionId: sessionStorage.getItem('loginTime')
        });
        if (logs.length > 1000) logs.splice(0, logs.length - 1000);
        localStorage.setItem('malfb_audit_logs', JSON.stringify(logs));

        // Remove from active sessions
        const sessions = JSON.parse(localStorage.getItem('malfb_active_sessions') || '[]');
        const filtered = sessions.filter(function (s) {
            return s.email !== sessionStorage.getItem('userEmail');
        });
        localStorage.setItem('malfb_active_sessions', JSON.stringify(filtered));
    } catch (e) {
        console.error('Failed to log logout:', e);
    }

    if (window.MALFB_AUTH && typeof window.MALFB_AUTH.logout === 'function') {
        window.MALFB_AUTH.logout();
    } else {
        ['userEmail', 'userName', 'userRole', 'userDepartment',
            'userId', 'userPermissions', 'loginTime', 'selectedModule'].forEach(function (k) {
                sessionStorage.removeItem(k);
            });
        window.location.href = 'login.html';
    }
}

// ─── Toast Notifications ──────────────────────────────────────────────────────
/**
 * Show a slide-in toast notification.
 * @param {string} message
 * @param {'success'|'error'|''} type
 * @param {number} [duration=3500] ms before auto-dismiss
 */
function showToast(message, type, duration) {
    const tray = document.getElementById('toastTray');
    const toast = document.createElement('div');
    toast.className = 'toast-msg' + (type ? ' ' + type : '');
    toast.innerHTML = (type === 'success' ? '<i class="bi bi-check-circle-fill me-2"></i>' :
        type === 'error' ? '<i class="bi bi-x-circle-fill me-2"></i>' :
            '<i class="bi bi-info-circle-fill me-2"></i>') +
        escapeHtml(message);
    tray.appendChild(toast);

    setTimeout(function () {
        toast.style.transition = 'opacity 0.4s';
        toast.style.opacity = '0';
        setTimeout(function () { tray.removeChild(toast); }, 420);
    }, duration || 3500);
}

// ─── Utilities ────────────────────────────────────────────────────────────────
function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
