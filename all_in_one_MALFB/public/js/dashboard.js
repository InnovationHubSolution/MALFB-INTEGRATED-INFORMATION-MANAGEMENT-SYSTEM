/**
 * MALFB - Dashboard Script
 * Populates the post-login dashboard with modules the current user can access.
 */

document.addEventListener('DOMContentLoaded', function () {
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

    // ── Show admin bar for System Admin ─────────────────────────────────────
    if (userRole === 'System Administrator') {
        document.getElementById('adminBar').classList.remove('d-none');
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
                <strong>🔒 Department Access:</strong> You are viewing modules for <strong>${userDept}</strong> only. 
                Data within modules is filtered to your department. Contact your System Administrator for additional access.
            `;
            welcomeBanner.parentNode.insertBefore(notice, welcomeBanner.nextSibling);
        }
    }

    // ── Build module cards ───────────────────────────────────────────────────
    const grid = document.getElementById('modulesGrid');
    const allModules = getAllModules();

    // Get permission list from session (set by login.js)
    let permissions = [];
    try {
        permissions = JSON.parse(sessionStorage.getItem('userPermissions') || '[]');
    } catch (e) {
        permissions = [];
    }

    const hasAllAccess = permissions.includes('*');

    // Filter modules based on permissions
    let visibleModules = allModules.filter(function (mod) {
        return hasAllAccess || permissions.includes(mod.name);
    });

    // Additional department-based filtering for directors
    const isDirector = userRole && (userRole.includes('Director') || userRole.includes('director'));
    const isAdmin = userRole && (userRole.includes('Admin') || userRole.includes('admin') || userRole.includes('System'));
    
    // Directors (non-admin) should only see their department's modules
    if (isDirector && !isAdmin && userDept && !hasAllAccess) {
        visibleModules = visibleModules.filter(function (mod) {
            // Match department name
            if (mod.department === userDept) return true;
            
            // Partial matching for common department names
            const deptLower = userDept.toLowerCase();
            const modDeptLower = mod.department.toLowerCase();
            
            // Allow cross-department modules (Corporate, Executive)
            if (mod.department === 'Corporate' || mod.department === 'Executive' || 
                mod.department === 'Cross-Department') {
                return true;
            }
            
            // Check if module department matches user department
            return modDeptLower.includes(deptLower) || deptLower.includes(modDeptLower);
        });
    }

    if (visibleModules.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <i class="bi bi-lock-fill"></i>
                <h4>No modules assigned</h4>
                <p>Contact your System Administrator to request access to modules.</p>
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
