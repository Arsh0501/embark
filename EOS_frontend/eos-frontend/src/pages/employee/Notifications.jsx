import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageHeader from "../../components/PageHeader";
import * as notificationService from "../../services/notificationService";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await notificationService.getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch {
      setError(true);
      toast.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } catch {
      toast.error("Failed to mark as read");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      toast.success("All marked as read");
      fetchNotifications();
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  const typeColor = (type) => {
    switch (type) {
      case "SUCCESS": return "bg-success";
      case "WARNING": return "bg-warning";
      case "ERROR": return "bg-danger";
      default: return "bg-brand";
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <PageHeader title="Notifications" subtitle="Stay updated with onboarding activities" />
        {notifications.some((n) => !n.isRead) && (
          <button
            onClick={handleMarkAllRead}
            className="bg-brand hover:bg-brand-hover text-on-brand px-6 py-3 rounded-xl font-medium transition-all"
          >
            Mark All Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="bg-surface rounded-2xl border border-line shadow-sm p-10 text-center text-muted">
          Loading...
        </div>
      ) : error ? (
        <div className="bg-danger-soft rounded-2xl border border-line shadow-sm p-10 text-center text-danger">
          Couldn&apos;t load your notifications. Please try again.
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-line shadow-sm p-10 text-center text-muted">
          No notifications yet
        </div>
      ) : (
        <div className="space-y-5">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`bg-surface rounded-2xl border border-line shadow-sm p-7 flex gap-5 ${
                !n.isRead ? "ring-2 ring-brand" : ""
              }`}
            >
              <div className={`w-5 h-5 rounded-full mt-2 ${typeColor(n.type)}`}></div>
              <div className="flex-1">
                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
                  <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">{n.title}</h2>
                  <span className="text-sm text-muted">{formatTime(n.createdAt)}</span>
                </div>
                {n.message && (
                  <p className="text-muted mt-4 leading-relaxed">{n.message}</p>
                )}
              </div>
              {!n.isRead && (
                <button
                  onClick={() => handleMarkRead(n.id)}
                  className="text-accent hover:underline text-sm font-medium whitespace-nowrap"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
