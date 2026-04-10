# MALFB Integrated Information Management System

**User Manual**

Ministry of Agriculture, Livestock, Forestry and Biosecurity (MALFB)

Document version: 1.1 · April 2026

This manual describes the web modules delivered in the `public` application: login, main dashboard, and specialised trackers. **Figures** are embedded in the PDF: either **live screenshots** of the training UI (after running the capture script below) or **branded placeholders** until you replace them. Screens and labels may vary slightly by deployment. For technical deployment, see your system administrator.

---

## 1. Introduction

### 1.1 Purpose

The MALFB IMS brings together project tracking, procurement, supply chain (NFI), annual business plan performance, executive actions, farm-to-institution food supply (FPIFSTS), and trade information (Trade IMS) in one browser-based suite.

### 1.2 Supported browsers

Use a current version of Chrome, Edge, or Firefox. JavaScript must be enabled.

### 1.3 Authentication

- Open `login.html`, enter your **email** and **password** assigned by the System Administrator.
- After sign-in you are redirected to **My Dashboard** (`dashboard.html`).
- Sessions expire after a period of inactivity; sign in again if prompted.
- Use **Logout** to clear your session on shared computers.

![Sign-in page — email, password, and ministry branding](manual-figures/01-login.png)

---

## 2. Roles and access

### 2.1 How access works

- Your **role** (e.g. Director General, Department Director) and **department** are stored with your user profile.
- **Module tiles** on the dashboard only appear for modules you are allowed to use.
- Some modules further **filter data by department** (notably the Annual Business Plan Tracker).

### 2.2 Typical roles

| Role | Typical access |
|------|----------------|
| System Administrator | All modules; user and permission management via Admin Panel |
| Minister | All modules (often view-oriented; enforced in the client where configured) |
| Director General | All modules |
| Department Director | Broad departmental suite (projects, ABP, procurement, NFI, trade, executive todo as provisioned) |
| Project Manager | Usually Project Management |
| Procurement Officer | Procurement |
| Warehouse Officer | NFI Management System |
| M&E Officer | Annual Business Plan Tracker |
| Institution Officer | Mix of FPIFSTS, ABP, procurement, projects, trade as provisioned |
| General User | Subset such as Project Management and NFI |

Exact permissions are defined in the user registry (admin-managed). If a module is missing from your dashboard, request access from ICT or the System Administrator.

### 2.3 Annual Business Plan — ministry vs department view

- **System Administrator**, **Minister**, and **Director General** see the **full** ministry business plan (all departments, strategic programs, consolidated reports).
- Other users normally see **only their programme department** (dashboard filters, department tabs, and reports scoped accordingly). Users without a mapped department see a warning and limited screens until their profile is corrected.

---

## 3. Main dashboard (`dashboard.html`)

After login, **My Dashboard** lists **module cards** you may open.

- Each card links to the module home page.
- Use **All Modules** or the grid to navigate; use **Logout** to exit.
- Department branding in the header reflects your organisational assignment where configured.

![My Dashboard — module cards available to your account](manual-figures/02-dashboard.png)

---

## 4. Project Management Information System (`project-management.html`)

**Purpose:** PMU-style views for GIP and related project registers (PMIS).

**Navigation**

- **Home** — category overview, charts, budget summary.
- **GIP Projects** — department-level drill-down (Agriculture, Livestock, Forestry, Biosecurity) and project lists.
- **External Ministry / SOE / In-Kind** — dedicated registers (tables) for each category.
- **Portfolio Reports & Exports** — report cards (demo PDF/CSV actions where implemented).
- **Administration** — add project / users (demo forms).

**URLs (hash routes)**

Examples: `#home`, `#gip-projects`, `#external-ministry`, `#soe-projects`, `#in-kind-partnerships`, `#portfolio-reports`, `#admin`.

![Project Management — home overview and navigation](manual-figures/03-project-management.png)

---

## 5. Annual Business Plan Tracker (`annual-business-plan.html`)

**Purpose:** FY performance — dashboard KPIs, strategic programs, department KPI tables, quarterly **Update Progress** entry, and **Reports**.

**Top navigation / sidebar**

