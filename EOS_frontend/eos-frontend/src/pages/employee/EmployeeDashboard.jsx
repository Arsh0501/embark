import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import * as employeeService from "../../services/employeeService";
import * as workflowService from "../../services/workflowService";
import * as documentService from "../../services/documentService";
import * as notificationService from "../../services/notificationService";
import {
  getPendingRequiredDocs,
  computeRequiredDocStatus,
  REQUIRED_DOCUMENTS,
} from "../../constants/requiredDocuments";

function EmployeeDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [workflow, setWorkflow] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      employeeService.getProfile(),
      workflowService.getMyWorkflow().catch(() => null),
      documentService.getMyDocuments().catch(() => []),
      notificationService.getUnreadCount().catch(() => ({ count: 0 })),
    ])
      .then(([profileData, workflowData, docsData, notifData]) => {
        setProfile(profileData);
        setWorkflow(workflowData);
        setDocuments(Array.isArray(docsData) ? docsData : []);
        setUnreadCount(notifData?.count || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const tasks = workflow?.tasks || [];
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Document metrics are measured against the REQUIRED documents (not just whatever
  // happens to be uploaded), so progress reflects "X of N required docs done".
  const requiredStatuses = computeRequiredDocStatus(documents);
  const requiredTotal = REQUIRED_DOCUMENTS.length;
  const verifiedRequired = requiredStatuses.filter((r) => r.status === "VERIFIED").length;
  const uploadedRequired = requiredStatuses.filter((r) => r.status !== "NOT_UPLOADED").length;
  const docPercent = requiredTotal > 0 ? Math.round((verifiedRequired / requiredTotal) * 100) : 0;
  const pendingRequiredDocs = getPendingRequiredDocs(documents);
  const profileComplete = profile?.phoneNumber && profile?.address && profile?.designation;

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="bg-elevated rounded-2xl h-40 p-10"></div>
        <div className="bg-surface rounded-2xl h-80 border border-line shadow-sm"></div>
      </div>
    );
  }

  const fade = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <motion.div className="space-y-8" variants={fade} initial="hidden" animate="show">
      <div className="bg-gradient-to-r from-brand to-brand-hover rounded-2xl p-10 text-on-brand">
        <h1 className="font-serif text-4xl md:text-5xl font-bold">
          Welcome, {profile?.firstName || "Employee"} 👋
        </h1>
        <p className="mt-4 text-on-brand text-lg">
          {profile?.designation || "Employee"} &bull; {profile?.department || ""} Department
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface rounded-2xl p-7 border border-line shadow-sm transition-all duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:-translate-y-1.5 hover:shadow-xl">
          <p className="text-muted text-sm">Overall Progress</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-accent">{progress}%</h1>
          <p className="text-sm mt-4 text-muted">{completedTasks} of {totalTasks} tasks completed</p>
        </div>
        <div className="bg-surface rounded-2xl p-7 border border-line shadow-sm transition-all duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:-translate-y-1.5 hover:shadow-xl">
          <p className="text-muted text-sm">Pending Tasks</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-warning">{(totalTasks - completedTasks) + pendingRequiredDocs.length}</h1>
          <p className="text-sm mt-4 text-muted">{unreadCount > 0 ? `${unreadCount} unread notifications` : "No pending notifications"}</p>
        </div>
        <div className="bg-surface rounded-2xl p-7 border border-line shadow-sm transition-all duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:-translate-y-1.5 hover:shadow-xl">
          <p className="text-muted text-sm">Documents</p>
          <h1 className="text-3xl md:text-4xl font-semibold mt-4 text-success">{verifiedRequired}/{requiredTotal}</h1>
          <p className="text-sm mt-4 text-muted">{pendingRequiredDocs.length > 0 ? `${pendingRequiredDocs.length} to upload` : uploadedRequired < requiredTotal ? "Awaiting verification" : "All verified"}</p>
        </div>
      </div>

      <div className="bg-surface rounded-2xl p-8 border border-line shadow-sm">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink mb-8">Onboarding Progress</h2>
        <div className="space-y-8">
          <div>
            <div className="flex justify-between mb-3">
              <h3 className="font-medium text-ink">Profile Completion</h3>
              <span className="text-sm text-muted">{profileComplete ? "100%" : "0%"}</span>
            </div>
            <div className="w-full bg-elevated h-4 rounded-full">
              <div className={`h-4 rounded-full ${profileComplete ? "bg-success w-full" : "bg-muted w-0"}`}></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-3">
              <h3 className="font-medium text-ink">Document Verification</h3>
              <span className="text-sm text-muted">{docPercent}%</span>
            </div>
            <div className="w-full bg-elevated h-4 rounded-full">
              <div
                className="bg-brand h-4 rounded-full transition-all"
                style={{ width: `${docPercent}%` }}
              ></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-3">
              <h3 className="font-medium text-ink">Workflow Tasks</h3>
              <span className="text-sm text-muted">{progress}%</span>
            </div>
            <div className="w-full bg-elevated h-4 rounded-full">
              <div
                className="bg-brand h-4 rounded-full"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-surface rounded-2xl p-8 border border-line shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">Pending Tasks</h2>
            <button
              onClick={() => navigate("/employee/tasks")}
              className="text-accent text-sm font-medium hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-5">
            {tasks.filter((t) => t.status !== "COMPLETED").length === 0 && pendingRequiredDocs.length === 0 && (
              <p className="text-muted text-sm">No pending tasks</p>
            )}
            {tasks
              .filter((t) => t.status !== "COMPLETED")
              .slice(0, 3)
              .map((t) => (
                <div key={t.taskId} className="bg-brand-soft rounded-2xl p-5">
                  <h3 className="font-semibold text-ink">{t.taskName}</h3>
                  <p className="text-sm text-muted mt-2">{t.status}</p>
                </div>
              ))}
            {pendingRequiredDocs.map((d) => (
              <button
                key={d.key}
                onClick={() => navigate("/employee/documents")}
                className="w-full text-left bg-warning-soft rounded-2xl p-5 flex items-center justify-between gap-3"
              >
                <div>
                  <h3 className="font-semibold text-ink">Upload: {d.label}</h3>
                  <p className="text-sm text-muted mt-2">
                    {d.status === "REJECTED" ? "Rejected — re-upload required" : "Document required"}
                  </p>
                </div>
                <span className="text-accent text-sm font-medium shrink-0">Upload →</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-8 border border-line shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">Upload Documents</h2>
            <button
              onClick={() => navigate("/employee/documents")}
              className="text-accent text-sm font-medium hover:underline"
            >
              Manage
            </button>
          </div>
          <div className="border-2 border-dashed border-line rounded-2xl p-16 text-center">
            {uploadedRequired > 0 ? (
              <div>
                <h3 className="text-xl font-semibold text-ink">{uploadedRequired} of {requiredTotal} required documents uploaded</h3>
                <p className="text-muted mt-3">
                  {verifiedRequired} verified
                  {pendingRequiredDocs.length > 0 ? `, ${pendingRequiredDocs.length} still to upload` : ""}
                </p>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-semibold text-ink">No Documents Yet</h3>
                <p className="text-muted mt-3">Upload your {requiredTotal} required documents from the Documents page</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default EmployeeDashboard;
