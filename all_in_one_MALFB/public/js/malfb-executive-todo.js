// MALFB Executive Todo Dashboard - JavaScript Functions
const tasks = [
  { id: "TASK-2026-042-001", desc: "Prepare Q2 agricultural extension budget breakdown for Ministry of Finance", officer: "Dir. Agriculture", dept: "Agriculture", deadline: "2026-04-30", status: "OVERDUE", priority: "CRITICAL", daysAssigned: 9, daysAck: null, daysComplete: null, daysOverdue: 9, escalation: 2 },
  { id: "TASK-2026-042-002", desc: "Submit fisheries licensing compliance report to Regulatory Authority", officer: "Dir. Fisheries", dept: "Fisheries", deadline: "2026-05-03", status: "OVERDUE", priority: "HIGH", daysAssigned: 7, daysAck: 2, daysComplete: null, daysOverdue: 5, escalation: 1 },
  { id: "TASK-2026-041-003", desc: "Finalise forestry permit audit findings and submit recommendations", officer: "Dir. Forestry", dept: "Forestry", deadline: "2026-05-04", status: "OVERDUE", priority: "HIGH", daysAssigned: 8, daysAck: 3, daysComplete: null, daysOverdue: 4, escalation: 1 },
  { id: "TASK-2026-042-003", desc: "Coordinate stakeholder consultations for new biosecurity protocols", officer: "Dir. Biosecurity", dept: "Biosecurity", deadline: "2026-05-15", status: "IN_PROGRESS", priority: "HIGH", daysAssigned: 3, daysAck: 1, daysComplete: null, daysOverdue: 0, escalation: 0 },
  { id: "TASK-2026-041-005", desc: "Submit draft livestock vaccination campaign plan for DG review", officer: "Dir. Livestock", dept: "Livestock", deadline: "2026-05-18", status: "ACKNOWLEDGED", priority: "MEDIUM", daysAssigned: 2, daysAck: 2, daysComplete: null, daysOverdue: 0, escalation: 0 },
  { id: "TASK-2026-040-002", desc: "Prepare monthly NFI inventory reconciliation report", officer: "EO (Admin)", dept: "Administration", deadline: "2026-05-20", status: "PENDING", priority: "MEDIUM", daysAssigned: 1, daysAck: null, daysComplete: null, daysOverdue: 0, escalation: 0 },
  { id: "TASK-2026-039-001", desc: "Organise Q2 ministerial briefing documentation and presentation slides", officer: "1st PA (Minister)", dept: "Minister Office", deadline: "2026-05-20", status: "IN_PROGRESS", priority: "HIGH", daysAssigned: 4, daysAck: 1, daysComplete: null, daysOverdue: 0, escalation: 0 },
  { id: "TASK-2026-038-004", desc: "Complete staff performance appraisal consolidation across all departments", officer: "HR Director", dept: "Human Resources", deadline: "2026-05-25", status: "PENDING", priority: "LOW", daysAssigned: 1, daysAck: null, daysComplete: null, daysOverdue: 0, escalation: 0 },
];

const meetings = [
  { date: "2026-04-28", title: "DG Weekly Directors Meeting", chair: "Director General", type: "DG", decisions: 4, openTasks: 6 },
  { date: "2026-05-01", title: "Ministerial Policy Review — Biosecurity Act", chair: "Minister", type: "MINISTERIAL", decisions: 3, openTasks: 2 },
  { date: "2026-05-05", title: "Emergency Response Planning Committee", chair: "Director General", type: "EMERGENCY", decisions: 5, openTasks: 4 },
  { date: "2026-05-08", title: "Finance & Procurement Sub-Committee", chair: "DG/Finance", type: "EXECUTIVE", decisions: 2, openTasks: 2 },
  { date: "2026-05-12", title: "Executive Management Committee", chair: "Director General", type: "EXECUTIVE", decisions: 6, openTasks: 5 },
];

