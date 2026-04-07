# Email Notification Routing Configuration - MALFB Executive Todo

## Overview
This document describes the complete email notification routing and configuration for the MALFB Executive Todo system at `https://malfintergratedims.innovatelhubltd.com/malfb-executive-todo.html`.

## 1. Route Configuration

### Primary Route (routes.js)
```javascript
MALFB_ROUTES.MODULES.MALFB_EXECUTIVE_TODO = {
  path: '/malfb-executive-todo.html',
  name: 'MALFB Executive Todo',
  display: 'MALFB Executive Todo',
  icon: '📝',
  description: 'Executive IMS with decision tracking',
  requiresAuth: true,
  department: 'Executive'
}
```

**Location:** `/root/all_in_one_MALFB/all_in_one_MALFB/public/js/routes.js`

**Access URL:** `https://malfintergratedims.innovatelhubltd.com/malfb-executive-todo.html`

**Authentication:** Required (redirects to login.html if not authenticated)

**Department:** Executive

---

## 2. Email Notification Routes

### Notification Type Routes

The system routes notifications based on escalation level and type:

#### A. Task Assignment Notifications
```
Type: TASK_ASSIGNED
Route: Direct to assigned recipient
Badge: Blue (b-ack)
Trigger: When a new task is assigned
Recipients: Directors, Department Heads, Staff
```

#### B. Overdue Notifications
```
Type: OVERDUE
Route: Direct to task assignee
Badge: Red (b-overdue)
Trigger: When task passes due date
Recipients: Original task assignee
```

#### C. Reminder Notifications
```
Type: REMINDER (1 day) / REMINDER (3 day)
Route: Direct to task assignee
Badge: Yellow (b-pending)
Trigger: 1 day or 3 days before due date
Recipients: Original task assignee
Frequency: Once per reminder period
```

#### D. Escalation Level 1 Notifications
```
Type: ESCALATION (L1)
Route: Director General
Badge: Orange (b-high)
Trigger: Task overdue by X days (configured threshold)
Recipients: Director General
CC: Original assignee
```

#### E. Escalation Level 2 Notifications
```
Type: ESCALATION (L2)
Route: Minister
Badge: Dark Red (b-critical)
Trigger: Task still overdue after L1 escalation
Recipients: Minister
CC: Director General, Original assignee
```

#### F. Status Update Notifications
```
Type: STATUS UPDATE
Route: Based on task reporter/supervisor
Badge: Light Blue (b-progress)
Trigger: When task status changes
Recipients: Task creator, Supervisors
```

#### G. Meeting Notifications
```
Type: MEETING_SCHEDULED
Route: All meeting attendees
Badge: Blue (b-ack)
Trigger: When meeting is recorded/scheduled
Recipients: Based on meeting type and attendees list
```

---

## 3. Routing Logic Flow

### Task Assignment Flow
```
1. Task Created → Check Assignee
2. Create TASK_ASSIGNED notification
3. Route to assignee email
4. Log to audit trail
5. Display in Email Notifications tab
```

### Escalation Flow
```
1. Daily Check (06:00) → Identify Overdue Tasks
2. Calculate Days Overdue
3. If 0-2 days → Send OVERDUE notification to assignee
4. If 3-7 days → Send ESCALATION (L1) to Director General
5. If 8+ days → Send ESCALATION (L2) to Minister
6. Log escalation to audit trail
7. Update task escalation status
```

### Meeting Flow
```
1. Meeting Recorded → Extract Attendees
2. Create MEETING_SCHEDULED notification
3. Route to all attendees
4. Include meeting details in email body
5. Log to audit trail
```

---

## 4. Data Flow Architecture

```
┌─────────────────────┐
│   Task Action       │
│   (Create/Update)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ sendEmailNotification()
│  - Determine type   │
│  - Get recipient    │
│  - Create notification object
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ saveEmailNotifications()
│  - Get existing notifications
│  - Add new to array │
│  - Limit to 100     │
│  - Save to MALFB_DATA
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   MALFB_DATA.set()  │
│  - Store in localStorage
│  - Trigger sync event
│  - Notify subscribers
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   MALFB_AUDIT.log() │
│  - Log notification │
│  - Track metadata   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   UI Update         │
│  - renderEmailLog() │
│  - Update count     │
└─────────────────────┘
```

---

## 5. Recipient Routing Map

### Department-Based Routing

