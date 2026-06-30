import {
  Bell,
  Search,
  Menu,
  ChevronDown,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { getPageMeta } from "../constants/pageMeta";
import toast from "react-hot-toast";
import * as notificationService from "../services/notificationService";

function Navbar() {
  const { setIsSidebarOpen } = useSidebar();
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showMenu, setShowMenu] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [search, setSearch] = useState("");
  const { darkMode, toggleTheme } = useTheme();

  const { title, subtitle } = getPageMeta(location.pathname, {
    title: "Dashboard",
    subtitle: "Manage onboarding workflows efficiently.",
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

  const handleLogout = () => {
    logout();
    navigate("/");
    toast.success("Logged out successfully");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    navigate(`/admin/employees?search=${encodeURIComponent(q)}`);
  };

  return (
    <div className="h-[78px] bg-surface border-b border-line px-4 md:px-8 flex items-center justify-between">

      {/* LEFT SECTION */}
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

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-2.5 md:gap-3 shrink-0">

        {/* SEARCH (desktop only) */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex items-center gap-2.5 bg-elevated border border-line px-4 py-2.5 rounded-xl w-[240px] lg:w-[280px]"
        >
          <Search size={17} className="text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employees..."
            className="bg-transparent outline-none w-full text-sm text-ink placeholder:text-muted"
          />
        </form>

        {/* THEME TOGGLE */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="bg-elevated border border-line p-2.5 rounded-xl text-ink hover:bg-brand-soft transition-colors"
        >
          {darkMode ? <Sun size={19} className="text-warning" /> : <Moon size={19} />}
        </button>

        {/* NOTIFICATIONS */}
        <button
          onClick={() => navigate("/admin/notifications")}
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

        {/* PROFILE DROPDOWN */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2.5 bg-elevated border border-line hover:bg-brand-soft transition-colors px-2 md:px-2.5 py-1.5 rounded-xl"
          >
            <div className="w-9 h-9 rounded-full bg-brand flex items-center justify-center text-on-brand text-sm font-semibold">
              {(user?.name || "A").charAt(0).toUpperCase()}
            </div>
            <div className="text-left hidden sm:block">
              <h3 className="font-semibold text-sm text-ink">{user?.name || "Admin"}</h3>
              <p className="text-xs text-muted">{user?.role || "Admin"}</p>
            </div>
            <ChevronDown size={16} className="text-muted" />
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-surface rounded-xl shadow-xl border border-line p-2 z-50">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-danger-soft text-danger transition-colors"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Navbar;
