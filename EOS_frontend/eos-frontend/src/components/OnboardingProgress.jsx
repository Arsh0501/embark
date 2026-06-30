function OnboardingProgress({ employees = [] }) {
  return (
    <div className="bg-surface rounded-2xl p-8 border border-line shadow-sm hover:shadow-md transition-shadow duration-300 h-full flex flex-col">
      <h2 className="text-lg md:text-xl font-semibold text-ink mb-6 shrink-0">
        Onboarding Progress
      </h2>
      <div className="space-y-6 flex-1 min-h-0 overflow-y-auto -mr-3 pr-3">
        {employees.length === 0 && (
          <p className="text-muted text-sm">No employees yet</p>
        )}
        {employees.map((employee, index) => (
          <div key={index}>
            <div className="flex justify-between mb-3">
              <h3 className="font-medium text-ink">
                {employee.employeeName}
              </h3>
              <span className="text-sm text-muted">
                {employee.progress}%
              </span>
            </div>
            <div className="w-full bg-elevated border border-line h-3 rounded-full">
              <div
                className="bg-brand h-3 rounded-full"
                style={{ width: `${employee.progress}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OnboardingProgress;
