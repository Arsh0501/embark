import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, Clock, XCircle, UploadCloud } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import SpinnerLoader from "../../components/loaders/SpinnerLoader";
import * as documentService from "../../services/documentService";
import {
  REQUIRED_DOCUMENTS,
  computeRequiredDocStatus,
} from "../../constants/requiredDocuments";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const OTHER = "__other__";

function Documents() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [uploadModal, setUploadModal] = useState(false);
  const [uploadType, setUploadType] = useState("");
  const [customName, setCustomName] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchDocuments = async () => {
    setError(false);
    try {
      const data = await documentService.getMyDocuments();
      setDocuments(Array.isArray(data) ? data : []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    // Reflect admin approvals when the employee returns to the tab.
    const onFocus = () => fetchDocuments();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const required = computeRequiredDocStatus(documents);

  const openUpload = (label) => {
    setUploadType(label || "");
    setCustomName("");
    setUploadFile(null);
    setUploadModal(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > MAX_FILE_SIZE) {
      toast.error("File is too large. Maximum size is 10MB.");
      e.target.value = "";
      setUploadFile(null);
      return;
    }
    setUploadFile(file || null);
  };

  const resolvedName = uploadType === OTHER ? customName.trim() : uploadType;

  const handleUpload = async () => {
    if (!resolvedName) {
      toast.error("Please choose a document type");
      return;
    }
    if (!uploadFile) {
      toast.error("Please select a file");
      return;
    }
    setSubmitting(true);
    try {
      await documentService.uploadMyDocument(resolvedName, uploadFile);
      toast.success("Document uploaded");
      setUploadModal(false);
      fetchDocuments();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Upload failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = async (id, fileName) => {
    try {
      const blob = await documentService.downloadDocument(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName || "document";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to download document");
    }
  };

  const statusBadge = (status) => {
    switch (status) {
      case "VERIFIED":
        return "bg-success-soft text-success";
      case "REJECTED":
        return "bg-danger-soft text-danger";
      case "NOT_UPLOADED":
        return "bg-elevated text-muted";
      case "PENDING":
        return "bg-brand-soft text-brand";
      default:
        return "bg-warning-soft text-warning";
    }
  };

  const statusLabel = (status) => {
    switch (status) {
      case "NOT_UPLOADED":
        return "Not uploaded";
      case "PENDING":
        return "Uploaded";
      case "VERIFIED":
        return "Verified";
      case "REJECTED":
        return "Rejected";
      default:
        return status;
    }
  };

  const actionLabel = (status) =>
    status === "NOT_UPLOADED" ? "Upload" : status === "REJECTED" ? "Re-upload" : "Edit";

  const RowIcon = ({ status }) => {
    if (status === "VERIFIED") return <CheckCircle2 size={20} className="text-success" />;
    if (status === "REJECTED") return <XCircle size={20} className="text-danger" />;
    if (status === "NOT_UPLOADED") return <UploadCloud size={20} className="text-muted" />;
    return <Clock size={20} className="text-warning" />;
  };

  const verifiedCount = required.filter((r) => r.status === "VERIFIED").length;

  return (
    <div className="space-y-8">
      <PageHeader title="My Documents" subtitle="Upload and manage onboarding documents" />

      {/* REQUIRED DOCUMENTS CHECKLIST */}
      <div className="bg-surface rounded-2xl border border-line shadow-sm p-7">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg md:text-xl font-semibold text-ink">Required Documents</h2>
            <p className="text-muted text-sm mt-1">
              {verifiedCount} of {REQUIRED_DOCUMENTS.length} verified
            </p>
          </div>
          <button
            onClick={() => openUpload(null)}
            className="bg-brand hover:bg-brand-hover text-on-brand px-5 py-3 rounded-xl font-medium transition-colors"
          >
            Upload Document
          </button>
        </div>

        <div className="space-y-3">
          {required.map((r) => (
            <div
              key={r.key}
              className="flex items-center justify-between gap-4 bg-elevated border border-line rounded-xl px-5 py-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <RowIcon status={r.status} />
                <span className="font-medium text-ink truncate">{r.label}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusBadge(r.status)}`}>
                  {statusLabel(r.status)}
                </span>
                <button
                  onClick={() => openUpload(r.label)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    r.status === "NOT_UPLOADED" || r.status === "REJECTED"
                      ? "bg-brand hover:bg-brand-hover text-on-brand"
                      : "bg-surface border border-line text-ink hover:bg-brand-soft"
                  }`}
                >
                  {actionLabel(r.status)}
                </button>
                {r.document && (
                  <button
                    onClick={() => handleDownload(r.document.id, r.document.fileName)}
                    className="px-4 py-2 rounded-lg bg-surface border border-line text-ink text-sm font-medium hover:bg-brand-soft transition-colors"
                  >
                    View
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ALL UPLOADED DOCUMENTS */}
      <div className="space-y-4">
        <h2 className="text-lg md:text-xl font-semibold text-ink">All Uploaded Documents</h2>
        {loading && <SpinnerLoader />}
        {!loading && error && (
          <div className="bg-danger-soft border border-line rounded-2xl p-8 text-center">
            <p className="text-danger font-medium">Couldn't load your documents. Please try again.</p>
            <button onClick={() => { setLoading(true); fetchDocuments(); }} className="mt-4 bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-colors">Retry</button>
          </div>
        )}
        {!loading && !error && documents.length === 0 && (
          <div className="bg-surface rounded-2xl border border-line shadow-sm p-10 text-center text-muted">
            No documents uploaded yet
          </div>
        )}
        {!loading && !error && documents.map((doc) => (
          <div
            key={doc.id}
            className="bg-surface rounded-2xl border border-line shadow-sm p-6 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4"
          >
            <div className="min-w-0">
              <h3 className="text-lg font-semibold text-ink truncate">{doc.documentName}</h3>
              <p className="text-muted mt-1 text-sm">{doc.fileType}</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap shrink-0">
              <span className={`px-4 py-2 rounded-full text-sm font-medium ${statusBadge(doc.verificationStatus)}`}>
                {doc.verificationStatus}
              </span>
              <button
                onClick={() => handleDownload(doc.id, doc.fileName)}
                className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-medium transition-colors"
              >
                Download
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* UPLOAD MODAL */}
      <Modal isOpen={uploadModal} onClose={() => setUploadModal(false)} title="Upload Document">
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-muted">Document Type</label>
            <select
              value={uploadType}
              onChange={(e) => setUploadType(e.target.value)}
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            >
              <option value="">Select a document type…</option>
              {REQUIRED_DOCUMENTS.map((r) => (
                <option key={r.key} value={r.label}>{r.label}</option>
              ))}
              <option value={OTHER}>Other</option>
            </select>
          </div>

          {uploadType === OTHER && (
            <div>
              <label className="text-sm font-medium text-muted">Document Name</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. Offer Letter"
                className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
              />
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-muted">File</label>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
              onChange={handleFileChange}
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink outline-none focus:ring-2 focus:ring-brand focus:border-brand file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-brand file:text-on-brand"
            />
            <p className="text-muted mt-2 text-xs">PDF, PNG, JPG, DOC up to 10MB</p>
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button onClick={() => setUploadModal(false)} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
            <button onClick={handleUpload} disabled={submitting} className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-medium transition-colors disabled:opacity-60">
              {submitting ? "Uploading…" : "Upload"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Documents;