```javascript
const RECIPIENT_ROUTING = {
  // Executive Level
  "Minister": {
    email: "minister@malfb.gov.vu",
    escalationLevel: 2,
    notificationPriority: "HIGH"
  },
  "Director General": {
    email: "dg@malfb.gov.vu",
    escalationLevel: 1,
    notificationPriority: "HIGH"
  },
  
  // Directors
  "Dir. Agriculture": {
    email: "dir.agriculture@malfb.gov.vu",
    department: "DARD",
    escalationLevel: 0,
    notificationPriority: "MEDIUM"
  },
  "Dir. Fisheries": {
    email: "dir.fisheries@malfb.gov.vu",
    department: "Fisheries",
    escalationLevel: 0,
    notificationPriority: "MEDIUM"
  },
  "Dir. Livestock": {
    email: "dir.livestock@malfb.gov.vu",
    department: "Livestock",
    escalationLevel: 0,
    notificationPriority: "MEDIUM"
  },
  "Dir. Biosecurity": {
    email: "dir.biosecurity@malfb.gov.vu",
    department: "Biosecurity",
    escalationLevel: 0,
    notificationPriority: "MEDIUM"
  },
  
  // Support Staff
  "1st PA (Minister)": {
    email: "pa.minister@malfb.gov.vu",
    department: "Executive",
    escalationLevel: 0,
    notificationPriority: "LOW"
  }
};
```

---

## 6. Filter Configuration

### HTML Filter Element
```html
<select id="emailTypeFilter" onchange="filterEmailLog()">
  <option value="">All Types</option>
  <option value="TASK_ASSIGNED">Task Assigned</option>
  <option value="OVERDUE">Overdue</option>
  <option value="ESCALATION">Escalation</option>
  <option value="REMINDER">Reminder</option>
  <option value="STATUS">Status Update</option>
</select>
```

### Filter Function Logic
```javascript
function filterEmailLog() {
  const filterValue = document.getElementById('emailTypeFilter').value;
  const allEmails = getEmailNotifications();
  
  // Filter based on type (supports partial matching)
  const filtered = filterValue 
    ? allEmails.filter(e => e.type.includes(filterValue))
    : allEmails;
  
  // Render filtered results
  renderFilteredEmails(filtered);
  
  // Update count display
  updateEmailCountDisplay(filtered.length, filterValue);
}
```

---

## 7. Storage Configuration

### LocalStorage Key Structure
```javascript
// Primary storage key
const STORAGE_KEY = 'malfb_executive_todo_data';

// Data structure
{
  "data": {
    "emailNotifications": [
      {
        "id": "EMAIL-1715775120000",
        "time": "15 May 08:32",
        "type": "TASK_ASSIGNED",
        "type_class": "b-ack",
        "recipient": "Dir. Agriculture",
        "task": "TASK-2026-042-015",
        "status": "Delivered",
        "sentBy": "DG Office",
        "sentAt": "2025-05-15T08:32:00Z",
        "additionalInfo": {
          "assignedBy": "Director General",
          "priority": "High"
        }
      }
      // ... more notifications
    ],
    "meetings": [ /* meeting data */ ]
  },
  "lastModified": "2025-05-15T08:32:00Z",
  "modifiedBy": "admin@malfb.gov.vu"
}
```

### MALFB_DATA Integration
```javascript
// Get data
const executiveTodoData = window.MALFB_DATA.get(
  window.MALFB_DATA.KEYS.EXECUTIVE_TODO
);

// Set data
window.MALFB_DATA.set(
  window.MALFB_DATA.KEYS.EXECUTIVE_TODO,
  { emailNotifications: [...], meetings: [...] },
  {
    module: 'MALFB Executive Todo',
    action: 'notifications_updated'
  }
);
```

---

## 8. Integration Points

### A. Task Management Integration
When tasks are created or updated:

```javascript
// Example: Task assignment
function assignTaskToUser(taskId, assignee) {
  // ... task assignment logic ...
  
  // Send notification
  sendEmailNotification(
    'TASK_ASSIGNED',
    assignee,
    taskId,
    { assignedBy: getCurrentUser() }
  );
}
```

### B. Escalation System Integration
Automated escalation based on overdue duration:

```javascript
// Example: Daily escalation check (run at 06:00)
function checkAndEscalateTasks() {
  const overdueTasks = getOverdueTasks();
  
  overdueTasks.forEach(task => {
    const daysOverdue = calculateDaysOverdue(task);
    
    if (daysOverdue >= 8) {
      // Level 2 Escalation to Minister
      sendEmailNotification(
        'ESCALATION (L2)',
        'Minister',
        task.id,
        { daysOverdue, escalatedFrom: 'Director General' }
      );
    } else if (daysOverdue >= 3) {
      // Level 1 Escalation to DG
      sendEmailNotification(
        'ESCALATION (L1)',
        'Director General',
        task.id,
        { daysOverdue, originalAssignee: task.assignee }
      );
    } else {
      // Overdue notification to assignee
      sendEmailNotification(
        'OVERDUE',
        task.assignee,
        task.id,
        { daysOverdue }
      );
    }
  });
}
```

