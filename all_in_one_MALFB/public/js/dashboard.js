/**
 * MALFB - Dashboard Script
 * Populates the post-login dashboard with modules the current user can access.
 */

document.addEventListener('DOMContentLoaded', function () {
    const deniedModule = new URLSearchParams(window.location.search).get('denied');
    if (deniedModule) {
        const notice = document.createElement('div');
        notice.setAttribute('role', 'alert');
        notice.style.cssText = 'margin:16px auto 0;max-width:1100px;padding:12px 16px;background:#fff4e5;border:1px solid #f0c36d;border-radius:10px;color:#7a4b00;font-size:0.9rem;';
        notice.textContent = 'Your account does not have access to ' + deniedModule + '.';
        const wrap = document.querySelector('.page-body') || document.body;
        wrap.insertBefore(notice, wrap.firstElementChild);
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, '', cleanUrl);
    }

    const userName = sessionStorage.getItem('userName') || 'User';
    const userRole = sessionStorage.getItem('userRole') || '';
    const userDept = sessionStorage.getItem('userDepartment') || '';
    const loginTimeRaw = sessionStorage.getItem('loginTime');

    // ── Fill header / welcome banner ────────────────────────────────────────
    const initials = userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    document.getElementById('userAvatar').textContent = initials;
    document.getElementById('userNameDisplay').textContent = userName;
    document.getElementById('userRoleDisplay').textContent = userRole;
    document.getElementById('welcomeName').textContent = userName.split(' ')[0];
    document.getElementById('deptDisplay').textContent = userDept;

    // ── Department logo (shown for dept-scoped roles) ────────────────────────
    const DEPT_LOGOS = {
        'Department of Biosecurity': 'images/logos/biosecurity-logo.png',
        'Department of Forestry': 'images/logos/forestry-logo.png',
        'Department of Agriculture': 'images/logos/agriculture-logo.png',
        'Department of Livestock': 'images/logos/livestock-logo.png'
    };

    const logoPath = DEPT_LOGOS[userDept];
    if (logoPath) {
        // Watermark on welcome banner
        const wrap = document.getElementById('deptLogoWrap');
        const img = document.getElementById('deptLogoImg');
        img.src = logoPath;
        img.alt = userDept + ' Logo';
        wrap.classList.remove('d-none');
        // Update subtitle to include department name
        const subtitle = document.getElementById('welcomeSubtitle');
        if (subtitle) subtitle.textContent = userDept;

        // Dept logo in top nav bar
        const navDeptLogo = document.getElementById('navDeptLogo');
        const navDivider = document.getElementById('navDivider');
        if (navDeptLogo) {
            navDeptLogo.src = logoPath;
            navDeptLogo.alt = userDept + ' Logo';
            navDeptLogo.classList.remove('d-none');
        }
        if (navDivider) navDivider.style.display = 'block';
    }

    if (loginTimeRaw) {
        const dt = new Date(loginTimeRaw);
        document.getElementById('loginTimeDisplay').textContent =
            'Logged in ' + dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    // ── Show view-only bar for Minister ──────────────────────────────────────
    if (userRole === 'Minister') {
        document.getElementById('ministerBar').classList.remove('d-none');
    }

    // ── Show department restriction notice for Directors ────────────────────
    const isDirector = userRole && (userRole.includes('Director') || userRole.includes('director'));
    const isAdmin = userRole && (userRole.includes('Admin') || userRole.includes('admin') || userRole.includes('System'));

    if (isDirector && !isAdmin && userDept) {
        // Add department access notice
        const welcomeBanner = document.querySelector('.welcome-banner');
        if (welcomeBanner && !document.getElementById('deptAccessNotice')) {
            const notice = document.createElement('div');
            notice.id = 'deptAccessNotice';
            notice.className = 'alert-info';
            notice.style.cssText = 'margin: 20px 0; padding: 12px 16px; background: rgba(52, 152, 219, 0.1); border-left: 4px solid #3498db; border-radius: 4px; font-size: 14px;';
            notice.innerHTML = `
                <strong>🔒 Department Access:</strong> You are viewing modules assigned to your role in <strong>${userDept}</strong>. 
                Module permissions are managed by the System Administrator. Contact them to request additional access.
            `;
            welcomeBanner.parentNode.insertBefore(notice, welcomeBanner.nextSibling);
        }
    }

    // ── Build module cards ───────────────────────────────────────────────────
    const grid = document.getElementById('modulesGrid');

    // Enhanced error handling and debugging
    if (typeof getAllModules !== 'function') {
        console.error('ERROR: getAllModules function not found. routes.js may not be loaded.');
        grid.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <i class="bi bi-exclamation-triangle-fill text-danger"></i>
                <h4>System Error</h4>
                <p>Module registry not loaded. Please refresh the page or contact IT support.</p>
            </div>`;
        return;
    }

    const allModules = getAllModules();
    console.log('Dashboard Debug - Total modules available:', allModules.length);
    console.log('Dashboard Debug - All modules:', allModules.map(m => m.name));

    // Get permission list from session (set by login.js)
    let permissions = [];
    try {
        permissions = JSON.parse(sessionStorage.getItem('userPermissions') || '[]');
    } catch (e) {
        console.error('Error parsing userPermissions:', e);
        permissions = [];
    }

    const hasAllAccess = permissions.includes('*');
    console.log('Dashboard Debug - User role:', userRole);
    console.log('Dashboard Debug - User permissions:', permissions);
    console.log('Dashboard Debug - Has all access (*)?:', hasAllAccess);

    // Filter modules based on permissions only
    // Directors see all modules they have permission for (permissions control access)
    let visibleModules = allModules.filter(function (mod) {
        const canAccess = hasAllAccess || permissions.includes(mod.name);
        if (!canAccess) {
            console.log('Dashboard Debug - Module filtered out:', mod.name);
        }
        return canAccess;
    });

    console.log('Dashboard Debug - Visible modules:', visibleModules.length);
    console.log('Dashboard Debug -  Visible module names:', visibleModules.map(m => m.name));

    if (visibleModules.length === 0) {
        console.warn('Dashboard Warning - No modules visible for user');
        grid.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <i class="bi bi-lock-fill"></i>
                <h4>No modules assigned</h4>
                <p>Contact your System Administrator to request access to modules.</p>
                <p style="margin-top:15px;font-size:0.75rem;color:#999;">
                    <strong>Debug Info:</strong><br>
                    Total modules: ${allModules.length}<br>
                    Your permissions: ${permissions.join(', ') || 'none'}<br>
                    Has all access: ${hasAllAccess ? 'Yes' : 'No'}
                </p>
            </div>`;
        return;
    }

    visibleModules.forEach(function (mod) {
        const card = document.createElement('a');
        card.href = mod.path;
        card.className = 'module-card';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', 'Open ' + mod.display);
        // For abbreviated module names, expose full name as native tooltip
        if (mod.display !== mod.description) {
            card.setAttribute('title', mod.description);
        }

        card.innerHTML = `
            <div class="module-icon-wrap">${mod.icon}</div>
            <h5>${mod.display}</h5>
            <p>${mod.description}</p>
            <span class="module-badge">${mod.department}</span>`;

        card.addEventListener('click', function (e) {
            e.preventDefault();
            // Store selected module so module pages know what was opened
            sessionStorage.setItem('selectedModule', mod.name);
            window.location.href = mod.path;
        });

        card.addEventListener('keypress', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });

        grid.appendChild(card);
    });
});

/**
 * Logout the current user and return to login page.
 */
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