const officers = [
  { name: "Dir. Agriculture", dept: "Agriculture", assigned: 8, complete: 4, overdue: 2, rate: 50, ack: 3.2, avgComplete: 8.4, escalated: 2 },
  { name: "Dir. Fisheries", dept: "Fisheries", assigned: 6, complete: 4, overdue: 1, rate: 67, ack: 2.1, avgComplete: 5.8, escalated: 1 },
  { name: "Dir. Forestry", dept: "Forestry", assigned: 5, complete: 3, overdue: 1, rate: 60, ack: 2.8, avgComplete: 6.1, escalated: 1 },
  { name: "Dir. Biosecurity", dept: "Biosecurity", assigned: 4, complete: 3, overdue: 0, rate: 75, ack: 1.2, avgComplete: 4.2, escalated: 0 },
  { name: "Dir. Livestock", dept: "Livestock", assigned: 3, complete: 2, overdue: 0, rate: 67, ack: 1.9, avgComplete: 4.8, escalated: 0 },
  { name: "EO (Admin)", dept: "Administration", assigned: 3, complete: 2, overdue: 0, rate: 67, ack: 0.8, avgComplete: 3.1, escalated: 0 },
  { name: "1st PA (Minister)", dept: "Minister Office", assigned: 2, complete: 1, overdue: 0, rate: 50, ack: 1.0, avgComplete: 5.2, escalated: 0 },
];

const emails = [
  { time: "12 May 08:31", type: "TASK_ASSIGNED", type_class: "b-ack", recipient: "Dir. Agriculture", task: "TASK-2026-042-001", status: "Delivered" },
  { time: "12 May 08:31", type: "TASK_ASSIGNED", type_class: "b-ack", recipient: "Dir. Fisheries", task: "TASK-2026-042-002", status: "Delivered" },
  { time: "12 May 06:00", type: "ESCALATION (L2)", type_class: "b-critical", recipient: "Minister", task: "TASK-2026-042-001", status: "Delivered" },
  { time: "12 May 06:00", type: "OVERDUE", type_class: "b-overdue", recipient: "Dir. Agriculture", task: "TASK-2026-042-001", status: "Delivered" },
  { time: "12 May 06:00", type: "ESCALATION (L1)", type_class: "b-high", recipient: "Director General", task: "TASK-2026-042-002", status: "Delivered" },
  { time: "11 May 06:00", type: "OVERDUE", type_class: "b-overdue", recipient: "Dir. Fisheries", task: "TASK-2026-042-002", status: "Delivered" },
  { time: "11 May 06:00", type: "REMINDER (1 day)", type_class: "b-pending", recipient: "Dir. Biosecurity", task: "TASK-2026-042-003", status: "Delivered" },
  { time: "09 May 06:00", type: "REMINDER (3 day)", type_class: "b-ack", recipient: "Dir. Livestock", task: "TASK-2026-041-005", status: "Delivered" },
  { time: "09 May 08:15", type: "STATUS UPDATE", type_class: "b-progress", recipient: "Director General", task: "TASK-2026-041-003", status: "Delivered" },
  { time: "08 May 14:22", type: "TASK_ASSIGNED", type_class: "b-ack", recipient: "1st PA (Minister)", task: "TASK-2026-039-001", status: "Delivered" },
];

const roles = {
  secretary: { name: "Ms. Sarah Kalotiti", dept: "Executive Secretary — MALFB", myTasks: [tasks[5], tasks[4]], myOverdue: 0, myPending: 2 },
  eo: { name: "Mr. James Tambe", dept: "Executive Officer — MALFB", myTasks: [tasks[5], tasks[7]], myOverdue: 0, myPending: 2 },
  pa: { name: "Ms. Lena Vurobaravu", dept: "1st PA to Minister — MALFB", myTasks: [tasks[6], tasks[4]], myOverdue: 0, myPending: 2 },
  dg: { name: "Mr. Amos Sakal", dept: "Director General — MALFB", myTasks: tasks, myOverdue: 4, myPending: 5 },
};

const statusBadge = s => ({ OVERDUE: "b-overdue", PENDING: "b-pending", IN_PROGRESS: "b-progress", COMPLETED: "b-complete", ACKNOWLEDGED: "b-ack" }[s] || "b-pending");
const statusLabel = s => ({ OVERDUE: "Overdue", PENDING: "Pending", IN_PROGRESS: "In Progress", COMPLETED: "Completed", ACKNOWLEDGED: "Acknowledged" }[s] || s);
const prioBadge = p => ({ CRITICAL: "b-critical", HIGH: "b-high", MEDIUM: "b-medium", LOW: "b-low" }[p] || "b-medium");
const prioBar = p => ({ CRITICAL: "prio-critical", HIGH: "prio-high", MEDIUM: "prio-medium", LOW: "prio-low" }[p] || "prio-medium");
const daysChip = (d, over) => d === null ? "—" : over > 0 ? `<span class="days-chip days-red">${d}d</span>` : `<span class="days-chip days-green">${d}d</span>`;
const escBadge = l => l === 2 ? '<span class="badge b-critical">L2 — Minister</span>' : l === 1 ? '<span class="badge b-high">L1 — DG</span>' : '<span style="font-size:10px;color:var(--color-text-tertiary)">None</span>';