### C. Meeting System Integration
When meetings are recorded:

```javascript
// Example: Meeting recording triggers notification
function saveMeeting() {
  // ... meeting save logic ...
  
  // Send meeting notification to attendees
  const attendees = extractAttendees(meetingData);
  attendees.forEach(attendee => {
    sendEmailNotification(
      'MEETING_SCHEDULED',
      attendee,
      null,  // No task ID
      {
        meetingTitle: meetingData.title,
        meetingDate: meetingData.date,
        location: meetingData.location
      }
    );
  });
}
```

---

## 9. URL Routing & Access

### Production URL
```
https://malfintergratedims.innovatelhubltd.com/malfb-executive-todo.html
```

### Tab Navigation
```
Base URL + tab parameter:
- Overview:           ?tab=overview (default)
- Email Notifications: ?tab=email-log
- All Tasks:          ?tab=all-tasks
- My Tasks:           ?tab=my-tasks
- Meetings:           ?tab=meetings
```

### Deep Linking Example
```
https://malfintergratedims.innovatelhubltd.com/malfb-executive-todo.html?tab=email-log&filter=ESCALATION
```

---

## 10. Security & Authentication

### Auth Guard Integration
```javascript
// Enforced by auth-guard.js
if (!isAuthenticated()) {
  redirectTo('/login.html');
}
```

### User Role Checks
```javascript
// Only show certain notifications based on user role
function filterNotificationsByRole(notifications, userRole) {
  if (userRole === 'MINISTER') {
    return notifications; // See all
  } else if (userRole === 'DIRECTOR_GENERAL') {
    return notifications.filter(n => 
      n.recipient === 'Director General' || 
      n.type.includes('ESCALATION')
    );
  } else {
    return notifications.filter(n => 
      n.recipient === getCurrentUserName()
    );
  }
}
```

---

## 11. Configuration Files Summary

### Modified Files
1. **malfb-executive-todo.html** - Added filter dropdown with `onchange="filterEmailLog()"`
2. **malfb-executive-todo.js** - Added notification functions (getEmailNotifications, saveEmailNotifications, filterEmailLog, sendEmailNotification, initializeEmailNotifications)
3. **routes.js** - Contains MALFB_EXECUTIVE_TODO route configuration (already configured)

### Dependencies
- **data-sync.js** - Provides MALFB_DATA for persistence
- **auth-guard.js** - Handles authentication checks
- **audit-logger.js** - Provides MALFB_AUDIT for logging

---

## 12. Testing the Configuration

### Test Email Notification Send
Open browser console on the executive todo page:

```javascript
// Test sending a notification
sendEmailNotification(
  'TASK_ASSIGNED',
  'Dir. Agriculture',
  'TASK-TEST-001',
  { testMode: true }
);

// Verify it appears in storage
console.log(getEmailNotifications());

// Test filtering
document.getElementById('emailTypeFilter').value = 'TASK_ASSIGNED';
filterEmailLog();
```

### Test Filter Functionality
1. Navigate to Email Notifications tab
2. Select different filter options
3. Verify count display updates
4. Verify only matching notifications show

### Test Storage Persistence
1. Send several test notifications
2. Reload the page
3. Verify notifications persist
4. Check localStorage: `localStorage.getItem('malfb_executive_todo_data')`

---

## 13. Troubleshooting

### Notifications Not Showing
```javascript
// Debug checklist:
1. Check if MALFB_DATA is loaded: console.log(window.MALFB_DATA)
2. Check storage: console.log(getEmailNotifications())
3. Check for errors: Open browser console
4. Verify data-sync.js loaded before executive-todo.js
```

### Filter Not Working
```javascript
// Debug steps:
1. Verify dropdown has id: document.getElementById('emailTypeFilter')
2. Check onchange fires: Add console.log in filterEmailLog()
3. Verify filter value: console.log(filterValue)
```

### Storage Not Persisting
```javascript
// Debug steps:
1. Check localStorage quota: console.log(navigator.storage.estimate())
2. Verify MALFB_DATA.set() executes: Add console.log
3. Check browser storage settings (disable private mode)
```

---

## Summary

The email notification system is now fully configured and wired with:

✅ **Routing Configuration** - Executive todo route properly configured in routes.js
✅ **Email Type Filtering** - Dropdown filter with real-time filtering
✅ **Data Persistence** - LocalStorage via MALFB_DATA sync system
✅ **Notification Sending** - sendEmailNotification() function for creating notifications
✅ **Audit Logging** - All notifications logged to audit trail
✅ **Escalation Routes** - L1 (DG) and L2 (Minister) escalation paths
✅ **Integration Ready** - Functions ready to integrate with task lifecycle events

**Access the system at:** `https://malfintergratedims.innovatelhubltd.com/malfb-executive-todo.html`
