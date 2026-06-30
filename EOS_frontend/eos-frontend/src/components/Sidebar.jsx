import {
  LayoutDashboard,
  GitBranch,
  Users,
  Building2,
  FileText,
  Bell,
  Settings,
  ClipboardCheck,
  GitFork,
  ScrollText,
  Mail,
  BarChart3,
  PenSquare,
} from "lucide-react";

import { NavLink, Link } from "react-router-dom";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/AuthContext";

const menuGroups = [
  {
    label: "Main",
    items: [
      { title: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
      { title: "Workflow", icon: GitBranch, path: "/admin/workflow" },
      { title: "Approvals", icon: ClipboardCheck, path: "/admin/approvals" },
      { title: "Employees", icon: Users, path: "/admin/employees" },
      { title: "Org Chart", icon: GitFork, path: "/admin/org-chart" },
      { title: "Departments", icon: Building2, path: "/admin/departments" },
    ],
  },
  {
    label: "Documents",
    items: [
      { title: "Documents", icon: FileText, path: "/admin/documents" },
      { title: "E-Signature", icon: PenSquare, path: "/admin/esignature" },
      { title: "Email Templates", icon: Mail, path: "/admin/email-templates" },
    ],
  },
  {
    label: "Insights",
    items: [
      { title: "Reports", icon: BarChart3, path: "/admin/reports" },
      { title: "Audit Logs", icon: ScrollText, path: "/admin/audit" },
      { title: "Notifications", icon: Bell, path: "/admin/notifications" },
    ],
  },
  {
    label: "System",
    items: [{ title: "Settings", icon: Settings, path: "/admin/settings" }],
  },
];

function Sidebar() {
  const { isSidebarOpen, setIsSidebarOpen } = useSidebar();
  const { user } = useAuth();

  const displayName = user?.name || "Admin";
  const initials = displayName
    .split(/[.\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase() || "A";

  return (
    <>
      {/* MOBILE OVERLAY */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* SIDEBAR */}
      <div
        className={`
            fixed lg:static top-0 left-0 z-50
            w-[280px] min-w-[280px] h-screen
            bg-surface
            border-r border-line
            px-5 py-7 flex flex-col
            transition-transform duration-300

            ${
                isSidebarOpen
                ? "translate-x-0"
                : "-translate-x-full lg:translate-x-0"
            }
            `}
      >
        {/* LOGO */}
        <Link
          to="/admin/dashboard"
          onClick={() => setIsSidebarOpen(false)}
          className="flex items-center gap-3 px-2 mb-9 group"
        >
          <div className="w-10 h-10 rounded-xl bg-brand text-on-brand grid place-items-center font-bold text-lg shrink-0 group-hover:bg-brand-hover transition-colors">
            E
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-ink leading-none">
              Embark
            </h1>
            <p className="text-muted text-xs mt-1 truncate">
              Onboarding, simplified
            </p>
          </div>
        </Link>

        {/* MENU */}
        <div className="flex-1 overflow-y-auto space-y-6 -mr-2 pr-2">
          {menuGroups.map((group) => (
            <div key={group.label}>
              <p className="px-4 mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted/70">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-brand text-on-brand shadow-sm shadow-brand/30"
                            : "text-muted hover:bg-elevated hover:text-ink"
                        }`
                      }
                    >
                      <Icon size={19} />
                      <span>{item.title}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* USER PROFILE */}
        <div className="mt-auto bg-elevated border border-line rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-brand flex items-center justify-center text-on-brand font-semibold shrink-0">
            {initials}
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-sm text-ink truncate">
              {displayName}
            </h3>

            <p className="text-xs text-muted truncate">
              {user?.role || "Administrator"}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Sidebar;