function renderTaskList() {
  document.getElementById("task-list").innerHTML = tasks.slice(0, 6).map(t => `
    <div class="task-row">
      <div class="prio-bar ${prioBar(t.priority)}"></div>
      <div class="task-info">
        <div class="task-num">${t.id}</div>
        <div class="task-desc">${t.desc}</div>
        <div class="task-meta">${t.officer} · Due ${t.deadline}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px">
        <span class="badge ${statusBadge(t.status)}">${statusLabel(t.status)}</span>
        ${t.daysOverdue > 0 ? `<span class="days-chip days-red">${t.daysOverdue}d over</span>` : ''}
      </div>
    </div>`).join("");
}

function renderAllTasks() {
  document.getElementById("all-tasks-list").innerHTML = tasks.map((t, i) => `
    <div style="padding:8px 14px;border-bottom:0.5px solid var(--color-border-tertiary);display:grid;grid-template-columns:70px 1.8fr 1.2fr 90px 80px 100px 80px;gap:8px;align-items:center">
      <span style="font-size:10px;font-family:var(--font-mono);color:var(--color-text-secondary)">${t.id.split("-").slice(-1)[0]}</span>
      <span style="font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.desc}</span>
      <div style="display:flex;align-items:center;gap:5px"><div class="avatar av-navy">${t.officer.split(" ").map(w => w[0]).join("").slice(0, 2)}</div><span style="font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.officer}</span></div>
      <span style="font-size:11px;color:${t.daysOverdue > 0 ? "#A32D2D" : "var(--color-text-primary)"}">${t.deadline.slice(5)}</span>
      <span class="badge ${prioBadge(t.priority)}">${t.priority}</span>
      <span class="badge ${statusBadge(t.status)}">${statusLabel(t.status)}</span>
      ${t.daysOverdue > 0 ? `<span class="days-chip days-red">${t.daysOverdue}d</span>` : `<span class="days-chip">${t.daysAssigned}d</span>`}
    </div>`).join("");
}

function renderMyTasks(role) {
  const r = roles[role];
  const tlist = r.myTasks.slice(0, 4);
  document.getElementById("my-tasks-list").innerHTML = tlist.map(t => `
    <div class="my-task-card mtc-${t.priority.toLowerCase()}">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:6px">
        <div>
          <div style="font-size:10px;font-family:var(--font-mono);color:var(--color-text-tertiary);margin-bottom:2px">${t.id}</div>
          <div style="font-size:12px;font-weight:500">${t.desc}</div>
          <div style="font-size:10px;color:var(--color-text-secondary);margin-top:2px">From: ${t.officer === "Dir. Agriculture" ? "EMC-2026-042" : "meeting"} · Priority: ${t.priority}</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
          <span class="badge ${statusBadge(t.status)}">${statusLabel(t.status)}</span>
          <span class="${t.daysOverdue > 0 ? "deadline-countdown dl-overdue" : t.daysAssigned <= 3 ? "deadline-countdown dl-soon" : "deadline-countdown dl-ok"}">${t.daysOverdue > 0 ? t.daysOverdue + "d overdue" : t.deadline}</span>
        </div>
      </div>
      <div style="margin-top:8px">
        <div style="font-size:10px;color:var(--color-text-secondary);margin-bottom:4px">Task progress</div>
        <div class="timeline">
          <div class="tl-step"><div class="tl-circle tl-done"><div class="tl-check"></div></div><div class="tl-label">Assigned</div></div>
          <div class="tl-line tl-line-done"></div>
          <div class="tl-step"><div class="tl-circle ${t.status != "PENDING" ? "tl-done" : "tl-pending"}">${t.status != "PENDING" ? '<div class="tl-check"></div>' : ''}</div><div class="tl-label">Acknowledged</div></div>
          <div class="tl-line ${t.status == "IN_PROGRESS" || t.status == "COMPLETED" ? "tl-line-done" : ""}"></div>
          <div class="tl-step"><div class="tl-circle ${t.status == "IN_PROGRESS" ? "tl-active" : t.status == "COMPLETED" ? "tl-done" : "tl-pending"}">${t.status == "IN_PROGRESS" ? '<div class="tl-dot"></div>' : t.status == "COMPLETED" ? '<div class="tl-check"></div>' : ''}</div><div class="tl-label">In Progress</div></div>
          <div class="tl-line ${t.status == "COMPLETED" ? "tl-line-done" : ""}"></div>
          <div class="tl-step"><div class="tl-circle ${t.status == "COMPLETED" ? "tl-done" : "tl-pending"}">${t.status == "COMPLETED" ? '<div class="tl-check"></div>' : ''}</div><div class="tl-label">Completed</div></div>
        </div>
      </div>
      ${t.status == "PENDING" || t.status == "ACKNOWLEDGED" || t.status == "IN_PROGRESS" ? `<div style="margin-top:8px;display:flex;gap:6px">
        <button class="btn-primary" style="font-size:10px;padding:4px 10px">${t.status == "PENDING" ? "Acknowledge" : t.status == "ACKNOWLEDGED" ? "Start task" : "Mark complete"}</button>
        <button class="btn-secondary" style="font-size:10px;padding:4px 10px">Add update</button>
      </div>` : ""}
    </div>`).join("");
}

