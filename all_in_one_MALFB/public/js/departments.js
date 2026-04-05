/**
 * MALFB - Departments Page Script
 * Handles department selection before login
 */

/**
 * Select a department and navigate to login
 * @param {string} departmentName - The name of the selected department
 */
function selectDepartment(departmentName) {
    // Store department in sessionStorage
    sessionStorage.setItem('selectedDepartment', departmentName);

    console.log('Department selected:', departmentName);

    // Navigate to login page
    window.location.href = 'login.html';
}

/**
 * Initialize departments page
 */
document.addEventListener('DOMContentLoaded', function () {
    // Display the selected module name
    const selectedModule = sessionStorage.getItem('selectedModule');
    const moduleNameDisplay = document.getElementById('moduleNameDisplay');

    if (selectedModule) {
        // Try to get module info from routes
        const moduleInfo = typeof getModuleRoute === 'function'
            ? getModuleRoute(selectedModule)
            : null;

        if (moduleInfo) {
            moduleNameDisplay.textContent = moduleInfo.display;
        } else {
            moduleNameDisplay.textContent = selectedModule;
        }
    } else {
        moduleNameDisplay.textContent = 'Unknown Module';
    }

    // Add keyboard support for department cards
    const departmentCards = document.querySelectorAll('.department-card');

    departmentCards.forEach((card, index) => {
        // Make cards focusable
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');

        // Add keyboard navigation
        card.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                this.click();
            } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                event.preventDefault();
                const nextCard = departmentCards[index + 1];
                if (nextCard) nextCard.focus();
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                event.preventDefault();
                const prevCard = departmentCards[index - 1];
                if (prevCard) prevCard.focus();
            }
        });
    });

    // Focus first card on load
    if (departmentCards.length > 0) {
        departmentCards[0].focus();
    }
});
