# MALFB Navigation and Routing Configuration

## Overview

This document describes the complete routing and navigation system for the MALFB Performance Tracker application, including main module routes, sub-routes, and navigation patterns.

## Architecture

The application uses a **two-tier routing system**:

1. **Main Routes** - Module-level navigation (defined in `routes.js`)
2. **Sub-Routes** - Within-module navigation using hash-based routing (managed by `sub-router.js`)

## Main Routes (Module Level)

### Core Routes

| Route | Path | Auth Required | Description |
|-------|------|---------------|-------------|
| HOME | `/` | No | Landing page with module selection grid |
| LOGIN | `/login.html` | No | User authentication |
| DASHBOARD | `/dashboard.html` | Yes | User's main dashboard |
| ADMIN | `/admin.html` | Yes (Admin Only) | System administration panel |

### Module Routes

All modules require authentication and are department-specific:

| Module | Path | Department | Icon |
|--------|------|------------|------|
| Project Management | `/project-management.html` | Administration | 📊 |
| Procurement | `/procurement.html` | Operations | 🛒 |
| NFI Management System | `/nfi-management-system.html` | Supply Chain | 📋 |
| NFI Inventory | `/nfi-inventory.html` | Supply Chain | 📦 |
| Annual Business Plan Tracker | `/annual-business-plan.html` | Planning | 📈 |
| FPIFSTS (FSI) | `/fsi.html` | Finance | 💼 |
| Livestock Management | `/livestock-management.html` | Livestock | 🐄 |
| Executive Tasks | `/executive-tasks.html` | Executive | 📋 |
| MALFB Executive Todo | `/malfb-executive-todo.html` | Executive | 📝 |

## Sub-Routes (Within-Module Navigation)

### Annual Business Plan Tracker Sub-Routes

The Annual Business Plan module uses hash-based routing for internal navigation:

#### Overview Section
- **#dashboard** - Performance Dashboard (default view)
  - URL: `/annual-business-plan.html#dashboard`
  - KPI cards, strategic objectives, department performance

- **#programs** - Strategic Programs
  - URL: `/annual-business-plan.html#programs`
  - 5 strategic objectives tracking

- **#departments** - Departments View
  - URL: `/annual-business-plan.html#departments`
  - Department-level performance with tabs for each department

#### Tracking Section
- **#entry** - Update Progress
  - URL: `/annual-business-plan.html#entry`
  - Form for submitting quarterly progress updates

- **#subprograms** - All Sub-Programs
  - URL: `/annual-business-plan.html#subprograms`
  - Complete list of 32 sub-programs

- **#behind-schedule** - Behind Schedule Items
  - URL: `/annual-business-plan.html#behind-schedule`
  - Auto-filtered view of sub-programs requiring immediate action

- **#on-track** - On Track Items
  - URL: `/annual-business-plan.html#on-track`
  - Auto-filtered view of sub-programs meeting targets

#### Reports Section
- **#reports** - Reports Overview
  - URL: `/annual-business-plan.html#reports`
  - General reports dashboard

- **#quarterly-report** - Quarterly Report
  - URL: `/annual-business-plan.html#quarterly-report`
  - Quarterly progress report generation

- **#kpi-summary** - KPI Summary
  - URL: `/annual-business-plan.html#kpi-summary`
  - Key Performance Indicators analysis

- **#budget-utilisation** - Budget Utilisation
  - URL: `/annual-business-plan.html#budget-utilisation`
  - Budget tracking and utilization metrics

#### Settings Section
- **#settings** - Module Settings
  - URL: `/annual-business-plan.html#settings`
  - Module configuration options

### Other Module Sub-Routes

#### Project Management
- `#dashboard` - Projects overview
- `#active` - Active projects list
- `#milestones` - Milestone tracking
- `#reports` - Project reports

#### Procurement
- `#dashboard` - Procurement overview
- `#requests` - Procurement requests
- `#orders` - Purchase orders
- `#vendors` - Vendor management

#### NFI Management System
- `#dashboard` - NFI overview
- `#programs` - Active NFI programs
- `#beneficiaries` - Beneficiary database
- `#distribution` - Distribution tracking

#### Livestock Management
- `#dashboard` - Livestock overview
- `#breeding` - Breeding programs
- `#health` - Animal health tracking
- `#production` - Production metrics

## Navigation Functions

### JavaScript API

#### Main Navigation
```javascript
// Navigate to a module
navigateToLogin()          // Go to login page
navigateToDashboard()      // Go to user dashboard
navigateHome()             // Go to home page

// Get module information
getAllModules()            // Returns array of all modules
getModuleRoute(name)       // Get specific module config
getModulesByDepartment(dept) // Filter modules by department
hasSubRoutes(moduleName)   // Check if module has sub-routes
```