function renderMeetings() {
  const typeClass = t => t == "MINISTERIAL" ? "b-critical" : t == "EMERGENCY" ? "b-overdue" : t == "DG" ? "b-ack" : t == "EXECUTIVE" ? "b-progress" : "b-medium";
  document.getElementById("meetings-list").innerHTML = meetings.map(m => `
    <div style="padding:8px 14px;border-bottom:0.5px solid var(--color-border-tertiary);display:grid;grid-template-columns:100px 1.8fr 0.9fr 0.8fr 0.7fr 0.7fr;gap:8px;align-items:center">
      <span style="font-size:11px;color:var(--color-text-secondary);font-family:var(--font-mono)">${m.date.slice(5)}</span>
      <span style="font-size:11px;font-weight:500">${m.title}</span>
      <span style="font-size:11px">${m.chair}</span>
      <span class="badge ${typeClass(m.type)}" style="font-size:9px">${m.type}</span>
      <span style="font-size:11px;text-align:center">${m.decisions}</span>
      <span style="font-size:11px;text-align:center;color:${m.openTasks > 3 ? "#A32D2D" : m.openTasks > 1 ? "#854F0B" : "#1A6B3C"}">${m.openTasks}</span>
    </div>`).join("");
}

function renderOverdue() {
  document.getElementById("overdue-list").innerHTML = tasks.filter(t => t.status == "OVERDUE").map(t => `
    <div style="padding:8px 14px;border-bottom:0.5px solid var(--color-border-tertiary);display:grid;grid-template-columns:70px 1.8fr 1.1fr 90px 80px 90px 80px;gap:8px;align-items:center">
      <span style="font-size:10px;font-family:var(--font-mono);color:#A32D2D">${t.id.split("-").slice(-1)[0]}</span>
      <span style="font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${t.desc}</span>
      <div style="display:flex;align-items:center;gap:5px"><div class="avatar av-red">${t.officer.split(" ").map(w => w[0]).join("").slice(0, 2)}</div><span style="font-size:11px">${t.officer}</span></div>
      <span style="font-size:11px;color:#A32D2D">${t.deadline.slice(5)}</span>
      <span class="days-chip days-red">${t.daysOverdue}d</span>
      <span>${escBadge(t.escalation)}</span>
      <span class="badge ${prioBadge(t.priority)}">${t.priority}</span>
    </div>`).join("");
}

