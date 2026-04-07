/**
 * MALFB - Unified Login Script
 * Single login page — no department pre-selection required.
 * After successful auth, redirects to dashboard.html.
 */

document.addEventListener('DOMContentLoaded', function () {
    // If already logged in, go straight to dashboard
    if (sessionStorage.getItem('userEmail') && sessionStorage.getItem('loginTime')) {
        window.location.href = 'dashboard.html';
        return;
    }

    const loginForm = document.getElementById('loginForm');
    const errorAlert = document.getElementById('errorAlert');
    const errorText = document.getElementById('errorText');
    const loginBtn = document.getElementById('loginBtn');
    const togglePwd = document.getElementById('togglePwd');
    const toggleIcon = document.getElementById('togglePwdIcon');
    const passwordInput = document.getElementById('password');

    // ── Password visibility toggle ──────────────────────────────────────────
    if (togglePwd) {
        togglePwd.addEventListener('click', function () {
            const isHidden = passwordInput.type === 'password';
            passwordInput.type = isHidden ? 'text' : 'password';
            toggleIcon.className = isHidden ? 'bi bi-eye-slash' : 'bi bi-eye';
        });
    }

    // ── Pre-fill remembered email ───────────────────────────────────────────
    const rememberedEmail = localStorage.getItem('malfb_rememberEmail');
    if (rememberedEmail) {
        document.getElementById('email').value = rememberedEmail;
        document.getElementById('remember').checked = true;
    }

    // ── Form submission ─────────────────────────────────────────────────────
    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        hideError();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const remember = document.getElementById('remember').checked;

        // Client-side validation
        if (!email || !password) {
            showError('Please enter your email and password.');
            return;
        }

        if (!isValidEmail(email)) {
            showError('Please enter a valid email address.');
            return;
        }

        // Show loading state
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Signing in...';

        // Simulate async auth (replace with real API call in production)
        setTimeout(function () {
            const user = validateLogin(email, password);

            if (!user) {
                loginBtn.disabled = false;
                loginBtn.innerHTML = '<i class="bi bi-box-arrow-in-right me-2"></i>Login';
                showError('Incorrect email or password. Please try again.');
                return;
            }

            // Persist "remember email" preference
            if (remember) {
                localStorage.setItem('malfb_rememberEmail', email);
            } else {
                localStorage.removeItem('malfb_rememberEmail');
            }

            // Store session data
            sessionStorage.setItem('userEmail', user.email);
            sessionStorage.setItem('userName', user.name);
            sessionStorage.setItem('userRole', user.role);
            sessionStorage.setItem('userDepartment', user.department);
            sessionStorage.setItem('userId', user.id);
            sessionStorage.setItem('userPermissions', JSON.stringify(user.permissions));
            sessionStorage.setItem('loginTime', new Date().toISOString());

            // Log the login activity
            try {
                const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

                // Add to activity log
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
                    details: { description: 'User logged in successfully', sessionId: sessionId },
                    userAgent: navigator.userAgent,
                    sessionId: sessionId
                });
                if (logs.length > 1000) logs.splice(0, logs.length - 1000);
                localStorage.setItem('malfb_audit_logs', JSON.stringify(logs));

                // Add to active sessions
                const sessions = JSON.parse(localStorage.getItem('malfb_active_sessions') || '[]');
                sessions.push({
                    sessionId: sessionId,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    department: user.department,
                    loginTime: new Date().toISOString(),
                    lastActivity: new Date().toISOString()
                });
                localStorage.setItem('malfb_active_sessions', JSON.stringify(sessions));
            } catch (e) {
                console.error('Failed to log activity:', e);
            }

            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        }, 600);
    });

    // ── Helpers ─────────────────────────────────────────────────────────────
    function showError(msg) {
        errorText.textContent = msg;
        errorAlert.classList.remove('d-none');
    }

    function hideError() {
        errorAlert.classList.add('d-none');
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
});
