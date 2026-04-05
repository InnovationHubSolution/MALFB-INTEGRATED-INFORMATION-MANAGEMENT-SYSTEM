/**
 * MALFB - Login Page Script
 * Handles login form submission and module display
 */

document.addEventListener('DOMContentLoaded', function () {
    // Display the selected module name
    const selectedModule = sessionStorage.getItem('selectedModule');
    const moduleNameDisplay = document.getElementById('moduleNameDisplay');
    const moduleInfo = getModuleRoute(selectedModule);

    if (moduleInfo) {
        moduleNameDisplay.textContent = moduleInfo.display;
    } else if (selectedModule) {
        moduleNameDisplay.textContent = selectedModule;
    } else {
        moduleNameDisplay.textContent = 'Unknown Module';
    }

    // Display the selected department
    const selectedDepartment = sessionStorage.getItem('selectedDepartment');
    const departmentNameDisplay = document.getElementById('departmentNameDisplay');

    if (selectedDepartment) {
        departmentNameDisplay.textContent = selectedDepartment;
    } else {
        departmentNameDisplay.textContent = 'Not Selected';
        // Redirect back to departments page if no department selected
        console.warn('No department selected. Redirecting to departments...');
        window.location.href = 'departments.html';
        return;
    }

    // Handle login form submission
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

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
        errorMessage.style.display = 'none';

        // Show loading state
        const submitButton = loginForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Logging in...';
        submitButton.disabled = true;

        // Simulate login request
        setTimeout(function () {
            // TODO: Replace with actual authentication API call
            const selectedDepartment = sessionStorage.getItem('selectedDepartment');
            console.log('Login attempt:', { email, password, remember, department: selectedDepartment });

            // Store login info in sessionStorage
            if (remember) {
                localStorage.setItem('rememberEmail', email);
            }

            sessionStorage.setItem('userEmail', email);
            sessionStorage.setItem('loginTime', new Date().toISOString());
            sessionStorage.setItem('userDepartment', selectedDepartment);

            // Get selected module and navigate
            const selectedModuleName = sessionStorage.getItem('selectedModule') || 'Project Management';
            const moduleRoute = getModuleRoute(selectedModuleName);

            if (moduleRoute) {
                window.location.href = moduleRoute.path;
            } else {
                // Fallback to default module
                console.warn(`Module route not found for: ${selectedModuleName}`);
                window.location.href = MALFB_ROUTES.MODULES.PROJECT_MANAGEMENT.path;
            }

            // Reset form
            loginForm.reset();
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }, 1500);
    });

    // Pre-fill email if remembered
    const rememberedEmail = localStorage.getItem('rememberEmail');
    if (rememberedEmail) {
        document.getElementById('email').value = rememberedEmail;
        document.getElementById('remember').checked = true;
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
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

    // Password toggle can be enabled by uncommenting below
    /*
    const passwordGroup = passwordInput.parentElement;
    passwordGroup.style.position = 'relative';
    passwordGroup.appendChild(togglePasswordBtn);

    togglePasswordBtn.addEventListener('click', function(e) {
        e.preventDefault();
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