function renderPerformance() {
  document.getElementById("performance-list").innerHTML = officers.map((o, i) => `
    <div style="padding:8px 14px;border-bottom:0.5px solid var(--color-border-tertiary);display:grid;grid-template-columns:1.6fr 0.6fr 0.6fr 0.6fr 0.8fr 0.9fr 0.9fr 0.7fr;gap:6px;align-items:center">
      <div style="display:flex;align-items:center;gap:6px">
        <div class="avatar ${["av-navy", "av-teal", "av-amber", "av-navy", "av-teal", "av-amber", "av-navy"][i]}">${o.name.split(" ").map(w => w[0]).join("").slice(0, 2)}</div>
        <div><div style="font-size:11px;font-weight:500">${o.name}</div><div style="font-size:10px;color:var(--color-text-secondary)">${o.dept}</div></div>
      </div>
      <span style="font-size:11px;text-align:center">${o.assigned}</span>
      <span style="font-size:11px;text-align:center;color:#1A6B3C">${o.complete}</span>
      <span style="font-size:11px;text-align:center;color:${o.overdue > 0 ? "#A32D2D" : "var(--color-text-primary)"}">${o.overdue}</span>
      <div><span style="font-size:11px;color:${o.rate >= 70 ? "#1A6B3C" : o.rate >= 50 ? "#854F0B" : "#A32D2D"};font-weight:500">${o.rate}%</span><div class="progress-bar" style="margin-top:3px"><div class="progress-fill" style="width:${o.rate}%;background:${o.rate >= 70 ? "#1A6B3C" : o.rate >= 50 ? "#D4A843" : "#C0392B"}"></div></div></div>
      <span class="days-chip ${o.ack > 3 ? "days-red" : o.ack > 1.5 ? "days-amber" : "days-green"}">${o.ack}d</span>
      <span class="days-chip ${o.avgComplete > 7 ? "days-red" : o.avgComplete > 4 ? "days-amber" : "days-green"}">${o.avgComplete}d</span>
      <span style="font-size:11px;text-align:center;color:${o.escalated > 0 ? "#A32D2D" : "var(--color-text-secondary)"}">${o.escalated}</span>
    </div>`).join("");
}

function renderEmailLog() {
  const allEmails = getEmailNotifications();
  document.getElementById("email-log-list").innerHTML = allEmails.map(e => `
    <div style="padding:8px 14px;border-bottom:0.5px solid var(--color-border-tertiary);display:grid;grid-template-columns:110px 1.5fr 1.2fr 1.1fr 80px;gap:8px;align-items:center">
      <span style="font-size:10px;font-family:var(--font-mono);color:var(--color-text-secondary)">${e.time}</span>
      <span class="badge ${e.type_class}" style="font-size:9px;width:fit-content">${e.type}</span>
      <span style="font-size:11px">${e.recipient}</span>
      <span style="font-size:10px;font-family:var(--font-mono);color:var(--color-text-secondary)">${e.task}</span>
      <span class="badge b-complete" style="font-size:9px">${e.status}</span>
    </div>`).join("");

  // Update count display
  updateEmailCountDisplay(allEmails.length);
}

/**
 * Get email notifications from localStorage or default array
 */
function getEmailNotifications() {
  if (window.MALFB_DATA && window.MALFB_DATA.KEYS) {
    try {
      const executiveTodoData = window.MALFB_DATA.get(window.MALFB_DATA.KEYS.EXECUTIVE_TODO);
      if (executiveTodoData && executiveTodoData.data && executiveTodoData.data.emailNotifications) {
        return executiveTodoData.data.emailNotifications;
      }
    } catch (e) {
      console.error('Failed to load email notifications:', e);
    }
  }
  return emails; // Return default emails if no saved data
}

/**
 * Save email notifications to localStorage
 */
function saveEmailNotifications(emailList) {
  if (window.MALFB_DATA && window.MALFB_DATA.KEYS) {
    try {
      const executiveTodoData = window.MALFB_DATA.get(window.MALFB_DATA.KEYS.EXECUTIVE_TODO) || { data: {} };
      if (!executiveTodoData.data) executiveTodoData.data = {};

      executiveTodoData.data.emailNotifications = emailList;

      window.MALFB_DATA.set(
        window.MALFB_DATA.KEYS.EXECUTIVE_TODO,
        executiveTodoData.data,
        {
          module: 'MALFB Executive Todo',
          action: 'notifications_updated'
        }
      );
    } catch (e) {
      console.error('Failed to save email notifications:', e);
    }
  }
}

/**
 * Filter email log by type
 */
