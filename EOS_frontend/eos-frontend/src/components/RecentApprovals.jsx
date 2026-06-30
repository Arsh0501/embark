function RecentApprovals({ approvals = [] }) {
  return (
    <div className="bg-surface rounded-2xl p-8 border border-line shadow-sm hover:shadow-md transition-shadow duration-300 h-full flex flex-col">
      <div className="mb-6 shrink-0">
        <h2 className="text-lg md:text-xl font-semibold text-ink">
          Recent Approvals
        </h2>
        <p className="text-muted mt-1">
          Latest onboarding requests
        </p>
      </div>
      <div className="space-y-4 flex-1 min-h-0 overflow-y-auto -mr-3 pr-3">
        {approvals.length === 0 && (
          <p className="text-muted text-sm">No approvals yet</p>
        )}
        {approvals.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between bg-elevated border border-line rounded-2xl p-5"
          >
            <div>
              <h3 className="font-semibold text-ink">
                {item.employeeName}
              </h3>
              <p className="text-sm text-muted mt-1">
                {item.taskName}
              </p>
            </div>
            <div
              className={`px-4 py-2 rounded-xl text-sm font-medium ${
                item.status === "APPROVED" || item.status === "Approved"
                  ? "bg-success-soft text-success"
                  : item.status === "REJECTED" || item.status === "Rejected"
                  ? "bg-danger-soft text-danger"
                  : "bg-warning-soft text-warning"
              }`}
            >
              {item.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RecentApprovals;