- **Dashboard** — summary KPIs, strategic objective progress, department table, sub-program tracker.
- **Programs** — strategic program cards (ministry-wide; hidden for department-scoped users).
- **Departments** — sub-program KPI tracker by department tab.
- **Update Progress** — quarterly KPI and budget expenditure fields (demo calculations).
- **Reports** — ministry report banner, consolidated table, templates (ministry sections hidden when scoped to one department).
- **Settings** — reporting calendar and user list (demo).

**URLs (hash routes)**

Examples: `#dashboard`, `#programs`, `#departments`, `#entry`, `#reports`, `#subprograms` (scrolls to sub-program tracker on dashboard). Aliases include `#performance-dashboard`, `#strategic-programs`, `#department-performance`, `#data-entry`, `#pmis-data-entry`.

![Annual Business Plan Tracker — performance dashboard sample view](manual-figures/04-annual-business-plan.png)

---

## 6. FPIFSTS — Farm-to-Public Institution Food Supply (`fsi.html`)

**Purpose:** Track institutions, farmers, purchases, prices, nutrition, forecasting, local sourcing, and related registers.

Use the module sidebar and in-page tabs. Hash routes are configured for deep links (e.g. institutions, farmers, record purchase) as implemented in your build.

![FPIFSTS — farm-to-institution module layout](manual-figures/05-fpifsts.png)

---

## 7. MALFB Trade IMS (`MALFB_Trade_IMS.html`)

**Purpose:** Trade-focused dashboards — exports, imports, production vs demand, intelligence, substitution, food import monitoring, VBS-style indicators, reports with CSV/print helpers.

Navigation uses hash routes aligned with `routes.js` (e.g. overview, exports, imports). Use export buttons where present for demo CSV or print.

![MALFB Trade IMS — trade dashboards and indicators](manual-figures/06-trade-ims.png)

---

## 8. Procurement (`procurement.html`)

**Purpose:** Procurement workflow — requests, orders, vendors (as implemented on the page).

Open from the dashboard if your role includes **Procurement**.

![Procurement — workflow screens](manual-figures/07-procurement.png)

---

## 9. NFI Management System (`nfi-management-system.html`)

**Purpose:** National Food / NFI programme lifecycle (structure depends on page version).

Typically used by **Warehouse** and other supply-chain roles.

![NFI Management System — national food programme views](manual-figures/08-nfi.png)

---

## 10. MALFB Executive Todo (`malfb-executive-todo.html`)

**Purpose:** Executive decision and action tracking (IMS-style todo).

Provisioned for executive and director-level profiles where enabled.

![MALFB Executive Todo — executive action tracking](manual-figures/09-executive-todo.png)

---

## 11. System Admin Panel (`admin.html`)

**Purpose:** User management, permissions, and configuration (admin-only).

Only **System Administrator** (or equivalent) should use this module. After changes, users may need to sign out and sign in again to refresh module visibility.

![System Admin Panel — users and configuration (administrator only)](manual-figures/10-admin.png)

---

## 12. Data, exports, and demo behaviour

- Many **Export PDF / Excel** actions generate **demo** files or print dialogs for prototyping; replace with server-side reporting in production.
- **Project** and **business plan** JSON or localStorage-backed data may be used for demos; production should use secure APIs and audited writes.
- **Passwords** in demo registries are for training only — change all credentials before any production use.

---

## 13. Support

- **Account or permission issues:** System Administrator / ICT unit.
- **Functional questions:** Module owner (PPME, PMU, Trade, Finance, etc.) per ministry procedure.
- **Bugs or change requests:** Log through your ICT helpdesk or project office.

---

## Document control

| Item | Value |
|------|--------|
| Title | MALFB IMS User Manual |
| Version | 1.1 |
| Date | April 2026 |
| Generated PDF | `public/docs/MALFB_User_Manual.pdf` |

**Regenerate figures and PDF** from the repository root (same folder as `public/` and `docs/`):

1. Install once: `python3 -m pip install fpdf2 playwright pillow` then either `playwright install chromium` **or** set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to your system Chromium/Chrome binary.
2. Capture screenshots (demo System Administrator login): `python3 scripts/capture_manual_screenshots.py`
3. (Optional) If you cannot run a browser in CI, generate placeholders: `python3 scripts/generate_manual_placeholders.py`
4. Build PDF: `python3 scripts/build_malfb_user_manual_pdf.py`