function filterEmailLog() {
  const filterValue = document.getElementById('emailTypeFilter').value;
  const allEmails = getEmailNotifications();

  const filtered = filterValue
    ? allEmails.filter(e => e.type.includes(filterValue))
    : allEmails;

  document.getElementById("email-log-list").innerHTML = filtered.map(e => `
    <div style="padding:8px 14px;border-bottom:0.5px solid var(--color-border-tertiary);display:grid;grid-template-columns:110px 1.5fr 1.2fr 1.1fr 80px;gap:8px;align-items:center">
      <span style="font-size:10px;font-family:var(--font-mono);color:var(--color-text-secondary)">${e.time}</span>
      <span class="badge ${e.type_class}" style="font-size:9px;width:fit-content">${e.type}</span>
      <span style="font-size:11px">${e.recipient}</span>
      <span style="font-size:10px;font-family:var(--font-mono);color:var(--color-text-secondary)">${e.task}</span>
      <span class="badge b-complete" style="font-size:9px">${e.status}</span>
    </div>`).join("");

  updateEmailCountDisplay(filtered.length, filterValue);
}

/**
 * Update email count display
 */
function updateEmailCountDisplay(count, filter) {
  const display = document.getElementById('email-count-display');
  if (display) {
    const filterText = filter ? ' (' + filter + ')' : '';
    const days = 7; // Last 7 days
    display.textContent = count + ' notification' + (count !== 1 ? 's' : '') + ' sent in the last ' + days + ' days' + filterText;
  }
}

/**
 * Send email notification
 */
function sendEmailNotification(type, recipient, taskId, additionalInfo) {
  const now = new Date();
  const timeStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' +
    now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

  const typeClassMap = {
    'TASK_ASSIGNED': 'b-ack',
    'OVERDUE': 'b-overdue',
    'ESCALATION (L1)': 'b-high',
    'ESCALATION (L2)': 'b-critical',
    'REMINDER': 'b-pending',
    'STATUS UPDATE': 'b-progress',
    'MEETING_SCHEDULED': 'b-ack'
  };

  const notification = {
    id: 'EMAIL-' + Date.now(),
    time: timeStr,
    type: type,
    type_class: typeClassMap[type] || 'b-ack',
    recipient: recipient,
    task: taskId || '—',
    status: 'Delivered',
    sentBy: sessionStorage.getItem('userName') || 'System',
    sentAt: now.toISOString(),
    additionalInfo: additionalInfo || {}
  };

  // Get current emails and add new one
  const currentEmails = getEmailNotifications();
  currentEmails.unshift(notification); // Add to beginning

  // Keep only last 100 notifications
  if (currentEmails.length > 100) {
    currentEmails.splice(100);
  }

  // Save to localStorage
  saveEmailNotifications(currentEmails);

  // Log to audit trail
  if (window.MALFB_AUDIT) {
    window.MALFB_AUDIT.log('email_notification_sent', {
      description: 'Email notification sent: ' + type + ' to ' + recipient,
      module: 'Executive Todo',
      notificationType: type,
      recipient: recipient,
      taskId: taskId
    });
  }

  return notification;
}

const viewTitles = {
  dashboard: "Dashboard overview",
  "tasks-all": "All tasks",
  "my-tasks": "My tasks",
  meetings: "Meetings",
  overdue: "Overdue tasks",
  performance: "Officer performance",
  "email-log": "Email notification log",
  "new-task": "Create new task",
};

let currentRole = "secretary";

function switchView(v) {
  document.querySelectorAll(".view").forEach(el => el.classList.remove("active"));
  document.getElementById("view-" + v).classList.add("active");
  document.querySelectorAll(".sb-item").forEach(el => {
    el.classList.toggle("active", el.dataset.view === v);
  });
  document.getElementById("topbar-title").textContent = viewTitles[v] || v;
}

function switchRole(role) {
  currentRole = role;
  document.querySelectorAll(".role-btn").forEach(b => b.classList.remove("active"));
  event.target.classList.add("active");
  const r = roles[role];
  document.getElementById("sb-role-name").textContent = r.name;
  document.getElementById("sb-role-dept").textContent = r.dept;
  const isDG = role === "dg";
  document.getElementById("kpi-active").textContent = isDG ? "12" : "3";
  document.getElementById("kpi-overdue").textContent = isDG ? "4" : "0";
  document.getElementById("kpi-overdue-sub").textContent = isDG ? "2 escalated to DG" : "No overdue tasks";
  document.getElementById("kpi-week").textContent = isDG ? "5" : "2";
  document.getElementById("kpi-done").textContent = isDG ? "18" : "5";
  document.getElementById("kpi-done-sub").textContent = isDG ? "Avg 4.2 days to complete" : "Avg 3.1 days";
  document.getElementById("my-tasks-count").textContent = isDG ? "12" : role === "pa" ? "2" : "3";
  document.getElementById("my-overdue").textContent = isDG ? "4" : "0";
  document.getElementById("my-pending").textContent = isDG ? "5" : "2";
  document.getElementById("overdue-alert").style.display = isDG ? "flex" : "none";
  document.getElementById("nav-all-tasks").style.display = (isDG || role === "secretary") ? "flex" : "none";
  renderMyTasks(role);
}

