import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import * as workflowService from "../../services/workflowService";

function Approvals() {
  const [processes, setProcesses] = useState([]);
  const [stats, setStats] = useState(null);
  const [slaStats, setSlaStats] = useState({ overdue: 0, atRisk: 0, onTrack: 0 });
  const [loading, setLoading] = useState(true);
  const [approvalModal, setApprovalModal] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [comment, setComment] = useState("");
  const [decision, setDecision] = useState("APPROVED");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [procs, st, sla] = await Promise.all([
        workflowService.getActiveProcesses(),
        workflowService.getApprovalStats().catch(() => null),
        workflowService.getSlaOverview().catch(() => ({})),
      ]);
      setProcesses(Array.isArray(procs) ? procs : []);
      setStats(st);
      if (sla) setSlaStats(sla);
    } catch {
      toast.error("Failed to fetch approvals");
    } finally {
      setLoading(false);
    }
  };

  const openDecision = (task, dec) => {
    setActiveTask(task);
    setComment("");
    setDecision(dec);
    setApprovalModal(true);
  };

  const handleApproveReject = async () => {
    if (!activeTask) return;
    if (decision !== "APPROVED" && !comment.trim()) {
      toast.error("Please add a note explaining what needs changing");
      return;
    }
    try {
      await workflowService.completeTask(activeTask.taskId, decision, comment);
      toast.success(decision === "APPROVED" ? "Task approved" : "Sent back for revision");
      setApprovalModal(false);
      setComment("");
      setActiveTask(null);
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to complete task");
    }
  };

  const revisionCount = processes.flatMap((p) => p.tasks || []).filter((t) => t.status === "NEEDS_REVISION").length;

  const allTasks = processes.flatMap((proc) =>
    (proc.tasks || [])
      .filter((t) => t.status === "IN_PROGRESS")
      .map((t) => ({ ...t, employeeName: proc.employeeName, department: proc.department }))
  );

  const statusBadge = (status) => {
    switch (status) {
      case "IN_PROGRESS": return "bg-brand-soft text-brand";
      case "COMPLETED": return "bg-success-soft text-success";
      case "REJECTED": return "bg-danger-soft text-danger";
      case "NEEDS_REVISION": return "bg-warning-soft text-warning";
      default: return "bg-warning-soft text-warning";
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <PageHeader title="Approval Queue" subtitle="Review and manage onboarding approvals" />
        <button
          onClick={fetchData}
          className="bg-elevated border border-line text-ink px-5 py-3 rounded-xl font-medium hover:bg-brand-soft transition-all"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-surface border border-line rounded-2xl p-7 shadow-sm">
          <p className="text-muted text-sm">Pending Requests</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-ink">
            {stats?.pendingCount ?? allTasks.length}
          </h1>
        </div>
        <div className="bg-surface border border-line rounded-2xl p-7 shadow-sm">
          <p className="text-muted text-sm">Approved Today</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-success">{stats?.approvedTodayCount ?? 0}</h1>
        </div>
        <div className="bg-surface border border-line rounded-2xl p-7 shadow-sm">
          <p className="text-muted text-sm">Awaiting Revision</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-warning">{revisionCount}</h1>
        </div>
        <div className="bg-surface border border-line rounded-2xl p-7 shadow-sm">
          <p className="text-muted text-sm">Overdue Tasks</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-danger">{slaStats.overdue ?? 0}</h1>
        </div>
        <div className="bg-surface border border-line rounded-2xl p-7 shadow-sm">
          <p className="text-muted text-sm">At Risk</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-warning">{slaStats.atRisk ?? 0}</h1>
        </div>
      </div>

      <div className="bg-surface border border-line rounded-2xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-6 px-8 py-5 bg-elevated border-b border-line">
          <h3 className="font-semibold text-ink">Employee</h3>
          <h3 className="font-semibold text-ink">Request</h3>
          <h3 className="font-semibold text-ink">Department</h3>
          <h3 className="font-semibold text-ink">SLA</h3>
          <h3 className="font-semibold text-ink">Status</h3>
          <h3 className="font-semibold text-ink">Actions</h3>
        </div>

        <div>
          {loading ? (
            <div className="p-10 text-center text-muted">Loading...</div>
          ) : allTasks.length === 0 ? (
            <div className="p-10 text-center text-muted">No pending approvals</div>
          ) : (
            allTasks.map((task, index) => {
              const slaColor = task.slaStatus === "OVERDUE" ? "bg-danger-soft text-danger" :
                task.slaStatus === "AT_RISK" ? "bg-warning-soft text-warning" :
                task.slaStatus === "ON_TRACK" ? "bg-success-soft text-success" : "bg-elevated text-muted";
              return (
              <div
                key={task.taskId || index}
                className="grid grid-cols-6 px-8 py-6 border-b border-line hover:bg-elevated transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand flex items-center justify-center text-on-brand font-semibold">
                    {(task.employeeName || "")
                      .split(" ")
                      .map((p) => p[0] || "")
                      .join("")
                      .substring(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-semibold text-ink">{task.employeeName}</h2>
                    {(task.taskName || task.processName) && (
                      <p className="text-sm text-muted mt-1">{task.taskName || task.processName}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center text-ink font-medium">
                  {task.taskName}
                </div>

                <div className="flex items-center text-muted">
                  {task.department}
                </div>

                <div className="flex items-center">
                  {task.dueDate ? (
                    <span className={`px-3 py-1.5 rounded-xl text-xs font-medium ${slaColor}`}>
                      {task.slaStatus === "OVERDUE" ? "Overdue" :
                       task.slaStatus === "AT_RISK" ? "At Risk" :
                       task.slaStatus === "ON_TRACK" ? "On Track" : new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  ) : (
                    <span className="text-muted text-xs">No deadline</span>
                  )}
                </div>

                <div className="flex items-center">
                  <span className={`px-4 py-2 rounded-xl text-sm font-medium ${statusBadge(task.status)}`}>
                    {task.status === "IN_PROGRESS" ? "Pending" : task.status}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => openDecision(task, "APPROVED")}
                    className="bg-success text-on-brand px-4 py-2 rounded-xl text-sm font-medium hover:bg-success/90 transition-all"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => openDecision(task, "REVISION")}
                    className="bg-warning text-on-brand px-4 py-2 rounded-xl text-sm font-medium hover:bg-warning/90 transition-all"
                  >
                    Request Revision
                  </button>
                </div>
              </div>
              );
            })
          )}
        </div>
      </div>

      <Modal isOpen={approvalModal} onClose={() => { setApprovalModal(false); setComment(""); }} title={decision === "APPROVED" ? "Approve Task" : "Request Revision"}>
        <div className="space-y-6">
          <p className="text-muted">
            Current task: <span className="font-semibold">{activeTask?.taskName}</span>
            <br />
            Employee: <span className="font-semibold">{activeTask?.employeeName}</span>
          </p>
          <div>
            <label className="text-sm font-medium text-muted">
              {decision === "APPROVED" ? "Comment (optional)" : "What needs changing? (required)"}
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full mt-3 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button
              onClick={() => { setApprovalModal(false); setComment(""); }}
              className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium"
            >
              Cancel
            </button>
            {decision === "APPROVED" ? (
              <button
                onClick={handleApproveReject}
                className="px-6 py-3 rounded-xl bg-success hover:bg-success/90 text-on-brand font-medium transition-all"
              >
                Confirm Approve
              </button>
            ) : (
              <button
                onClick={handleApproveReject}
                className="px-6 py-3 rounded-xl bg-warning hover:bg-warning/90 text-on-brand font-medium transition-all"
              >
                Send Back for Revision
              </button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Approvals;
