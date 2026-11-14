# Annual Business Plan - Navigation Configuration

## Overview
Complete navigation configuration for the MALFB Annual Business Plan Performance Management System at `https://malfintergratedims.innovatelhubltd.com/annual-business-plan.html`.

## Access URL
```
https://malfintergratedims.innovatelhubltd.com/annual-business-plan.html
```

## Navigation Structure

### 1. Top Navigation Bar (Navbar)

Located at the top of the page, provides main view navigation:

#### Navigation Items:
- **Dashboard** - `onclick="navigateToView('dashboard')"`
  - Overview of performance metrics
  - KPI cards and strategic objectives
  - Department performance summary
  
- **Programs** - `onclick="navigateToView('programs')"`
  - Strategic programs view
  - Five strategic objectives (MAB, MAC, MAD, MAE, MAH)
  - Program filtering capabilities
  
- **Departments** - `onclick="navigateToView('departments')"`
  - Department-specific performance
  - Sub-program details by department
  - Department tab navigation
  
- **Update Progress** - `onclick="navigateToView('entry')"`
  - Progress entry form
  - Data update interface
  
- **Reports** - `onclick="navigateToView('reports')"`
  - Quarterly reports
  - KPI summary
  - Budget utilization reports
  
- **Settings** - `onclick="navigateToView('settings')"`
  - User preferences
  - System configuration

#### Action Buttons:
- **🏠 All Modules** - `onclick="navigateToMainDashboard()"`
  - Navigates to main MALFB dashboard (dashboard.html)
  - Shows all available modules
  
- **🚪 Logout** - `onclick="logout()"`
  - Logs out user and clears session
  - Redirects to login page

---

### 2. Sidebar Navigation

Provides quick access to all views and filtered content:

#### Overview Section:
- **🏠 Dashboard** - `onclick="navigateToView('dashboard')"`
- **🎯 Strategic Programs** - `onclick="navigateToView('programs')"`
- **🏢 Departments** - `onclick="navigateToView('departments')"`

#### Tracking Section:
- **✏️ Update Progress** - `onclick="navigateToView('entry')"`
- **📋 Sub-Programs** - `onclick="navigateToView('subprograms')"`
  - Shows sub-programs view
  - Badge: 32 sub-programs
  
- **⚠️ Behind Schedule** - `onclick="navigateToView('behind-schedule')"`
  - Filters programs by "behind schedule" status
  - Badge: 7 programs
  
- **✅ On Track** - `onclick="navigateToView('on-track')"`
  - Filters programs by "on track" status
  - Badge: 19 programs (green)

#### Reports Section:
- **📊 Quarterly Report** - `onclick="navigateToView('quarterly-report')"`
- **📈 KPI Summary** - `onclick="navigateToView('kpi-summary')"`
- **💰 Budget Utilisation** - `onclick="navigateToView('budget-utilisation')"`
- **⚙️ Settings** - `onclick="navigateToView('settings')"`

---

### 3. Program Filter Tabs (Programs View)

Strategic objective filtering in the Programs view:

```html
<div class="dept-tabs">
    <div class="dept-tab active" onclick="filterByProgram('all')">All Programs</div>
    <div class="dept-tab" onclick="filterByProgram('MAB')">MAB — Agri Production</div>
    <div class="dept-tab" onclick="filterByProgram('MAC')">MAC — Food Security</div>
    <div class="dept-tab" onclick="filterByProgram('MAD')">MAD — Safety & Quality</div>
    <div class="dept-tab" onclick="filterByProgram('MAE')">MAE — Natural Resources</div>
    <div class="dept-tab" onclick="filterByProgram('MAH')">MAH — Institutional</div>
</div>
```

**Functionality:**
- Filters program cards by strategic objective
- Updates active tab styling
- Shows notification toast
- Color-coded tabs matching program themes

**Program Codes:**
- **MAB** - Improved Sustainable Agri Production for Income Generation (Gold)
- **MAC** - Enhance Food Security & Local Production (Teal)
- **MAD** - Safety, Protection and Quality (Red)
- **MAE** - Natural Resource Management (Blue)
- **MAH** - Institutional Capacity (Purple)

---

### 4. Department Filter Tabs (Departments View)

Department navigation in the Departments view:

```html
<div class="dept-tabs">
    <div class="dept-tab active" onclick="setDept('corporate')">Corporate (71)</div>
    <div class="dept-tab" onclick="setDept('dard')">DARD (47)</div>
    <div class="dept-tab" onclick="setDept('livestock')">Livestock (89)</div>
    <div class="dept-tab" onclick="setDept('forests')">Forests (72)</div>
    <div class="dept-tab" onclick="setDept('biosecurity')">Biosecurity (49)</div>
</div>
```

**Functionality:**
- Switches department content
- Updates department-specific data
- Shows department information alert
- Displays sub-programs for selected department

