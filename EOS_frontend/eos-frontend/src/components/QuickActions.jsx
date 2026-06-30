import { useNavigate } from "react-router-dom";

function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    { label: "Add Employee", to: "/admin/employees", primary: true },
    { label: "Create Workflow", to: "/admin/workflow" },
    { label: "Generate Report", to: "/admin/reports" },
    { label: "View Analytics", to: "/admin/reports" },
  ];

  return (
    <div className="bg-surface rounded-2xl p-8 border border-line shadow-sm hover:shadow-md transition-shadow duration-300 h-full flex flex-col">

      <h2 className="text-lg md:text-xl font-semibold text-ink mb-6 shrink-0">
        Quick Actions
      </h2>

      <div className="grid grid-cols-2 grid-rows-2 gap-4 flex-1 min-h-0">
        {actions.map((action) => (
          <button
            key={action.label}
            onClick={() => navigate(action.to)}
            className={
              action.primary
                ? "bg-brand text-on-brand hover:bg-brand-hover rounded-xl font-medium transition-colors"
                : "bg-elevated border border-line text-ink rounded-xl font-medium hover:bg-brand-soft transition-colors"
            }
          >
            {action.label}
          </button>
        ))}
      </div>

    </div>
  );
}

export default QuickActions;