// Initialize dashboard on page load
document.addEventListener("DOMContentLoaded", function () {
  // Load meetings from localStorage if available
  loadMeetingsFromStorage();

  // Initialize email notifications storage
  initializeEmailNotifications();

  renderTaskList();
  renderAllTasks();
  renderMyTasks("secretary");
  renderMeetings();
  renderOverdue();
  renderPerformance();
  renderEmailLog();

  // Set default meeting date to today
  const today = new Date().toISOString().split('T')[0];
  if (document.getElementById('meetingDate')) {
    document.getElementById('meetingDate').value = today;
  }
});

// ═══ MEETING DATA MANAGEMENT ═══════════════════════════════════════════════

/**
 * Load meetings from localStorage
 */
function loadMeetingsFromStorage() {
  if (window.MALFB_DATA && window.MALFB_DATA.KEYS) {
    try {
      const executiveTodoData = window.MALFB_DATA.get(window.MALFB_DATA.KEYS.EXECUTIVE_TODO);
      if (executiveTodoData && executiveTodoData.data && executiveTodoData.data.meetings) {
        // Merge saved meetings with default meetings
        const savedMeetings = executiveTodoData.data.meetings;
        // Replace the meetings array with saved data
        meetings.length = 0; // Clear array
        meetings.push(...savedMeetings);
      }
    } catch (e) {
      console.error('Failed to load meetings from storage:', e);
    }
  }
}

/**
 * Initialize email notifications in storage if not present
 */
function initializeEmailNotifications() {
  if (window.MALFB_DATA && window.MALFB_DATA.KEYS) {
    try {
      const executiveTodoData = window.MALFB_DATA.get(window.MALFB_DATA.KEYS.EXECUTIVE_TODO);

      // If no email notifications are saved yet, save the default ones
      if (!executiveTodoData || !executiveTodoData.data || !executiveTodoData.data.emailNotifications) {
        saveEmailNotifications(emails);
        console.log('Initialized email notifications with default data');
      }
    } catch (e) {
      console.error('Failed to initialize email notifications:', e);
    }
  }
}

// ═══ END MEETING DATA MANAGEMENT ════════════════════════════════════════════

// ═══ MEETING MODAL FUNCTIONS ═══════════════════════════════════════════════

/**
 * Open the record meeting modal
 */
function openRecordMeetingModal() {
  const overlay = document.getElementById('meetingModalOverlay');
  const modal = document.getElementById('meetingModal');

  if (overlay && modal) {
    overlay.classList.add('active');
    modal.classList.add('active');

    // Reset form
    document.getElementById('recordMeetingForm').reset();
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('meetingDate').value = today;
  }
}

/**
 * Close the record meeting modal
 */
function closeRecordMeetingModal() {
  const overlay = document.getElementById('meetingModalOverlay');
  const modal = document.getElementById('meetingModal');

  if (overlay && modal) {
    overlay.classList.remove('active');
    modal.classList.remove('active');
  }
}

/**
 * Save the meeting data
 */
