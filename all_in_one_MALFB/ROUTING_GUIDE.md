# MALFB Routing Configuration Guide

## Overview

The MALFB (Ministry of Agriculture, Livestock, Forestry & Biosecurity) application uses a centralized routing system that manages navigation between modules, handles authentication, and provides consistent navigation UI patterns.

## Architecture

### Core Components

1. **routes.js** - Centralized routing configuration
   - Defines all available routes and modules
   - Functions for route lookup and module management
   - Authentication state management

2. **navigation.js** - Navigation UI utilities
   - Breadcrumb generation
   - Module switcher component
   - Navigation headers
   - Error banners

3. **app.js** - Application initialization
   - Home page module grid population
   - Module selection handling

4. **login.js** - Login flow and routing
   - Form submission and validation
   - Post-login module routing

## Route Structure

### MALFB_ROUTES Object

```javascript
MALFB_ROUTES = {
    HOME: { ... },
    LOGIN: { ... },
    MODULES: {
        PROJECT_MANAGEMENT: { ... },
        PROCUREMENT: { ... },
        NFI_INVENTORY: { ... },
        // ... more modules
    }
}
```

### Module Configuration

Each module has the following properties:

```javascript
{
    path: '/module-path.html',           // URL path
    name: 'Module Name',                 // Internal identifier
    display: 'Display Name',             // User-facing name
    icon: '📊',                          // Icon emoji
    description: 'Module description',   // Short description
    requiresAuth: true,                  // Authentication required
    department: 'Department Name'        // Department classification
}
```

## Available Routes

### Core Routes

| Route | Path | Module | Department |
|-------|------|--------|------------|
| PROJECT_MANAGEMENT | `/project-management.html` | Project Management | Administration |
| PROCUREMENT | `/procurement.html` | Procurement | Operations |
| NFI_INVENTORY | `/nfi-inventory.html` | NFI Inventory | Supply Chain |
| NFI_MANAGEMENT_SYSTEM | `/nfi-management-system.html` | NFI Management System | Supply Chain |
| ANNUAL_BUSINESS_PLAN | `/annual-business-plan.html` | Annual Business Plan Tracker | Planning |
| EXECUTIVE_TASKS | `/executive-tasks.html` | Executive Tasks | Executive |
| MALFB_EXECUTIVE_TODO | `/malfb-executive-todo.html` | MALFB Executive Todo | Executive |
| FSI | `/fsi.html` | FSI | Finance |

## Usage Examples

### Basic Navigation

```javascript
// Navigate to a module by name
navigateToModule('Project Management');

// Navigate home
navigateHome();

// Navigate to login with module selection
navigateToLogin('NFI Management System');

// Logout user
logout();
```

### Route Lookup

```javascript
// Get route by module name
const route = getModuleRoute('Project Management');
// Returns: {path: '/project-management.html', ...}

// Get route by path
const route = getModuleRouteByPath('/project-management.html');

// Get all modules
const modules = getAllModules();

// Get modules by department
const financeModules = getModulesByDepartment('Finance');

// Get all departments
const departments = getAllDepartments();
```

### Authentication

```javascript
// Check if user is authenticated
if (isAuthenticated()) {
    console.log('User logged in');
}

// Check if authentication is required
if (isAuthRequired()) {
    console.log('This page requires authentication');
}

// Logout user
logout();
```

### Navigation UI Components

```javascript
// Initialize module navigation (header + switcher)
initializeModuleNavigation('Module Display Name', {
    requiresAuth: true,
    showLogout: true,
    showModuleSwitcher: true,
    showBreadcrumb: true
});

// Create breadcrumb
const breadcrumb = createBreadcrumb('Current Module');

// Create module header
const header = createModuleHeader('Module Name', {
    showLogout: true,
    showBreadcrumb: true
});

// Create module switcher
const switcher = createModuleSwitcher('Current Module Name');

// Create back button
const backBtn = createBackButton();

// Create error banner
const errorBanner = createErrorBanner('Error message here');
```

## Adding a New Module

### Step 1: Add Route Configuration

Edit `js/routes.js` and add to `MALFB_ROUTES.MODULES`:

```javascript
NEW_MODULE: {
    path: '/new-module.html',
    name: 'New Module',
    display: 'New Module Display Name',
    icon: '🆕',
    description: 'Module description',
    requiresAuth: true,
    department: 'Department Name'
}
```

### Step 2: Create Module File

Create `public/new-module.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Module - MALFB</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <script src="js/routes.js"></script>
    <script src="js/navigation.js"></script>
    
    <div class="main-content">
        <!-- Your module content here -->
    </div>

    <script>
        document.addEventListener('DOMContentLoaded', function() {
            // Initialize navigation
            initializeModuleNavigation('New Module Display Name', {
                requiresAuth: true,
                showLogout: true
            });
            
            // Your module logic here
        });
    </script>
</body>
</html>
```

### Step 3: Verify in Routes

The new module will automatically:
- Appear in the modules grid on the home page
- Be accessible via the login flow
- Include breadcrumb navigation
- Have module switcher integration
- Show in the sidebar if applicable

## Authentication Flow

### Login Flow

1. User lands on home page (`index.html`)
2. User selects a module from the grid
3. User is redirected to login page
4. Login page displays the selected module name
5. User enters credentials
6. On successful login:
   - User email stored in `sessionStorage`
   - Login time recorded
   - User redirected to selected module
