# 04 — Employee Portal Requirements

## Navigation & Ownership Boundaries

To avoid overlapping responsibilities across Employee Portal pages:

- **Home (`/employee`)**: Summary cards, shortcuts, notifications, and request status overview only.
- **My Profile (`/employee/profile`)**: Personal overview and editable demo profile fields.
- **Leave & Attendance (`/employee/leave`)**: Owns leave balances, leave applications, leave history, attendance logs, and correction requests.
- **Payroll & Benefits (`/employee/payroll`)**: Owns synthetic payslips, compensation overview, benefits, insurance, and claims (clearly marked demo-only).
- **HR Services (`/employee/services`)**: Owns general/exceptional HR service requests (employment verification letters, contract copies, personal info updates requiring HR review, workplace support).
- **Learning & Development (`/employee/learning`)**: Course catalog, active courses, recommendations, skills profile, and career preview.
- **My Requests (`/employee/requests`)**: Single unified destination to track all submitted requests and their live mock statuses.
- **Company Knowledge (`/employee/knowledge`)**: Employee-visible view of shared company policies and handbook.

## Cross-Workspace Handoffs

- Submitting a leave request or HR service request creates a trackable record in **My Requests** and surfaces a corresponding approval/review item in **HR Workspace → Task Center**.
