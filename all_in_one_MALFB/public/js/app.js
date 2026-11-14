/**
 * MALFB - Main Application Script
 * Handles module selection and navigation
 */

/**
 * Navigate user to login for a specific module
 * @param {string} moduleName - The name of the module to access
 */
function redirectToLogin(moduleName) {
    navigateToLogin(moduleName);
}

/**
 * Populate modules grid with available modules
 */
function populateModulesGrid() {
    const modulesGrid = document.querySelector('.modules-grid');
    const modules = getAllModules();

    modulesGrid.innerHTML = ''; // Clear existing content

    modules.forEach(module => {
        const card = document.createElement('div');
        card.className = 'module-card';
        card.setAttribute('data-module-name', module.name);
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('title', module.description);
        
        const html = `
            <div class="module-icon">${module.icon}</div>
            <h4>${module.display}</h4>
            <p>${module.description}</p>
            <small style="color: #666; font-size: 0.85em; margin-top: 5px;">Dept: ${module.department}</small>
        `;
        
        card.innerHTML = html;

        // Click handler
        card.addEventListener('click', function () {
            redirectToLogin(module.name);
        });

        // Keyboard handler (Enter key)
        card.addEventListener('keypress', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                redirectToLogin(module.name);
            }
        });

        modulesGrid.appendChild(card);
    });
}

/**
 * Initialize page when DOM is ready
 */
document.addEventListener('DOMContentLoaded', function () {
    // Add smooth scroll behavior
    document.documentElement.style.scrollBehavior = 'smooth';

    // Populate modules grid dynamically
    populateModulesGrid();

    // Add keyboard support for module navigation
    document.querySelectorAll('.module-card').forEach(card => {
        card.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                event.preventDefault();
                const nextCard = this.nextElementSibling;
                if (nextCard) nextCard.focus();
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                event.preventDefault();
                const prevCard = this.previousElementSibling;
                if (prevCard) prevCard.focus();
            }
        });
    });
});
