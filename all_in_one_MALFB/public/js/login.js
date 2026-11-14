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
    const errorAlert = document.getElementById('errorAlert');
    const errorText = document.getElementById('errorText');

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

        // Hide error message
        hideError();

        // Show loading state
        const submitButton = loginForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Logging in...';
        submitButton.disabled = true;

        // Simulate async login request
        setTimeout(function () {
            // Validate credentials using credentials.js
            let user = null;
            if (typeof validateLogin === 'function') {
                user = validateLogin(email, password);
            }

            if (!user) {
                // Invalid credentials
                showError('Invalid email or password');
                submitButton.textContent = originalText;
                submitButton.disabled = false;
                return;
            }

            console.log('Login successful:', user.email);

            // Store login info
            if (remember) {
                localStorage.setItem('rememberEmail', email);
            }

            // Set all required session storage items for auth-guard.js
            sessionStorage.setItem('userEmail', user.email);
            sessionStorage.setItem('userName', user.name);
            sessionStorage.setItem('userRole', user.role);
            sessionStorage.setItem('userDepartment', user.department);
            sessionStorage.setItem('userId', user.id);
            sessionStorage.setItem('userPermissions', JSON.stringify(user.permissions || []));
            sessionStorage.setItem('loginTime', new Date().toISOString());

            // Log the login event
            try {
                const logs = JSON.parse(localStorage.getItem('malfb_audit_logs') || '[]');
                logs.push({
                    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                    timestamp: new Date().toISOString(),
                    action: 'login',
                    user: user.name,
                    userId: user.id,
                    userEmail: user.email,
                    userRole: user.role,
                    department: user.department,
                    details: { description: 'User logged in' },
                    userAgent: navigator.userAgent,
                    sessionId: sessionStorage.getItem('loginTime')
                });
                if (logs.length > 1000) logs.splice(0, logs.length - 1000);
                localStorage.setItem('malfb_audit_logs', JSON.stringify(logs));

                // Add to active sessions
                const sessions = JSON.parse(localStorage.getItem('malfb_active_sessions') || '[]');
                sessions.push({
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    department: user.department,
                    loginTime: sessionStorage.getItem('loginTime')
                });
                localStorage.setItem('malfb_active_sessions', JSON.stringify(sessions));
            } catch (e) {
                console.error('Failed to log login event:', e);
            }

            // Redirect to appropriate module or dashboard
            const module = sessionStorage.getItem('selectedModule');
            let redirectUrl = '/dashboard.html'; // Default to dashboard

            // Map module names to URLs if specific module was selected
            if (module) {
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
                redirectUrl = moduleRoutes[module] || '/dashboard.html';
            }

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

        // Try production HTML elements first (errorAlert + errorText)
        if (errorAlert && errorText) {
            errorText.textContent = message;
            errorAlert.classList.remove('d-none');
        }
        // Fallback to dev HTML element (errorMessage)
        else if (errorMessage) {
            errorMessage.textContent = message;
            errorMessage.style.display = 'block';
        }
        // Last resort - use alert
        else {
            alert(message);
        }
    }

    function hideError() {
        if (errorAlert) {
            errorAlert.classList.add('d-none');
        }
        if (errorMessage) {
            errorMessage.style.display = 'none';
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
