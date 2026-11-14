# MALFB Executive Todo - Email Notification System

## Overview
The email notification system provides automated notification tracking and routing for the MALFB Executive Todo dashboard.

## Features

### 1. Email Notification Types
The system supports the following notification types:

- **TASK_ASSIGNED** - New task assignments
- **OVERDUE** - Overdue task reminders
- **ESCALATION (L1)** - Level 1 escalations to Director General
- **ESCALATION (L2)** - Level 2 escalations to Minister
- **REMINDER** - Task deadline reminders (1 day, 3 day, etc.)
- **STATUS UPDATE** - Task status change notifications
- **MEETING_SCHEDULED** - Meeting invitations and updates

### 2. Data Persistence
- Email notifications are stored in `localStorage` via the `MALFB_DATA.KEYS.EXECUTIVE_TODO` key
- Automatically syncs with the centralized data management system
- Maintains up to 100 most recent notifications

### 3. Filtering
- Filter notifications by type using the dropdown in the Email Notifications tab
- Real-time count display shows filtered results
- Filter options: All, Task Assigned, Overdue, Escalation, Reminder, Status Update

### 4. Audit Logging
- All email notifications are logged to the audit trail
- Tracks sender, recipient, notification type, and timestamp
- Integrates with the System Admin Activity Logs

## Usage

### Sending Email Notifications

Use the `sendEmailNotification()` function to create and send notifications:

```javascript
// Example 1: Send a task assignment notification
sendEmailNotification(
  'TASK_ASSIGNED',              // Type
  'Dir. Agriculture',           // Recipient
  'TASK-2026-042-015',         // Task ID
  { assignedBy: 'DG Office' }  // Additional info (optional)
);

// Example 2: Send an overdue notification
sendEmailNotification(
  'OVERDUE',
  'Dir. Fisheries',
  'TASK-2026-041-008',
  { daysOverdue: 3 }
);

// Example 3: Send an escalation
sendEmailNotification(
  'ESCALATION (L1)',
  'Director General',
  'TASK-2026-042-003',
  { escalatedFrom: 'Dir. Livestock', reason: 'No response after 5 days' }
);

// Example 4: Send a meeting notification
sendEmailNotification(
  'MEETING_SCHEDULED',
  'All Directors',
  null,  // No task ID for meeting notifications
  { 
    meetingTitle: 'Weekly Executive Review',
    meetingDate: '2025-05-18',
    location: 'Board Room'
  }
);
```

### Filtering Email Notifications

The filter dropdown automatically filters displayed notifications:

```javascript
// Programmatically trigger filtering
document.getElementById('emailTypeFilter').value = 'TASK_ASSIGNED';
filterEmailLog();

// Reset filter to show all
document.getElementById('emailTypeFilter').value = '';
filterEmailLog();
```

### Getting Email Notifications

```javascript
// Get all email notifications from storage
const allEmails = getEmailNotifications();

// Get notifications filtered by type
const overdueEmails = allEmails.filter(e => e.type === 'OVERDUE');

// Get notifications for specific recipient
const dirAgEmails = allEmails.filter(e => e.recipient === 'Dir. Agriculture');
```

### Saving Email Notifications

```javascript
// Modify and save notifications
const emails = getEmailNotifications();

// Add a new notification manually
emails.unshift({
  id: 'EMAIL-' + Date.now(),
  time: '15 May 14:30',
  type: 'STATUS UPDATE',
  type_class: 'b-progress',
  recipient: 'Director General',
  task: 'TASK-2026-042-020',
  status: 'Delivered',
  sentBy: 'System',
  sentAt: new Date().toISOString(),
  additionalInfo: {}
});

// Save back to storage
saveEmailNotifications(emails);
```

## Integration with Task Management

### Automatic Notifications on Task Actions

You can integrate email notifications with task lifecycle events:

```javascript
// When a task is assigned
function assignTask(taskId, assignee, assignedBy) {
  // ... task assignment logic ...
  
  // Send notification
  sendEmailNotification(
    'TASK_ASSIGNED',
    assignee,
    taskId,
    { 
      assignedBy: assignedBy,
      priority: task.priority,
      dueDate: task.dueDate
    }
  );
}

// When a task becomes overdue
function checkOverdueTasks() {
  const overdueTasks = tasks.filter(t => isOverdue(t) && !t.completedAt);
  
  overdueTasks.forEach(task => {
    sendEmailNotification(
      'OVERDUE',
      task.assignee,
      task.id,
      { 
        daysOverdue: calculateDaysOverdue(task),
        originalDueDate: task.dueDate
      }
    );
  });
}

// When a task is escalated
function escalateTask(taskId, escalationLevel, recipient, reason) {
  const escalationType = escalationLevel === 1 
    ? 'ESCALATION (L1)' 
    : 'ESCALATION (L2)';
  
  sendEmailNotification(
    escalationType,
    recipient,
    taskId,
    { 
      escalationLevel: escalationLevel,
      reason: reason,
      originalAssignee: task.assignee
    }
  );
}
```

