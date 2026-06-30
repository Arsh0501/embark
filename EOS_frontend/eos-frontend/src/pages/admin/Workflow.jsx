import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import * as workflowService from "../../services/workflowService";

function Workflow() {
  const [processes, setProcesses] = useState([]);
  const [selectedProcess, setSelectedProcess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [approvalModal, setApprovalModal] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [comment, setComment] = useState("");

  useEffect(() => { fetchProcesses(); }, []);

  const fetchProcesses = async () => {
    setLoading(true);
    try {
      const data = await workflowService.getActiveProcesses();
      setProcesses(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to fetch workflows");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEmployee = async (process) => {
    setSelectedProcess(process);
    const active = (process.tasks || []).find((t) => t.status === "IN_PROGRESS");
    setActiveTask(active || null);
  };

  const handleApproveReject = async (decision) => {
    if (!activeTask) return;
    try {
      await workflowService.completeTask(activeTask.taskId, decision, comment);
      toast.success(decision === "APPROVED" ? "Task approved" : "Sent back for revision");
      setApprovalModal(false);
      setComment("");
      setSelectedProcess(null);
      setActiveTask(null);
      fetchProcesses();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to complete task");
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case "COMPLETED": return "bg-success-soft text-success";
      case "IN_PROGRESS": return "bg-brand-soft text-brand";
      case "REJECTED": return "bg-danger-soft text-danger";
      case "NEEDS_REVISION": return "bg-warning-soft text-warning";
      default: return "bg-elevated text-muted";
    }
  };

  const timelineStatus = (task) => {
    if (task.status === "COMPLETED") return "completed";
    if (task.status === "IN_PROGRESS") return "active";
    if (task.status === "REJECTED") return "rejected";
    if (task.status === "NEEDS_REVISION") return "revision";
    return "pending";
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <PageHeader title="Workflow Tracking" subtitle="Monitor and manage employee onboarding workflows" />
        <button
          onClick={fetchProcesses}
          className="bg-elevated border border-line text-ink px-5 py-3 rounded-xl font-medium hover:bg-brand-soft transition-all"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="bg-surface border border-line rounded-2xl shadow-sm p-10 text-center text-muted">
          Loading...
        </div>
      ) : processes.length === 0 && !selectedProcess ? (
        <div className="bg-surface border border-line rounded-2xl shadow-sm p-10 text-center text-muted">
          No active onboarding workflows
        </div>
      ) : selectedProcess ? (
        <div className="space-y-8">
          <button
            onClick={() => { setSelectedProcess(null); setActiveTask(null); }}
            className="text-accent hover:underline font-medium flex items-center gap-2"
          >
            &larr; Back to all workflows
          </button>

          <div className="bg-gradient-to-r from-brand to-brand-hover rounded-2xl p-8 text-on-brand">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-on-brand text-2xl font-semibold">
                {(selectedProcess.employeeName || "")
                  .split(" ")
                  .map((p) => p[0] || "")
                  .join("")
                  .substring(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <h2 className="font-serif text-3xl md:text-4xl font-bold">{selectedProcess.employeeName}</h2>
                <p className="text-on-brand/80 mt-2">{selectedProcess.department}</p>
              </div>
            </div>
          </div>

          <div className="bg-surface border border-line rounded-2xl shadow-sm p-10">
            <h2 className="text-2xl font-semibold text-ink mb-10">Onboarding Timeline</h2>

            <div className="space-y-10">
              {(selectedProcess.tasks || []).map((task, index) => {
                const status = timelineStatus(task);
                return (
                  <div key={task.taskId || index} className="flex gap-6">
                    <div className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full ${
                        status === "completed" ? "bg-success" :
                        status === "active" ? "bg-brand" :
                        status === "rejected" ? "bg-danger" :
                        status === "revision" ? "bg-warning" :
                        "bg-elevated"
                      }`}></div>
                      {index < selectedProcess.tasks.length - 1 && (
                        <div className="w-[3px] h-20 bg-line mt-2"></div>
                      )}
                    </div>
                    <div className="pb-5">
                      <div className="flex items-center gap-4">
                        <h3 className="text-xl font-semibold text-ink">{task.taskName}</h3>
                        <span className={`px-4 py-1 rounded-xl text-sm font-medium ${statusColor(task.status)}`}>
                          {task.status}
                        </span>
                      </div>
                      <p className="text-muted mt-3">
                        {task.status === "COMPLETED" && task.approvedBy
                          ? `Approved by ${task.approvedBy}${task.comment ? ` — ${task.comment}` : ""}`
                          : task.status === "REJECTED"
                          ? `Rejected${task.comment ? ` — ${task.comment}` : ""}`
                          : task.status === "NEEDS_REVISION"
                          ? `Revision requested${task.comment ? ` — ${task.comment}` : ""} (awaiting employee)`
                          : task.status === "IN_PROGRESS"
                          ? "Awaiting action"
                          : "Pending"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {activeTask && selectedProcess.status !== "REJECTED" && selectedProcess.status !== "COMPLETED" && (
              <div className="mt-10 pt-8 border-t border-line">
                <button
                  onClick={() => setApprovalModal(true)}
                  className="bg-brand text-on-brand hover:bg-brand-hover px-8 py-4 rounded-xl font-medium transition-all"
                >
                  Complete "{activeTask.taskName}"
                </button>
              </div>
            )}
          </div>

          <Modal isOpen={approvalModal} onClose={() => setApprovalModal(false)} title="Task Decision">
            <div className="space-y-6">
              <p className="text-muted">
                Current task: <span className="font-semibold">{activeTask?.taskName}</span>
              </p>
              <div>
                <label className="text-sm font-medium text-muted">Comment (optional)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="w-full mt-3 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-4 pt-4">
                <button onClick={() => { setApprovalModal(false); setComment(""); }} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
                <button onClick={() => handleApproveReject("REVISION")} className="px-6 py-3 rounded-xl bg-warning hover:bg-warning/90 text-on-brand font-medium transition-all">Request Revision</button>
                <button onClick={() => handleApproveReject("APPROVED")} className="px-6 py-3 rounded-xl bg-success hover:bg-success/90 text-on-brand font-medium transition-all">Approve</button>
              </div>
            </div>
          </Modal>
        </div>
      ) : (
        <div className="space-y-5">
          {processes.map((proc) => {
            const active = (proc.tasks || []).find((t) => t.status === "IN_PROGRESS");
            return (
              <div
                key={proc.processId}
                onClick={() => handleSelectEmployee(proc)}
                className="bg-surface border border-line rounded-2xl shadow-sm p-7 flex items-center justify-between hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-full bg-brand flex items-center justify-center text-on-brand text-xl font-semibold">
                    {(proc.employeeName || "")
                      .split(" ")
                      .map((p) => p[0] || "")
                      .join("")
                      .substring(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-ink">{proc.employeeName}</h2>
                    <p className="text-muted mt-1">{proc.department}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted">Current Stage</p>
                  <p className="font-semibold text-accent mt-1">{active ? active.taskName : "Waiting"}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Workflow;