**Departments:**
- **Corporate (71)** - Corporate Services Unit
- **DARD (47)** - Department of Agriculture & Rural Development
- **Livestock (89)** - Department of Livestock
- **Forests (72)** - Department of Forests
- **Biosecurity (49)** - Biosecurity Vanuatu

---

### 5. Quarter Selector

Quarter navigation for time-based data filtering:

```html
<div class="q-selector">
    <div class="q-btn active">Q1</div>
    <div class="q-btn">Q2</div>
    <div class="q-btn">Q3</div>
    <div class="q-btn">Q4</div>
</div>
```

**Functionality:**
- Event delegation handles clicks automatically
- Toggles active state on click
- Updates data display for selected quarter
- Visual feedback with active styling

---

### 6. Action Links

#### Export CSV
```html
<span class="card-link" onclick="exportToCSV()" style="cursor:pointer">Export CSV</span>
```

**Functionality:**
- Exports table data to CSV file
- Downloads as `business-plan-data.csv`
- Strips HTML formatting
- Handles commas in data

---

## JavaScript Functions

### Core Navigation Functions

#### `navigateToView(viewId)`
Navigates to a specific view using the SubRouter.

**Parameters:**
- `viewId` (string) - View identifier (dashboard, programs, departments, entry, reports, settings, etc.)

**Example:**
```javascript
navigateToView('dashboard');
navigateToView('programs');
navigateToView('behind-schedule');
```

#### `navigateToMainDashboard()`
Navigates to the main MALFB dashboard (All Modules page).

**Functionality:**
- Logs navigation action to audit trail
- Redirects to `dashboard.html`

**Example:**
```javascript
navigateToMainDashboard();
```

#### `logout()`
Logs out the current user and clears session.

**Functionality:**
- Uses `window.MALFB_AUTH.logout()` if available
- Falls back to manual session clearing
- Logs logout event to audit trail
- Removes user from active sessions
- Redirects to `login.html`

**Example:**
```javascript
logout();
```

---

### Filter Functions

#### `filterByProgram(programCode)`
Filters programs by strategic objective code.

**Parameters:**
- `programCode` (string) - Program code ('all', 'MAB', 'MAC', 'MAD', 'MAE', 'MAH')

**Functionality:**
- Updates active tab styling
- Shows/hides program cards based on filter
- Displays notification toast
- Maintains filter state

**Example:**
```javascript
filterByProgram('MAB');  // Show only MAB programs
filterByProgram('all');  // Show all programs
```

#### `filterByStatus(status)`
Filters programs by status (on-track, behind, at-risk).

**Parameters:**
- `status` (string) - Status filter ('on-track', 'behind', 'at-risk')

**Functionality:**
- Navigates to programs view
- Adds status filter badge
- Filters displayed programs

**Example:**
```javascript
filterByStatus('behind');    // Show behind schedule programs
filterByStatus('on-track');  // Show on track programs
```

#### `setDept(dept)`
Sets the active department and updates content.

**Parameters:**
- `dept` (string) - Department identifier ('corporate', 'dard', 'livestock', 'forests', 'biosecurity')

**Functionality:**
- Updates active tab styling
- Loads department-specific data
- Shows department information
- Displays sub-programs

**Example:**
```javascript
setDept('corporate');
setDept('dard');
```

---

### Report Functions

#### `showReportType(reportType)`
Displays a specific report type.

**Parameters:**
- `reportType` (string) - Report type ('quarterly', 'kpi', 'budget')

**Functionality:**
- Navigates to reports view
- Shows report selection badge
- Prepares report data

**Example:**
```javascript
showReportType('quarterly');
showReportType('budget');
```

---

### Utility Functions

#### `showNotification(message, type)`
Shows a toast notification.

**Parameters:**
- `message` (string) - Notification message
- `type` (string) - Notification type ('success', 'error', 'info', 'warning')

**Functionality:**
- Creates animated toast notification
- Auto-dismisses after 3 seconds
- Positioned top-right
- Color-coded by type

**Example:**
```javascript
showNotification('Data saved successfully', 'success');
showNotification('Please select a department', 'warning');
showNotification('Loading data...', 'info');
```

#### `exportToCSV()`
Exports table data to CSV format.

**Functionality:**
- Finds active table
- Extracts data from rows
- Creates CSV blob
- Triggers download
- Filename: `business-plan-data.csv`

**Example:**
```javascript
exportToCSV();
```

#### `formatCurrency(num)`
Formats numbers as Vanuatu currency.

**Parameters:**
- `num` (number) - Amount to format

**Returns:**
- (string) - Formatted currency string

**Example:**
```javascript
formatCurrency(1000000);  // Returns "VT 1,000,000"
```

---

## Router Configuration

The application uses the SubRouter for client-side routing:

### Registered Routes