function saveMeeting() {
  // Get form values
  const title = document.getElementById('meetingTitle').value.trim();
  const date = document.getElementById('meetingDate').value;
  const time = document.getElementById('meetingTime').value;
  const chair = document.getElementById('meetingChair').value;
  const type = document.getElementById('meetingType').value;
  const location = document.getElementById('meetingLocation').value.trim();
  const decisions = parseInt(document.getElementById('meetingDecisions').value) || 0;
  const tasks = parseInt(document.getElementById('meetingTasks').value) || 0;
  const notes = document.getElementById('meetingNotes').value.trim();

  // Validate required fields
  if (!title || !date || !chair || !type) {
    alert('Please fill in all required fields (marked with *)');
    return;
  }

  // Create meeting object
  const newMeeting = {
    id: 'MEETING-' + Date.now(),
    date: date,
    time: time,
    title: title,
    chair: chair,
    type: type,
    location: location,
    decisions: decisions,
    openTasks: tasks,
    notes: notes,
    recordedBy: sessionStorage.getItem('userName') || 'System',
    recordedAt: new Date().toISOString()
  };

  // Add to meetings array
  meetings.unshift(newMeeting);

  // Save to localStorage via MALFB_DATA
  if (window.MALFB_DATA) {
    try {
      const executiveTodoData = window.MALFB_DATA.get(window.MALFB_DATA.KEYS.EXECUTIVE_TODO) || { data: {} };
      if (!executiveTodoData.data) executiveTodoData.data = {};
      if (!executiveTodoData.data.meetings) executiveTodoData.data.meetings = [];

      executiveTodoData.data.meetings.unshift(newMeeting);

      window.MALFB_DATA.set(
        window.MALFB_DATA.KEYS.EXECUTIVE_TODO,
        executiveTodoData.data,
        {
          module: 'MALFB Executive Todo',
          action: 'meeting_recorded',
          description: 'Meeting recorded: ' + title
        }
      );

      // Log the activity
      if (window.MALFB_AUDIT) {
        window.MALFB_AUDIT.log('meeting_recorded', {
          description: 'Recorded meeting: ' + title,
          module: 'Executive Todo',
          meetingId: newMeeting.id,
          meetingTitle: title,
          meetingDate: date,
          meetingType: type
        });
      }
    } catch (e) {
      console.error('Failed to save meeting to data sync:', e);
    }
  }

  // Update the meetings count display
  const countDisplay = document.querySelector('#view-meetings div[style*="font-size:11px"]');
  if (countDisplay) {
    countDisplay.textContent = meetings.length + ' meetings recorded — April to May 2026';
  }

  // Re-render the meetings list
  renderMeetings();

  // Close modal
  closeRecordMeetingModal();

  // Show success message
  showToast('Meeting recorded successfully!', 'success');
}

/**
 * Show a toast notification
 */
function showToast(message, type) {
  // Create toast element
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: ${type === 'success' ? '#1A6B3C' : '#C0392B'};
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
    font-size: 13px;
    font-weight: 500;
    z-index: 10000;
    animation: slideInRight 0.3s ease;
  `;
  toast.textContent = message;

  document.body.appendChild(toast);

  // Remove after 3 seconds
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => document.body.removeChild(toast), 300);
  }, 3000);
}

// ═══ END MEETING MODAL FUNCTIONS ════════════════════════════════════════════

// ═══ SUB-ROUTER INTEGRATION ══════════════════════════════════════════════════

/**
 * navigateToView - Wrapper function for SubRouter integration
 * @param {string} viewName - The view to navigate to
 */
function navigateToView(viewName) {
  if (typeof window.SubRouter !== 'undefined') {
    window.SubRouter.navigate(viewName);
  } else {
    // Fallback to switchView if SubRouter isn't loaded
    switchView(viewName);
  }
}

/**
 * Initialize SubRouter with all routes
 */
document.addEventListener('DOMContentLoaded', function () {
  if (typeof window.SubRouter !== 'undefined') {
    // Register all routes
    const routes = {
      'dashboard': () => switchView('dashboard'),
      'meetings': () => switchView('meetings'),
      'tasks-all': () => switchView('tasks-all'),
      'my-tasks': () => switchView('my-tasks'),
      'overdue': () => switchView('overdue'),
      'performance': () => switchView('performance'),
      'email-log': () => switchView('email-log'),
      'new-task': () => switchView('new-task'),
      'record-meeting': () => switchView('meetings') // Navigate to meetings view for now
    };

    // Register each route with SubRouter
    Object.keys(routes).forEach(route => {
      try {
        window.SubRouter.register(route, routes[route]);
      } catch (e) {
        console.warn(`Failed to register route: ${route}`, e);
      }
    });

    // Handle initial route
    const initialHash = window.location.hash.slice(1);
    if (initialHash && routes[initialHash]) {
      routes[initialHash]();
    }
  }
});

// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Logout function
 */
function logout() {
  if (window.MALFB_AUTH && typeof window.MALFB_AUTH.logout === 'function') {
    window.MALFB_AUTH.logout();
  } else {
    // Clear session data
    sessionStorage.clear();
    window.location.href = '/login.html';
  }
}
