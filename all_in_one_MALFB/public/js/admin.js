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
        settings: { btn: 'tabSettings', content: 'tabContentSettings' }
    };

    Object.keys(tabs).forEach(function (key) {
        const t = tabs[key];
        document.getElementById(t.btn).classList.toggle('active', key === tab);
        document.getElementById(t.content).classList.toggle('d-none', key !== tab);
    });

    if (tab === 'modules') renderModulesOverview();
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
