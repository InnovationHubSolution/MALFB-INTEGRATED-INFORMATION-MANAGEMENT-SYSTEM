/**
 * MALFB - Main Application Script
 * Handles module selection and navigation
 */

function redirectToLogin(moduleName) {
    // Store the selected module in sessionStorage
    sessionStorage.setItem('selectedModule', moduleName);

    // Redirect to login page
    window.location.href = '/login.html';
}

// Optional: Add smooth scroll behavior
document.documentElement.style.scrollBehavior = 'smooth';

// Add event listeners for module cards
document.addEventListener('DOMContentLoaded', function () {
    const moduleCards = document.querySelectorAll('.module-card');

    moduleCards.forEach(card => {
        // Add enter key support
        card.addEventListener('keypress', function (event) {
            if (event.key === 'Enter') {
                const moduleName = this.querySelector('h4').textContent;
                redirectToLogin(moduleName);
            }
        });
    });
});
