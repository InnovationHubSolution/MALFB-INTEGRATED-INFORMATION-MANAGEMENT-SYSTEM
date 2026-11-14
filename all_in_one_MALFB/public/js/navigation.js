/**
 * MALFB - Navigation Utility Module
 * Provides common navigation functions and breadcrumb generation
 */

/**
 * Create a breadcrumb navigation element
 * @param {string} currentModuleName - Name of the current module
 * @returns {HTMLElement} Breadcrumb HTML element
 */
function createBreadcrumb(currentModuleName) {
    const breadcrumb = document.createElement('div');
    breadcrumb.className = 'breadcrumb-nav';
    breadcrumb.style.cssText = `
        display: flex;
        align-items: center;
        padding: 8px 0;
        margin-bottom: 16px;
        font-size: 12px;
        gap: 8px;
    `;

    // Home link
    const homeLink = document.createElement('a');
    homeLink.href = '/';
    homeLink.textContent = 'Home';
    homeLink.style.cssText = 'color: #1C3A4E; cursor: pointer; text-decoration: none;';
    homeLink.addEventListener('click', (e) => {
        e.preventDefault();
        navigateHome();
    });

    const separator1 = document.createElement('span');
    separator1.textContent = '>';
    separator1.style.color = '#999';

    // Modules link
    const modulesLink = document.createElement('a');
    modulesLink.href = '/';
    modulesLink.textContent = 'Modules';
    modulesLink.style.cssText = 'color: #1C3A4E; cursor: pointer; text-decoration: none;';
    modulesLink.addEventListener('click', (e) => {
        e.preventDefault();
        navigateHome();
    });

    const separator2 = document.createElement('span');
    separator2.textContent = '>';
    separator2.style.color = '#999';

    // Current module (not a link)
    const currentModule = document.createElement('span');
    currentModule.textContent = currentModuleName;
    currentModule.style.cssText = 'color: #666; font-weight: 500;';

    breadcrumb.appendChild(homeLink);
    breadcrumb.appendChild(separator1);
    breadcrumb.appendChild(modulesLink);
    breadcrumb.appendChild(separator2);
    breadcrumb.appendChild(currentModule);

    return breadcrumb;
}

/**
 * Create a module header with navigation
 * @param {string} moduleDisplayName - Display name of the module
 * @param {Object} options - Optional configuration
 * @returns {HTMLElement} Module header element
 */
function createModuleHeader(moduleDisplayName, options = {}) {
    const header = document.createElement('div');
    header.className = 'module-header';
    header.style.cssText = `
        padding: 16px;
        background: linear-gradient(135deg, #F5F7F9 0%, #E8ECEF 100%);
        border-bottom: 1px solid #D0D8E0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    `;

    const leftContent = document.createElement('div');
    
    const title = document.createElement('h1');
    title.textContent = moduleDisplayName;
    title.style.cssText = 'margin: 0; font-size: 24px; color: #1C3A4E;';
    
    leftContent.appendChild(title);

    if (options.showBreadcrumb !== false) {
        const breadcrumb = createBreadcrumb(moduleDisplayName);
        breadcrumb.style.cssText += '; margin-top: 8px;';
        leftContent.appendChild(breadcrumb);
    }

    header.appendChild(leftContent);

    // Add logout button if requested
    if (options.showLogout) {
        const logoutBtn = document.createElement('button');
        logoutBtn.textContent = 'Logout';
        logoutBtn.style.cssText = `
            padding: 8px 16px;
            background: #C0392B;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: 500;
        `;
        logoutBtn.addEventListener('click', () => {
            logout();
        });
        logoutBtn.addEventListener('mouseover', () => {
            logoutBtn.style.background = '#A93226';
        });
        logoutBtn.addEventListener('mouseout', () => {
            logoutBtn.style.background = '#C0392B';
        });
        header.appendChild(logoutBtn);
    }

    return header;
}

/**
 * Create a module switcher/dropdown
 * @param {string} currentModuleName - Name of the current module
 * @returns {HTMLElement} Module switcher element
 */