## Routing Configuration

The email notification system is integrated with the centralized routing system in `/js/routes.js`:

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

Access URL: `https://malfintergratedims.innovatelhubltd.com/malfb-executive-todo.html`

## Data Structure

### Email Notification Object

```javascript
{
  id: 'EMAIL-1234567890',           // Unique identifier
  time: '12 May 08:31',             // Display time string
  type: 'TASK_ASSIGNED',            // Notification type
  type_class: 'b-ack',              // CSS class for badge
  recipient: 'Dir. Agriculture',    // Recipient name
  task: 'TASK-2026-042-001',        // Associated task ID (or '—' if none)
  status: 'Delivered',              // Delivery status
  sentBy: 'System',                 // Sender name
  sentAt: '2025-05-12T08:31:00Z',  // ISO timestamp
  additionalInfo: {}                // Extra metadata
}
```

### Type-to-Class Mapping

```javascript
{
  'TASK_ASSIGNED': 'b-ack',         // Blue badge
  'OVERDUE': 'b-overdue',           // Red badge
  'ESCALATION (L1)': 'b-high',      // Orange badge
  'ESCALATION (L2)': 'b-critical',  // Dark red badge
  'REMINDER': 'b-pending',          // Yellow badge
  'STATUS UPDATE': 'b-progress',    // Light blue badge
  'MEETING_SCHEDULED': 'b-ack'      // Blue badge
}
```

## Storage Keys

The email notification system uses the following storage structure:

```javascript
// LocalStorage key structure
{
  "malfb_executive_todo_data": {
    "data": {
      "emailNotifications": [ /* array of notification objects */ ],
      "meetings": [ /* array of meeting objects */ ]
    },
    "lastModified": "2025-05-15T10:30:00Z",
    "modifiedBy": "admin@malfb.gov.vu"
  }
}
```

## API Reference

### Functions

#### `getEmailNotifications()`
Returns all email notifications from storage or defaults.

**Returns:** `Array<EmailNotification>`

#### `saveEmailNotifications(emailList)`
Saves email notifications to localStorage via MALFB_DATA.

**Parameters:**
- `emailList` (Array): Array of email notification objects

**Returns:** `void`

#### `filterEmailLog()`
Filters the email log based on the selected type in the dropdown.

**Returns:** `void`

#### `updateEmailCountDisplay(count, filter)`
Updates the notification count display text.

**Parameters:**
- `count` (number): Number of notifications to display
- `filter` (string, optional): Current filter type

**Returns:** `void`

#### `sendEmailNotification(type, recipient, taskId, additionalInfo)`
Creates and sends a new email notification.

**Parameters:**
- `type` (string): Notification type (see supported types above)
- `recipient` (string): Recipient name or department
- `taskId` (string, optional): Associated task ID
- `additionalInfo` (object, optional): Additional metadata

**Returns:** `EmailNotification` - The created notification object

#### `initializeEmailNotifications()`
Initializes email notifications storage with default data on first load.

**Returns:** `void`

## Event Listeners

The system automatically refreshes when:
- Page loads (DOMContentLoaded)
- Data sync updates occur (MALFB_DATA.notify())
- Filter dropdown changes (onchange event)

## Best Practices

1. **Always provide recipient information** - Use actual names or department titles
2. **Include task IDs when applicable** - Links notifications to specific tasks
3. **Use additionalInfo for context** - Store extra details for audit purposes
4. **Limit notification frequency** - Avoid spamming recipients with redundant notifications
5. **Clean up old notifications** - The system automatically keeps only the last 100
6. **Log all manual actions** - Use MALFB_AUDIT.log() for manual notification sends

## Troubleshooting

### Notifications not appearing
- Check browser console for storage errors
- Verify MALFB_DATA is initialized
- Ensure data-sync.js is loaded before malfb-executive-todo.js

### Filter not working
- Verify `id="emailTypeFilter"` exists on the dropdown
- Check that `filterEmailLog()` is called on change
- Inspect console for JavaScript errors

### Notifications not persisting
- Check localStorage quota (should have space)
- Verify MALFB_DATA.set() is executing
- Check browser's storage settings (not in private mode)

## Future Enhancements

Planned features:
- Real email sending via backend API
- Read/unread status tracking
- Notification preferences per user
- Bulk notification actions
- Export notification history
- Integration with external calendar systems for meeting notifications