7. Module checks authentication on load

### Session Management

- **Authenticated:** `sessionStorage.userEmail` is set
- **Not Authenticated:** Redirected to login
- **Remember Me:** Email saved to `localStorage`

### Logout

Clears:
- `sessionStorage.userEmail`
- `sessionStorage.loginTime`
- `sessionStorage.selectedModule`

Redirects to home page.

## Departments

Modules are categorized by department:

- **Administration** - General administrative modules
- **Operations** - Operational and supply chain modules
- **Supply Chain** - Inventory and procurement modules
- **Planning** - Planning and strategic modules
- **Executive** - Executive-level decision tracking
- **Finance** - Financial and reporting modules

## Error Handling

### Module Not Found

If a module doesn't exist in the routes:
- Warning logged to console
- User redirected to default module (Project Management)

### Authentication Failure

If user not authenticated on protected page:
- User redirected to login
- Selected module pre-populated in login form

### Route Lookup Failures

```javascript
// Get module route safely
const route = getModuleRoute(moduleName);
if (route) {
    window.location.href = route.path;
} else {
    console.error(`Module not found: ${moduleName}`);
    // Handle gracefully
}
```

## Integration with Existing Modules

All existing modules should update to use the routing system:

### 1. Include routing scripts:
```html
<script src="js/routes.js"></script>
<script src="js/navigation.js"></script>
```

### 2. Initialize navigation:
```javascript
document.addEventListener('DOMContentLoaded', function() {
    initializeModuleNavigation('Module Name', {
        requiresAuth: true,
        showLogout: true
    });
});
```

### 3. Use navigation functions:
```javascript
// Navigate between modules
navigateToModule('Another Module');

// Go back home
navigateHome();

// Logout
logout();
```

## Configuration Examples

### Complete Module Setup

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Complete Module Example - MALFB</title>
    <link rel="stylesheet" href="css/style.css">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
        .content { padding: 24px; }
    </style>
</head>
<body>
    <script src="js/routes.js"></script>
    <script src="js/navigation.js"></script>
    
    <div class="main-content">
        <!-- Module content here -->
    </div>

    <script>
        document.addEventListener('DOMContentLoaded', function() {
            // Check authentication and setup navigation
            initializeModuleNavigation('My Module', {
                requiresAuth: true,
                showLogout: true,
                showModuleSwitcher: true,
                showBreadcrumb: true
            });
            
            // Initialize module-specific logic
            setupModule();
        });
        
        function setupModule() {
            // Add your module initialization here
            console.log('Module initialized');
        }
    </script>
</body>
</html>
```

## API Reference

### routes.js Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `getAllModules()` | none | Array | Get all available modules |
| `getModuleRoute(name)` | name: string | Object\|null | Get route by module name |
| `getModuleRouteByPath(path)` | path: string | Object\|null | Get route by path |
| `getModulesByDepartment(dept)` | dept: string | Array | Filter modules by department |
| `getAllDepartments()` | none | Array | Get all unique departments |
| `navigateToModule(name)` | name: string | void | Navigate to module |
| `navigateHome()` | none | void | Navigate to home |
| `navigateToLogin(module)` | module: string\|none | void | Navigate to login |
| `isAuthRequired()` | none | boolean | Check if auth required |
| `isAuthenticated()` | none | boolean | Check if user authenticated |
| `logout()` | none | void | Logout user |

### navigation.js Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `createBreadcrumb(name)` | name: string | HTMLElement | Create breadcrumb nav |
| `createModuleHeader(name, opts)` | name: string, opts: Object | HTMLElement | Create module header |
| `createModuleSwitcher(name)` | name: string | HTMLElement | Create module dropdown |
| `createBackButton()` | none | HTMLElement | Create back button |
| `createErrorBanner(msg)` | msg: string | HTMLElement | Create error banner |
| `initializeModuleNavigation(name, opts)` | name: string, opts: Object | void | Initialize all nav |

## Troubleshooting

### Module Not Appearing in Grid

1. Check module is added to `MALFB_ROUTES.MODULES`
2. Verify module name matches exactly
3. Check `app.js` is loaded and `populateModulesGrid()` is called
4. Open browser DevTools console for errors

### Login Redirect Loop

1. Verify `sessionStorage.userEmail` is set after login
2. Check `isAuthenticated()` function in routes.js
3. Verify module has `requiresAuth: true` in route config

### Module Switcher Not Showing

1. Verify `navigation.js` is loaded
2. Check `initializeModuleNavigation` is called
3. Verify `showModuleSwitcher` option is not set to false

## Best Practices

1. **Always use routing functions** - Don't hardcode paths
2. **Include both scripts** - Always load `routes.js` before `navigation.js`
3. **Initialize navigation** - Start with `initializeModuleNavigation`
4. **Handle not found** - Check if module exists before routing
5. **Use departments** - Organize modules by department
6. **Update routes config** - Keep central config in sync with modules
7. **Test authentication** - Verify protected modules redirect properly

## Version History

- **v1.0** (April 2026) - Initial routing system
  - Centralized route configuration
  - Module-based navigation
  - Authentication support
  - Navigation UI components
  - Department categorization