#### Sub-Navigation (Within Module)
```javascript
// Navigate with hash routing
navigateToView('dashboard')  // Navigate and update URL
showView('programs')         // Show view without URL update

// Router control
appRouter.navigate('entry', {param: 'value'})  // Navigate with params
appRouter.back()             // Browser back button
appRouter.forward()          // Browser forward button
appRouter.isActive('dashboard') // Check if route is active
```

### HTML onclick Handlers

Top navigation and sidebar items can use either:
```html
<!-- Recommended: Use navigateToView for router integration -->
<div onclick="navigateToView('dashboard')">Dashboard</div>

<!-- Legacy: Direct showView (no URL update) -->
<div onclick="showView('programs')">Programs</div>
```

## Deep Linking Support

All sub-routes support deep linking. Users can:

1. **Bookmark specific views**
   - Example: `/annual-business-plan.html#behind-schedule`

2. **Share direct links**
   - Links open directly to the correct view
   - URL automatically updates as user navigates

3. **Use browser back/forward**
   - Full history support
   - Navigation state is preserved

## Authentication & Authorization

### Route Protection
- Main routes check `requiresAuth` flag
- Sub-routes inherit authentication from parent module
- Admin routes check `adminOnly` flag

### Department Access Control
- Directors see only their department's data
- Implemented in `applyDepartmentAccess()` function
- Auto-filters department tabs based on user role

## File Structure

```
public/
├── js/
│   ├── routes.js              # Main routes configuration
│   ├── sub-router.js          # Hash-based sub-routing engine
│   ├── navigation.js          # Navigation utilities
│   ├── annual-business-plan.js # Annual BP module logic
│   └── auth-guard.js          # Authentication protection
└── *.html                     # Module pages
```

## Adding New Routes

### Adding a Main Module Route

1. Edit `routes.js`:
```javascript
MALFB_ROUTES.MODULES.NEW_MODULE = {
    path: '/new-module.html',
    name: 'New Module',
    display: 'New Module Display Name',
    icon: '🆕',
    description: 'Module description',
    requiresAuth: true,
    department: 'DepartmentName'
};
```

2. Create the module HTML file: `/public/new-module.html`

### Adding Sub-Routes to a Module

1. Edit `routes.js` - Add to `MALFB_SUB_ROUTES`:
```javascript
MALFB_SUB_ROUTES.NEW_MODULE = {
    DASHBOARD: {
        path: 'dashboard',
        name: 'Dashboard',
        display: 'Module Dashboard',
        icon: '📊',
        description: 'Overview page'
    },
    // Add more sub-routes...
};
```

2. In your module's JavaScript file, initialize the router:
```javascript
let appRouter = new SubRouter({
    defaultRoute: 'dashboard'
});

// Register routes
appRouter.registerRoutes({
    'dashboard': {
        handler: () => showView('dashboard'),
        options: { title: 'Dashboard' }
    }
});
```

3. Update your HTML to include the router:
```html
<script src="js/sub-router.js"></script>
<script src="js/your-module.js"></script>
```

## Best Practices

### 1. URL Design
- Use lowercase with hyphens: `#behind-schedule`
- Keep URLs descriptive: `#quarterly-report` not `#qr`
- Match menu item names when possible

### 2. Navigation Updates
- Always update both sidebar AND top navigation active states
- Scroll active nav item into view for better UX
- Provide visual feedback on active routes

### 3. State Management
- Store view state in sessionStorage when needed
- Use URL params for filter/sort state
- Preserve scroll position on navigation

### 4. Performance
- Lazy load view content when possible
- Cache route handlers
- Debounce rapid navigation events

### 5. Accessibility
- Ensure keyboard navigation works
- Update document title on route changes
- Provide skip links for main navigation

## Troubleshooting

### Route Not Found
- Check that route is registered in router
- Verify path matches exactly (case-sensitive)
- Ensure SubRouter script is loaded before module script

### Hash Not Updating
- Verify `navigateToView()` is used instead of `showView()`
- Check that `updateHash` parameter is true
- Ensure router is initialized

### Authentication Issues
- Verify `requiresAuth` flag is set correctly
- Check that auth session exists
- Review `auth-guard.js` for protection logic

## References

- Main route configuration: `public/js/routes.js`
- Sub-router implementation: `public/js/sub-router.js`
- Full routing guide: `ROUTING_GUIDE.md`
- Navigation components: `public/js/navigation.js`
