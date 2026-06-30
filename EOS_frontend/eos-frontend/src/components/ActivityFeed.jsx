function ActivityFeed({ activities = [] }) {
  return (
    <div className="bg-surface rounded-2xl p-8 border border-line shadow-sm hover:shadow-md transition-shadow duration-300 h-full flex flex-col">
      <h2 className="text-lg md:text-xl font-semibold text-ink mb-6 shrink-0">
        Recent Activity
      </h2>
      <div className="space-y-6 flex-1 min-h-0 overflow-y-auto -mr-3 pr-3">
        {activities.length === 0 && (
          <p className="text-muted text-sm">No recent activities</p>
        )}
        {activities.map((activity, index) => (
          <div key={index} className="flex gap-4">
            <div className="w-3 h-3 rounded-full bg-brand mt-2 shrink-0"></div>
            <div>
              <h3 className="font-semibold text-ink">
                {activity.title}
              </h3>
              {activity.message && (
                <p className="text-muted text-sm mt-1">
                  {activity.message}
                </p>
              )}
              <p className="text-xs text-muted mt-2">
                {activity.timestamp
                  ? formatTime(activity.timestamp)
                  : ""}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatTime(dateStr) {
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
}

export default ActivityFeed;