```javascript
{
    'dashboard': {
        handler: () => showView('dashboard', false),
        options: { title: 'Performance Dashboard' }
    },
    'programs': {
        handler: () => showView('programs', false),
        options: { title: 'Strategic Programs' }
    },
    'departments': {
        handler: () => showView('departments', false),
        options: { title: 'Departments' }
    },
    'entry': {
        handler: () => showView('entry', false),
        options: { title: 'Update Progress' }
    },
    'behind-schedule': {
        handler: () => {
            showView('programs', false);
            setTimeout(() => filterByStatus('behind'), 100);
        },
        options: { title: 'Behind Schedule' }
    },
    'on-track': {
        handler: () => {
            showView('programs', false);
            setTimeout(() => filterByStatus('on-track'), 100);
        },
        options: { title: 'On Track' }
    },
    'quarterly-report': {
        handler: () => {
            showView('reports', false);
            setTimeout(() => showReportType('quarterly'), 100);
        },
        options: { title: 'Quarterly Report' }
    },
    'settings': {
        handler: () => showView('settings', false),
        options: { title: 'Settings' }
    }
}
```

### Hash-Based Navigation

The application supports URL hash navigation:

```
https://malfintergratedims.innovatelhubltd.com/annual-business-plan.html#dashboard
https://malfintergratedims.innovatelhubltd.com/annual-business-plan.html#programs
https://malfintergratedims.innovatelhubltd.com/annual-business-plan.html#behind-schedule
```

**Features:**
- Initializes from URL hash on page load
- Updates hash when navigating
- Supports browser back/forward buttons
- Default route: 'dashboard'

---

## Active State Management

### Top Navigation Bar
Active state automatically updates when navigating:

```javascript
const navMap = {
    'dashboard': 0,
    'programs': 1,
    'departments': 2,
    'entry': 3,
    'reports': 4,
    'settings': 5
};
```

### Sidebar Navigation
Active state managed through:
- Event listeners on sidebar items
- Automatic detection via onclick attribute matching
- Persistent highlighting

### Tab Navigation
Active state for program and department tabs:
- Updated via JavaScript on click
- CSS class `.active` applied
- Visual feedback with border/background changes

---

## User Experience Enhancements

### 1. Cursor Feedback
All clickable elements have `cursor:pointer` styling:
- Navigation tabs
- Action links
- Buttons
- Filter tabs

### 2. Hover Effects
Buttons have hover state transitions:
```css
onmouseover="this.style.background='#1A6B3C'"
onmouseout="this.style.background='#2E7D50'"
```

### 3. Smooth Scrolling
Top navigation scrolls selected item into view:
```javascript
topNavItems[navMap[viewId]].scrollIntoView({ 
    behavior: 'smooth', 
    block: 'nearest', 
    inline: 'center' 
});
```

### 4. Toast Notifications
Animated slide-in notifications:
- Position: Top-right
- Duration: 3 seconds
- Auto-dismiss with fade-out
- Color-coded by type

### 5. Loading States
The application provides feedback during:
- View transitions
- Data loading
- Filter operations

---

## Authentication Integration

### Auth Guard
All pages protected by `auth-guard.js`:
- Checks session validity
- Redirects to login if unauthenticated
- 8-hour session timeout
- Activity-based session extension

### Logout Flow
```javascript
logout() → MALFB_AUTH.logout() → {
    Log to audit trail
    Remove from active sessions
    Clear session storage
    Redirect to login.html
}
```

### User Display
User chip shows:
- User initials (avatar)
- User role or name
- Updates from session storage

---

## Department-Based Access Control

Directors see only their department's data:

```javascript
function applyDepartmentAccess() {
    const userDepartment = sessionStorage.getItem('userDepartment');
    const userRole = sessionStorage.getItem('userRole');
    
    // Map and filter department tabs based on user access
}
```

**Department Mapping:**
- Corporate → 'corporate'
- Agriculture/DARD → 'dard'
- Livestock → 'livestock'
- Forests → 'forests'
- Biosecurity → 'biosecurity'

---

## Audit Logging

Navigation events logged via `MALFB_AUDIT`:

```javascript
if (window.MALFB_AUDIT) {
    window.MALFB_AUDIT.log('navigation', {
        description: 'Navigated from Annual Business Plan to Main Dashboard',
        module: 'Annual Business Plan',
        action: 'navigate_to_dashboard'
    });
}
```

**Logged Events:**
- Page navigation
- View changes
- Logout events
- Filter operations
- Export actions

---

## Dependencies

### Required Scripts (in order):
1. `auth-guard.js` - Authentication protection
2. `routes.js` - Route definitions
3. `sub-router.js` - Client-side routing
4. `navigation.js` - Navigation utilities
5. `data-sync.js` - Data synchronization
6. `data-sync-ui.js` - UI data binding
7. `annual-business-plan.js` - Main application logic

