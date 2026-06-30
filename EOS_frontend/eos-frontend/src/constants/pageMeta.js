// Maps a route path to the title/subtitle shown in the top navbar,
// so the header reflects the current page instead of a static label.
const PAGE_META = {
  "/admin/dashboard": { title: "Dashboard", subtitle: "Overview of onboarding activity" },
  "/admin/workflow": { title: "Workflow", subtitle: "Onboarding process status" },
  "/admin/approvals": { title: "Approvals", subtitle: "Pending approval tasks" },
  "/admin/employees": { title: "Employees", subtitle: "Manage employee records" },
  "/admin/org-chart": { title: "Org Chart", subtitle: "Company reporting structure" },
  "/admin/departments": { title: "Departments", subtitle: "Organize teams and departments" },
  "/admin/documents": { title: "Documents", subtitle: "Review and verify documents" },
  "/admin/esignature": { title: "E-Signature", subtitle: "Track signature requests" },
  "/admin/reports": { title: "Reports", subtitle: "Analytics and insights" },
  "/admin/email-templates": { title: "Email Templates", subtitle: "Manage notification templates" },
  "/admin/audit": { title: "Audit Logs", subtitle: "System activity trail" },
  "/admin/notifications": { title: "Notifications", subtitle: "Your alerts and updates" },
  "/admin/settings": { title: "Settings", subtitle: "Manage system preferences" },

  "/employee/dashboard": { title: "Dashboard", subtitle: "Track your onboarding journey" },
  "/employee/tasks": { title: "Tasks", subtitle: "Track your onboarding tasks" },
  "/employee/documents": { title: "Documents", subtitle: "Upload and manage documents" },
  "/employee/notifications": { title: "Notifications", subtitle: "Your alerts and updates" },
  "/employee/profile": { title: "My Profile", subtitle: "Manage your profile" },
};

export function getPageMeta(pathname, fallback) {
  if (PAGE_META[pathname]) return PAGE_META[pathname];
  // Fall back to the closest matching prefix, then a provided default.
  const match = Object.keys(PAGE_META).find((p) => pathname.startsWith(p));
  return match ? PAGE_META[match] : fallback;
}

export default PAGE_META;
