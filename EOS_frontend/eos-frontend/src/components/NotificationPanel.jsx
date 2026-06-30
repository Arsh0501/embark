import { useEffect, useState } from "react";
import * as notificationService from "../services/notificationService";

function NotificationPanel() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    notificationService.getNotifications().then((data) => {
      setNotifications(Array.isArray(data) ? data : []);
    }).catch(() => {});
  }, []);

  return (
    <div className="bg-surface rounded-2xl p-6 border border-line shadow-sm hover:shadow-md transition-shadow duration-300 h-full flex flex-col">
      <h2 className="text-lg md:text-xl font-semibold text-ink mb-5 shrink-0">Notifications</h2>
      <div className="space-y-4 flex-1 min-h-0 overflow-y-auto -mr-3 pr-3">
        {notifications.length === 0 && (
          <p className="text-muted text-sm">No notifications</p>
        )}
        {notifications.map((n) => (
          <div key={n.id} className="bg-elevated border border-line rounded-2xl p-4">
            <h3 className="font-semibold text-ink">{n.title}</h3>
            {n.message && (
              <p className="text-sm text-muted mt-2">{n.message}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default NotificationPanel;