### Global Objects Used:
- `window.MALFB_AUTH` - Authentication functions
- `window.MALFB_AUDIT` - Audit logging
- `window.MALFB_DATA` - Data synchronization
- `window.SubRouter` - Client-side routing
- `sessionStorage` - User session data
- `localStorage` - Persistent data storage

---

## Testing the Navigation

### Manual Testing Checklist

#### Top Navigation Bar:
- [ ] Click each navbar item (Dashboard, Programs, Departments, Entry, Reports, Settings)
- [ ] Verify active state updates correctly
- [ ] Test "All Modules" button navigates to dashboard.html
- [ ] Test "Logout" button clears session and redirects to login

#### Sidebar Navigation:
- [ ] Click each sidebar item
- [ ] Verify view changes
- [ ] Test badge counts display correctly
- [ ] Verify "Behind Schedule" filters programs
- [ ] Verify "On Track" filters programs

#### Program Filter Tabs:
- [ ] Click "All Programs" - shows all program cards
- [ ] Click "MAB" - shows only MAB program
- [ ] Click "MAC" - shows only MAC program
- [ ] Click "MAD" - shows only MAD program
- [ ] Click "MAE" - shows only MAE program
- [ ] Click "MAH" - shows only MAH program
- [ ] Verify toast notifications appear
- [ ] Verify active tab styling updates

#### Department Tabs:
- [ ] Click each department tab
- [ ] Verify department content updates
- [ ] Verify sub-programs display correctly
- [ ] Test access control for Directors

#### Quarter Selector:
- [ ] Click Q1, Q2, Q3, Q4 buttons
- [ ] Verify active state toggles
- [ ] Verify data updates for selected quarter

#### Action Links:
- [ ] Click "Export CSV"
- [ ] Verify CSV file downloads
- [ ] Check CSV data integrity

#### Browser Navigation:
- [ ] Test back button
- [ ] Test forward button
- [ ] Test direct URL hash navigation
- [ ] Verify hash updates in URL

---

## Troubleshooting

### Navigation Not Working

**Check:**
1. Browser console for JavaScript errors
2. All required scripts are loaded
3. Script loading order is correct
4. `auth-guard.js` is not blocking page load

**Debug:**
```javascript
// Check if functions are exposed
console.log(typeof navigateToView);  // Should be 'function'
console.log(typeof logout);          // Should be 'function'

// Check router
console.log(window.appRouter);       // Should be SubRouter instance
```

### Active State Not Updating

**Check:**
1. onclick handlers are properly set
2. CSS `.active` class exists
3. JavaScript is not throwing errors

**Debug:**
```javascript
// Check active elements
console.log(document.querySelectorAll('.tn.active'));
console.log(document.querySelectorAll('.sb-item.active'));
```

### Logout Not Working

**Check:**
1. `MALFB_AUTH` object is available
2. Session storage contains user data
3. No console errors

**Debug:**
```javascript
// Check authentication
console.log(window.MALFB_AUTH);
console.log(sessionStorage.getItem('userEmail'));

// Test logout
window.MALFB_AUTH.logout();
```

### Filters Not Working

**Check:**
1. Filter functions are exposed globally
2. View elements have correct IDs
3. Program/department codes match HTML

**Debug:**
```javascript
// Test filters manually
filterByProgram('MAB');
filterByStatus('behind');
setDept('corporate');
```

---

## Future Enhancements

### Planned Features:
1. **Breadcrumb Navigation** - Show current location path
2. **Search Functionality** - Global search across all data
3. **Keyboard Shortcuts** - Arrow key navigation
4. **Recent Views** - Quick access to recently visited views
5. **Favorites** - Bookmark frequently accessed sections
6. **Deep Linking** - Link to specific program or department
7. **Mobile Navigation** - Responsive hamburger menu
8. **Accessibility** - ARIA labels and keyboard navigation

### Optimization:
1. Lazy loading for large data sets
2. Virtual scrolling for long tables
3. Progressive enhancement
4. Service worker for offline support

---

## Summary

All navigation elements in the Annual Business Plan system are now fully configured:

✅ **Top Navigation Bar** - 6 main views + 2 action buttons
✅ **Sidebar Navigation** - 11 items with filtering shortcuts
✅ **Program Filter Tabs** - 6 strategic objective filters
✅ **Department Tabs** - 5 department switchers
✅ **Quarter Selector** - Q1-Q4 navigation
✅ **Export CSV** - Data export functionality
✅ **Logout** - Session management
✅ **Router Integration** - Hash-based routing
✅ **Active State Management** - Visual feedback
✅ **Notification System** - User feedback
✅ **Authentication** - Session protection

**Access URL:** `https://malfintergratedims.innovatelhubltd.com/annual-business-plan.html`

All menu items on the sidebar and navbar are now wired and configured properly!