function createModuleSwitcher(currentModuleName) {
    const switcher = document.createElement('div');
    switcher.className = 'module-switcher';
    switcher.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 1000;
    `;

    const button = document.createElement('button');
    button.textContent = '≡ Modules';
    button.style.cssText = `
        padding: 10px 16px;
        background: #0F2535;
        color: #F5C355;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 500;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    `;

    const dropdown = document.createElement('div');
    dropdown.style.cssText = `
        position: absolute;
        bottom: 50px;
        right: 0;
        background: white;
        border: 1px solid #D0D8E0;
        border-radius: 4px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        max-height: 400px;
        overflow-y: auto;
        min-width: 200px;
        display: none;
    `;

    const modules = getAllModules();
    modules.forEach(module => {
        const item = document.createElement('a');
        item.textContent = module.display;
        item.style.cssText = `
            display: block;
            padding: 10px 16px;
            color: #1C3A4E;
            text-decoration: none;
            border-bottom: 1px solid #EEE;
            cursor: pointer;
            font-size: 13px;
        `;
        
        if (module.name === currentModuleName) {
            item.style.cssText += `
                background: #E8F4F8;
                font-weight: 600;
            `;
        }

        item.addEventListener('mouseover', () => {
            item.style.background = '#F5F7F9';
        });
        item.addEventListener('mouseout', () => {
            if (module.name !== currentModuleName) {
                item.style.background = 'white';
            }
        });
        item.addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.setItem('selectedModule', module.name);
            navigateToModule(module.name);
        });

        dropdown.appendChild(item);
    });

    button.addEventListener('click', () => {
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    });

    document.addEventListener('click', (e) => {
        if (!switcher.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    });

    switcher.appendChild(button);
    switcher.appendChild(dropdown);

    return switcher;
}

/**
 * Create a back to modules button
 * @returns {HTMLElement} Back button element
 */
function createBackButton() {
    const button = document.createElement('button');
    button.textContent = '← Back to Modules';
    button.style.cssText = `
        padding: 8px 16px;
        background: #E8ECEF;
        color: #1C3A4E;
        border: 1px solid #D0D8E0;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 500;
        font-size: 13px;
    `;

    button.addEventListener('click', () => {
        navigateHome();
    });

    button.addEventListener('mouseover', () => {
        button.style.background = '#D0D8E0';
    });

    button.addEventListener('mouseout', () => {
        button.style.background = '#E8ECEF';
    });

    return button;
}

/**
 * Create an error banner
 * @param {string} message - Error message to display
 * @returns {HTMLElement} Error banner element
 */
function createErrorBanner(message) {
    const banner = document.createElement('div');
    banner.className = 'error-banner';
    banner.style.cssText = `
        background: #FCEBEB;
        border: 1px solid #F7C1C1;
        border-radius: 4px;
        padding: 12px 16px;
        margin-bottom: 16px;
        color: #A32D2D;
        font-size: 13px;
        display: flex;
        justify-content: space-between;
        align-items: center;
    `;

    const messageSpan = document.createElement('span');
    messageSpan.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.textContent = '×';
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: #A32D2D;
        cursor: pointer;
        font-size: 20px;
        padding: 0;
    `;

    closeBtn.addEventListener('click', () => {
        banner.remove();
    });

    banner.appendChild(messageSpan);
    banner.appendChild(closeBtn);

    return banner;
}

/**
 * Check authentication and redirect if needed
 * @param {boolean} requiresAuth - Whether authentication is required
 */
function checkAuthentication(requiresAuth = true) {
    if (requiresAuth && !isAuthenticated()) {
        console.warn('User not authenticated. Redirecting to login...');
        navigateToLogin();
    }
}

/**
 * Initialize navigation on module pages
 * @param {string} moduleDisplayName - Display name of the current module
 * @param {Object} options - Optional configuration
 */
function initializeModuleNavigation(moduleDisplayName, options = {}) {
    // Check authentication
    checkAuthentication(options.requiresAuth !== false);

    // Create and insert header
    const header = createModuleHeader(moduleDisplayName, options);
    const mainContent = document.querySelector('.main-content') || document.querySelector('main') || document.body.firstChild;
    mainContent.parentElement.insertBefore(header, mainContent);

    // Add module switcher if requested
    if (options.showModuleSwitcher !== false) {
        const currentModuleName = sessionStorage.getItem('selectedModule') || moduleDisplayName;
        const switcher = createModuleSwitcher(currentModuleName);
        document.body.appendChild(switcher);
    }
}

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        createBreadcrumb,
        createModuleHeader,
        createModuleSwitcher,
        createBackButton,
        createErrorBanner,
        checkAuthentication,
        initializeModuleNavigation
    };
}
