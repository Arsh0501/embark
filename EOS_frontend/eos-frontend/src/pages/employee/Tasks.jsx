import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/PageHeader";
import SpinnerLoader from "../../components/loaders/SpinnerLoader";
import * as workflowService from "../../services/workflowService";
import * as documentService from "../../services/documentService";
import { getPendingRequiredDocs } from "../../constants/requiredDocuments";

function Tasks() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [resubmitting, setResubmitting] = useState(false);

  const fetchData = () => {
    setError(false);
    return Promise.all([
      workflowService.getMyWorkflow().then((d) => d?.tasks || []).catch(() => { setError(true); return []; }),
      documentService.getMyDocuments().then((d) => (Array.isArray(d) ? d : [])).catch(() => []),
    ])
      .then(([taskData, docData]) => {
        setTasks(taskData);
        setDocuments(docData);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleResubmit = async () => {
    setResubmitting(true);
    try {
      await workflowService.resubmitForReview();
      toast.success("Resubmitted for review");
      await fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to resubmit");
    } finally {
      setResubmitting(false);
    }
  };

  const pendingDocs = getPendingRequiredDocs(documents);
  const pendingWorkflow = tasks.filter((t) => t.status !== "COMPLETED").length;
  const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const pendingTotal = pendingWorkflow + pendingDocs.length;

  const badge = (status) => {
    switch (status) {
      case "COMPLETED": return { cls: "bg-success-soft text-success", label: "Completed" };
      case "IN_PROGRESS": return { cls: "bg-brand-soft text-brand", label: "In Progress" };
      case "NEEDS_REVISION": return { cls: "bg-warning-soft text-warning", label: "Needs Revision" };
      default: return { cls: "bg-warning-soft text-warning", label: "Pending" };
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader title="My Tasks" subtitle="Track your onboarding tasks" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface rounded-2xl p-7 border border-line shadow-sm">
          <p className="text-muted text-sm">Pending Tasks</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-warning">{pendingTotal}</h1>
        </div>
        <div className="bg-surface rounded-2xl p-7 border border-line shadow-sm">
          <p className="text-muted text-sm">Completed Tasks</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-success">{completedTasks}</h1>
        </div>
        <div className="bg-surface rounded-2xl p-7 border border-line shadow-sm">
          <p className="text-muted text-sm">Overall Progress</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-accent">{progress}%</h1>
        </div>
      </div>

      {loading ? (
        <SpinnerLoader />
      ) : (
        <>
          {/* DOCUMENTS TO UPLOAD */}
          {pendingDocs.length > 0 && (
            <div className="bg-surface rounded-2xl border border-line shadow-sm p-7">
              <h2 className="text-lg md:text-xl font-semibold text-ink mb-5">Documents to Upload</h2>
              <div className="space-y-3">
                {pendingDocs.map((d) => (
                  <div
                    key={d.key}
                    className="flex items-center justify-between gap-4 bg-elevated border border-line rounded-xl px-5 py-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <UploadCloud size={19} className="text-muted shrink-0" />
                      <span className="font-medium text-ink truncate">{d.label}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${
                        d.status === "REJECTED" ? "bg-danger-soft text-danger" : "bg-warning-soft text-warning"
                      }`}>
                        {d.status === "REJECTED" ? "Rejected — re-upload" : "Not uploaded"}
                      </span>
                    </div>
                    <button
                      onClick={() => navigate("/employee/documents")}
                      className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover text-on-brand text-sm font-medium transition-colors shrink-0"
                    >
                      Upload
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WORKFLOW TASKS */}
          {error ? (
            <div className="bg-danger-soft rounded-2xl border border-line shadow-sm p-10 text-center text-danger">
              Couldn&apos;t load your tasks. Please try again.
            </div>
          ) : tasks.length === 0 ? (
            pendingDocs.length === 0 && (
              <div className="bg-surface rounded-2xl border border-line shadow-sm p-10 text-center text-muted">
                No tasks assigned yet.
              </div>
            )
          ) : (
            <div className="space-y-5">
              {tasks.map((task) => {
                const b = badge(task.status);
                const needsRevision = task.status === "NEEDS_REVISION";
                return (
                  <div
                    key={task.taskId}
                    className={`bg-surface rounded-2xl border shadow-sm p-7 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6 ${
                      needsRevision ? "border-warning/50" : "border-line"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-4 flex-wrap">
                        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">
                          {task.taskName}
                        </h2>
                        <span className={`px-4 py-2 rounded-xl text-sm font-medium ${b.cls}`}>
                          {b.label}
                        </span>
                      </div>
                      {task.dueDate && (
                        <p className="mt-2">
                          <span className={`px-3 py-1.5 rounded-xl text-xs font-medium inline-block ${
                            task.slaStatus === "OVERDUE" ? "bg-danger-soft text-danger" :
                            task.slaStatus === "AT_RISK" ? "bg-warning-soft text-warning" :
                            "bg-success-soft text-success"
                          }`}>
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                            {task.slaStatus === "OVERDUE" ? " (Overdue)" : task.slaStatus === "AT_RISK" ? " (At Risk)" : ""}
                          </span>
                        </p>
                      )}
                      {task.createdAt && (
                        <p className="text-muted mt-3">Created: {new Date(task.createdAt).toLocaleDateString()}</p>
                      )}
                      {task.completedAt && (
                        <p className="text-muted mt-1">Completed: {new Date(task.completedAt).toLocaleDateString()}</p>
                      )}
                      {task.approvedBy && (
                        <p className="text-muted mt-1">Approved by: {task.approvedBy}</p>
                      )}
                      {task.comment && (
                        <p className={`mt-2 ${needsRevision ? "text-warning font-medium" : "text-muted"}`}>
                          {needsRevision ? "Changes requested: " : "Comment: "}{task.comment}
                        </p>
                      )}
                    </div>

                    {needsRevision && (
                      <div className="shrink-0">
                        <button
                          onClick={handleResubmit}
                          disabled={resubmitting}
                          className="flex items-center gap-2 bg-brand hover:bg-brand-hover text-on-brand px-5 py-3 rounded-xl font-medium transition-colors disabled:opacity-60"
                        >
                          <RotateCcw size={18} />
                          {resubmitting ? "Resubmitting…" : "Resubmit for Review"}
                        </button>
                        <p className="text-xs text-muted mt-2 max-w-[220px]">
                          Update your documents/profile first, then resubmit.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Tasks;
