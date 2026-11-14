/**
 * MALFB - Login Page Script
 * Handles login form submission and module display
 */

document.addEventListener('DOMContentLoaded', function () {
    // Display the selected module name
    const selectedModule = sessionStorage.getItem('selectedModule');
    const moduleNameDisplay = document.getElementById('moduleNameDisplay');

    if (moduleNameDisplay) {
        if (selectedModule) {
            moduleNameDisplay.textContent = selectedModule;
        } else {
            moduleNameDisplay.textContent = 'Unknown Module';
        }
    }

    // Check for URL parameters (for direct login links)
    const urlParams = new URLSearchParams(window.location.search);
    const urlEmail = urlParams.get('email');
    const urlPassword = urlParams.get('password');

    // Handle login form submission
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    if (!loginForm) {
        console.error('Login form not found');
        return;
    }

    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const remember = document.getElementById('remember').checked;

        // Basic validation
        if (!email || !password) {
            showError('Please fill in all fields');
            return;
        }

        if (!isValidEmail(email)) {
            showError('Please enter a valid email address');
            return;
        }

        if (password.length < 6) {
            showError('Password must be at least 6 characters long');
            return;
        }

        // Hide error message
        if (errorMessage) {
            errorMessage.style.display = 'none';
        }

        // Show loading state
        const submitButton = loginForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Logging in...';
        submitButton.disabled = true;

        // Simulate login request
        setTimeout(function () {
            // TODO: Replace with actual authentication API call
            console.log('Login attempt:', { email, password, remember });

            // Store login info in sessionStorage
            if (remember) {
                localStorage.setItem('rememberEmail', email);
            }

            sessionStorage.setItem('userEmail', email);
            sessionStorage.setItem('loginTime', new Date().toISOString());

            // Redirect to appropriate module
            const module = sessionStorage.getItem('selectedModule') || 'Project Management';
            let redirectUrl = '/project-management.html'; // Default

            // Map module names to URLs
            const moduleRoutes = {
                'Project Management': '/project-management.html',
                'NFI Inventory': '/nfi-management-system.html',
                'NFI Management System': '/nfi-management-system.html',
                'Procurement': '/procurement.html',
                'Executive Tasks': '/malfb-executive-todo.html',
                'MALFB Executive Todo': '/malfb-executive-todo.html',
                'Annual Business Plan Tracker': '/annual-business-plan.html',
                'FSI': '/fsi.html'
            };

            redirectUrl = moduleRoutes[module] || '/project-management.html';
            window.location.href = redirectUrl;

            // Reset form
            loginForm.reset();
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }, 1500);
    });

    // Pre-fill email if remembered
    const rememberedEmail = localStorage.getItem('rememberEmail');
    if (rememberedEmail && !urlEmail) {
        document.getElementById('email').value = rememberedEmail;
        document.getElementById('remember').checked = true;
    }

    // Pre-fill from URL parameters if provided
    if (urlEmail) {
        document.getElementById('email').value = decodeURIComponent(urlEmail);
    }
    if (urlPassword) {
        document.getElementById('password').value = decodeURIComponent(urlPassword);
    }

    // Auto-submit if both email and password are provided in URL
    if (urlEmail && urlPassword) {
        // Small delay to show the page before submitting
        setTimeout(function () {
            // Click the submit button to trigger the form submission
            const submitButton = loginForm.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.click();
            }
        }, 800);
    }

    function showError(message) {
        console.error('Login error:', message);
        if (errorMessage) {
            errorMessage.textContent = message;
            errorMessage.style.display = 'block';
        } else {
            // Fallback to alert if error message element not found
            alert(message);
        }
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Add show/hide password toggle functionality
    const passwordInput = document.getElementById('password');
    const togglePasswordBtn = document.createElement('button');
    togglePasswordBtn.type = 'button';
    togglePasswordBtn.className = 'toggle-password-btn';
    togglePasswordBtn.textContent = '👁️';
    togglePasswordBtn.style.position = 'absolute';
    togglePasswordBtn.style.right = '10px';
    togglePasswordBtn.style.top = '50%';
    togglePasswordBtn.style.transform = 'translateY(-50%)';
    togglePasswordBtn.style.background = 'none';
    togglePasswordBtn.style.border = 'none';
    togglePasswordBtn.style.cursor = 'pointer';
    togglePasswordBtn.style.fontSize = '1.2rem';

    // Only add toggle if we're using newer browsers
    // Uncommenting the following will add a password toggle button
    /*
    const passwordGroup = passwordInput.parentElement;
    passwordGroup.style.position = 'relative';
    passwordGroup.appendChild(togglePasswordBtn);

    togglePasswordBtn.addEventListener('click', function() {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            togglePasswordBtn.textContent = '🙈';
        } else {
            passwordInput.type = 'password';
            togglePasswordBtn.textContent = '👁️';
        }
    });
    */
});
