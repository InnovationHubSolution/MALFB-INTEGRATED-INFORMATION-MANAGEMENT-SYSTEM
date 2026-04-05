# MALFB Data Synchronization System

## Overview
All MALFB modules now share a centralized data store. When data changes in one module, all other modules are automatically notified and can respond to the changes.

## How It Works

### 1. Saving Data
```javascript
// In any module (e.g., project-management.js)
const projectData = {
    id: 'proj_001',
    name: 'Agricultural Extension Program',
    department: 'Department of Agriculture',
    budget: 5000000,
    status: 'In Progress'
};

// Save to centralized store
window.MALFB_DATA.set(
    window.MALFB_DATA.KEYS.PROJECTS,
    { proj_001: projectData },
    { module: 'Project Management' }
);
```

### 2. Reading Data
```javascript
// In any other module (e.g., annual-business-plan.js)
const envelope = window.MALFB_DATA.get(window.MALFB_DATA.KEYS.PROJECTS);
const projectsData = envelope ? envelope.data : {};
const metadata = envelope ? envelope.metadata : {};

console.log('Projects:', projectsData);
console.log('Last updated by:', metadata.updatedBy);
```

### 3. Listening for Changes
```javascript
// Subscribe to changes
const subscriptionId = window.MALFB_DATA.subscribe(
    window.MALFB_DATA.KEYS.PROJECTS,
    function(data, metadata) {
        console.log('Projects updated!', data);
        console.log('Updated by:', metadata.updatedBy);
        // Refresh your UI here
        refreshProjectsList();
    }
);

// Unsubscribe when done (e.g., when leaving page)
window.MALFB_DATA.unsubscribe(window.MALFB_DATA.KEYS.PROJECTS, subscriptionId);
```

### 4. Linking Data Between Modules
```javascript
// Link a project to a business plan sub-program
window.MALFB_DATA.linking.linkProjectToBusinessPlan(
    'proj_001',
    '47B' // Kava Development sub-program
);

// Link procurement to a project
window.MALFB_DATA.linking.linkProcurementToProject(
    'proc_123',
    'proj_001'
);

// Get all linked data for an entity
const links = window.MALFB_DATA.linking.getLinkedData('project', 'proj_001');
console.log('Linked procurements:', links.procurements);
console.log('Linked business plans:', links.businessPlans);
```

### 5. UI Components
```javascript
// Show sync notification
window.MALFB_DATA.ui.showNotification('Data saved successfully', 'success');

// Create "View in Module" button
const viewBtn = window.MALFB_DATA.ui.createViewInModuleButton(
    'Projects',
    'proj_001',
    'View Project Details'
);
document.getElementById('container').appendChild(viewBtn);

// Show linked data badge
const badge = window.MALFB_DATA.ui.showLinkedDataBadge(3, 'procurements');
document.getElementById('project-header').appendChild(badge);
```

## Available Data Keys

- `MALFB_DATA.KEYS.PROJECTS` - Project Management data
- `MALFB_DATA.KEYS.PROCUREMENT` - Procurement data
- `MALFB_DATA.KEYS.NFI` - NFI Management System data
- `MALFB_DATA.KEYS.BUSINESS_PLAN` - Annual Business Plan data
- `MALFB_DATA.KEYS.EXECUTIVE_TODO` - Executive Todo data
- `MALFB_DATA.KEYS.FSI` - FSI data
- `MALFB_DATA.KEYS.LIVESTOCK` - Livestock Management data

## Real-Time Sync

The system automatically:
- ✅ Syncs data across browser tabs
- ✅ Shows notifications when data changes
- ✅ Tracks who made changes and when
- ✅ Maintains data integrity with metadata
- ✅ Provides linking between related entities

## Example: Cross-Module Integration

### Scenario: Project progress affects Business Plan KPIs

**In project-management.js:**
```javascript
function updateProjectProgress(projectId, progress) {
    const projects = window.MALFB_DATA.get(window.MALFB_DATA.KEYS.PROJECTS);
    
    if (projects && projects.data[projectId]) {
        projects.data[projectId].progress = progress;
        
        // Save to central store
        window.MALFB_DATA.set(
            window.MALFB_DATA.KEYS.PROJECTS,
            projects.data,
            { module: 'Project Management', action: 'Progress Update' }
        );
        
        // Notify user
        window.MALFB_DATA.ui.showNotification('Project progress updated', 'success');
    }
}
```

**In annual-business-plan.js:**
```javascript
// Listen for project updates
window.MALFB_DATA.subscribe(
    window.MALFB_DATA.KEYS.PROJECTS,
    function(projectsData, metadata) {
        // Recalculate business plan KPIs based on project progress
        updateBusinessPlanKPIs(projectsData);
        
        // Show notification
        window.MALFB_DATA.ui.showNotification(
            'Business plan KPIs updated from project data',
            'info'
        );
    }
);
```

## Admin Functions

System Administrators have additional capabilities:

```javascript
// Export all data for backup
const backup = window.MALFB_DATA.exportAll();
console.log('Backup:', JSON.stringify(backup, null, 2));

// Import data from backup
window.MALFB_DATA.importAll(backupData);

// Clear all data (use with caution!)
window.MALFB_DATA.clearAll();
```

## Best Practices

1. **Always include metadata** when saving data
2. **Subscribe to changes** when data from other modules affects your module
3. **Unsubscribe** when leaving a page to prevent memory leaks
4. **Use linking functions** to maintain relationships between entities
5. **Show notifications** to keep users informed of sync status

## Integration Checklist

When adding data sync to a module:

- [ ] Include `data-sync.js` script in HTML
- [ ] Include `data-sync-ui.js` for UI components
- [ ] Use `MALFB_DATA.set()` instead of direct localStorage
- [ ] Subscribe to relevant data changes
- [ ] Add "View in Module" links for related data
- [ ] Show sync status to users
- [ ] Test data changes across multiple tabs
