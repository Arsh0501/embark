import { Bell, Moon, Sun, Menu, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useTheme } from "../context/ThemeContext";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/AuthContext";
import { getPageMeta } from "../constants/pageMeta";
import * as notificationService from "../services/notificationService";

function EmployeeNavbar() {
  const { darkMode, toggleTheme } = useTheme();
  const { setIsSidebarOpen } = useSidebar();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  const handleLogout = () => {
    logout();
    navigate("/");
    toast.success("Logged out successfully");
  };

  const { title, subtitle } = getPageMeta(location.pathname, {
    title: "Dashboard",
    subtitle: "Track your onboarding journey",
  });

  useEffect(() => {
    const fetchCount = () => {
      notificationService
        .getUnreadCount()
        .then((data) => setUnreadCount(data?.count || 0))
        .catch(() => {});
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-[78px] bg-surface border-b border-line px-4 md:px-8 flex items-center justify-between">

      <div className="flex items-center gap-4 min-w-0">
        <button
          className="lg:hidden bg-elevated border border-line p-2.5 rounded-xl text-ink shrink-0"
          onClick={() => setIsSidebarOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-ink truncate">
            {title}
          </h1>
          <p className="hidden md:block text-muted text-sm mt-0.5 truncate">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 md:gap-3 shrink-0">
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="bg-elevated border border-line p-2.5 rounded-xl text-ink hover:bg-brand-soft transition-colors"
        >
          {darkMode ? <Sun size={19} className="text-warning" /> : <Moon size={19} />}
        </button>

        <button
          onClick={() => navigate("/employee/notifications")}
          aria-label="Notifications"
          className="relative bg-elevated border border-line p-2.5 rounded-xl text-ink hover:bg-brand-soft transition-colors"
        >
          <Bell size={19} />
          {unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-danger text-white text-[10px] rounded-full flex items-center justify-center font-bold">
              {unreadCount > 9 ? "9+" : unreadCount}
            </div>
          )}
        </button>

        <button
          onClick={handleLogout}
          aria-label="Logout"
          className="flex items-center gap-2 bg-elevated border border-line px-3 py-2.5 rounded-xl text-ink hover:bg-danger-soft hover:text-danger transition-colors"
        >
          <LogOut size={19} />
          <span className="hidden sm:inline text-sm font-medium">Logout</span>
        </button>
      </div>

    </div>
  );
}

export default EmployeeNavbar;
