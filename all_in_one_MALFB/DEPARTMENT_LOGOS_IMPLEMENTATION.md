# Department Logos Implementation - MALFB

## Overview

Department logos have been added to all module navigation bars (top left) to provide visual identity and department association for each module.

## Department Configuration

The following departments are configured with unique logos and colors:

| Department | Logo | Color | Description |
|------------|------|-------|-------------|
| Administration | 🏛️ | #2C3E50 | Administrative services |
| Operations | ⚙️ | #16A085 | Operational management |
| Supply Chain | 📦 | #2980B9 | Supply chain operations |
| Planning | 📊 | #8E44AD | Planning & M&E |
| Executive | 👔 | #C0392B | Executive Office |
| Finance | 💰 | #D68910 | Financial services |
| Livestock | 🐄 | #27AE60 | Livestock Department |
| Agriculture | 🌾 | #E67E22 | Agriculture (DARD) |
| Forestry | 🌲 | #1E8449 | Forestry Department |
| Biosecurity | 🛡️ | #C0392B | Biosecurity |
| Corporate | 🏢 | #34495E | Corporate Services |

## Implementation

### 1. Routes Configuration (`routes.js`)

Added `MALFB_DEPARTMENTS` object with logo, color, and name for each department:

```javascript
const MALFB_DEPARTMENTS = {
    'Planning': {
        logo: '📊',
        color: '#8E44AD',
        name: 'Planning & M&E'
    },
    // ... other departments
};
```

Added helper function:

```javascript
function getDepartmentInfo(deptName) {
    return MALFB_DEPARTMENTS[deptName] || {
        logo: '📋',
        color: '#7F8C8D',
        name: deptName || 'MALFB'
    };
}
```

### 2. Module Updates

Each module HTML file has been updated to display the department logo in the top navbar.

#### Annual Business Plan (`annual-business-plan.html`)
- **Department:** Planning
- **Logo:** 📊
- **Location:** Top navbar, before "MALFB Performance Tracker"

#### Project Management (`project-management.html`)
- **Department:** Administration
- **Logo:** 🏛️
- **Location:** Top navbar, before "MALFB" logo

#### Procurement (`procurement.html`)
- **Department:** Operations
- **Logo:** ⚙️
- **Location:** Top navbar, before "MALFB" text

#### NFI Management System (`nfi-management-system.html`)
- **Department:** Supply Chain
- **Logo:** 📦
- **Location:** Inline before module title

#### NFI Inventory (`nfi-inventory.html`)
- **Department:** Supply Chain
- **Logo:** 📦
- **Location:** Module topbar

#### Livestock Management (`livestock-management.html`)
- **Department:** Livestock
- **Logo:** 🐄
- **Location:** Module topbar, before title

#### FSI/FPIFSTS (`fsi.html`)
- **Department:** Finance
- **Logo:** 💰
- **Location:** Sidebar header

#### Executive Tasks (`executive-tasks.html`)
- **Department:** Executive
- **Logo:** 👔
- **Location:** Module topbar

#### MALFB Executive Todo (`malfb-executive-todo.html`)
- **Department:** Executive
- **Logo:** 👔
- **Location:** Sidebar header

## Usage Pattern

Each module follows this pattern:

```html
<div class="topbar-brand">
    <div class="dept-logo" id="deptLogo" style="font-size: 32px; margin-right: 12px;">📊</div>
    <div class="topbar-name">
        <strong>Module Title</strong>
        <span>Subtitle</span>
    </div>
</div>
<script>
    // Display department logo
    (function() {
        if (typeof getDepartmentInfo === 'function') {
            const deptInfo = getDepartmentInfo('Department Name');
            const logoEl = document.getElementById('deptLogo');
            if (logoEl && deptInfo) {
                logoEl.textContent = deptInfo.logo;
                logoEl.style.color = deptInfo.color;
            }
        }
    })();
</script>
```

## Styling

Department logos use consistent styling:

- **Font Size:** 28-36px depending on location
- **Margin:** 8-12px right spacing
- **Color:** Dynamic (based on department color)
- **Display:** Inline-block or flex item
- **Positioning:** Left-most in topbar/header

## Benefits

1. **Visual Identity:** Each module clearly shows its department affiliation
2. **Quick Recognition:** Users can instantly identify which department they're in
3. **Branding Consistency:** Unified design language across all modules
4. **Color Coding:** Department colors provide additional visual cues
5. **Accessibility:** Large, clear emoji icons are easily visible

## Testing

To verify the implementation:

1. Open any module (e.g., `/annual-business-plan.html`)
2. Check the top left navigation bar
3. Verify the department logo appears before the module title
4. Verify the logo color matches the department color
5. Repeat for all modules

## Module-Department Mapping

| Module | Department | Logo |
|--------|------------|------|
| Annual Business Plan Tracker | Planning | 📊 |
| Project Management | Administration | 🏛️ |
| Procurement | Operations | ⚙️ |
| NFI Management System | Supply Chain | 📦 |
| NFI Inventory | Supply Chain | 📦 |
| Livestock Management | Livestock | 🐄 |
| FPIFSTS (FSI) | Finance | 💰 |
| Executive Tasks | Executive | 👔 |
| MALFB Executive Todo | Executive | 👔 |

## Customization

To change a department logo:

1. Open `public/js/routes.js`
2. Find the department in `MALFB_DEPARTMENTS`
3. Update the `logo` and/or `color` properties
4. Changes will apply to all modules using that department

Example:
```javascript
'Planning': {
    logo: '📈',  // Changed from 📊
    color: '#9B59B6',  // Changed color
    name: 'Planning & M&E'
}
```

## Future Enhancements

- Add department logo to page title/favicon
- Display department info in user profile
- Filter modules by department in dashboard
- Department-specific themes/colors
- Upload custom department logos (images)

## Files Modified

1. `/public/js/routes.js` - Added department configuration
2. `/public/annual-business-plan.html` - Added dept logo
3. `/public/project-management.html` - Added dept logo
4. `/public/procurement.html` - Added dept logo
5. `/public/nfi-management-system.html` - Added dept logo
6. `/public/nfi-inventory.html` - Added dept logo
7. `/public/livestock-management.html` - Added dept logo
8. `/public/fsi.html` - Added dept logo
9. `/public/executive-tasks.html` - Added dept logo
10. `/public/malfb-executive-todo.html` - Added dept logo

## Status

✅ **COMPLETE** - All modules now display department logos in their navigation bars.
