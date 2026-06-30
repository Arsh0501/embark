import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import api from "../../services/api";
import * as employeeService from "../../services/employeeService";

function ESignature() {
  const [requests, setRequests] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [sendModal, setSendModal] = useState(false);
  const [employeeId, setEmployeeId] = useState("");
  const [docName, setDocName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
    employeeService.getEmployees().then((data) => {
      const list = Array.isArray(data) ? data : [];
      setEmployees(list.map((e) => ({
        id: e.id,
        name: `${e.firstName || ""} ${e.lastName || ""}`.trim(),
      })));
    }).catch(() => {});
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get("/esignature");
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast.error("Failed to fetch signing requests");
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!employeeId || !docName.trim()) {
      toast.error("Please select employee and enter document name");
      return;
    }
    try {
      await api.post(`/esignature/send/${employeeId}`, { documentName: docName.trim() });
      toast.success("Sent for signing");
      setSendModal(false);
      setEmployeeId(""); setDocName("");
      fetchRequests();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send");
    }
  };

  const statusColor = (s) => {
    switch (s) {
      case "SIGNED": return "bg-success-soft text-success";
      case "COMPLETED": return "bg-success-soft text-success";
      case "DECLINED": return "bg-danger-soft text-danger";
      case "VOIDED": return "bg-elevated text-muted";
      default: return "bg-brand-soft text-brand";
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader title="E-Signature" subtitle="Send offer letters and documents for digital signing" />

      <div className="bg-surface border border-line rounded-2xl shadow-sm p-6 flex justify-end">
        <button onClick={() => setSendModal(true)}
          className="bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all">
          Send for Signing
        </button>
      </div>

      <div className="bg-surface border border-line rounded-2xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-6 px-8 py-5 bg-elevated border-b border-line text-sm font-semibold text-ink">
          <span>Employee</span>
          <span>Document</span>
          <span>Envelope ID</span>
          <span>Status</span>
          <span>Sent</span>
          <span>Signed</span>
        </div>
        <div>
          {loading ? (
            <div className="px-8 py-10 text-center text-muted">Loading...</div>
          ) : requests.length === 0 ? (
            <div className="px-8 py-10 text-center text-muted">No signing requests yet</div>
          ) : requests.map((r) => (
            <div key={r.id} className="grid grid-cols-6 px-8 py-5 border-b border-line hover:bg-elevated transition-all text-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand shrink-0 flex items-center justify-center text-on-brand font-semibold text-xs">
                  {(r.employeeName || "")
                    .split(" ")
                    .map((p) => p[0] || "")
                    .join("")
                    .substring(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-ink">{r.employeeName}</p>
                  <p className="text-xs text-muted">{r.employeeEmail}</p>
                </div>
              </div>
              <div className="flex items-center text-ink font-medium">{r.documentName}</div>
              <div className="flex items-center text-muted text-xs font-mono">
                {r.envelopeId ? (r.envelopeId.length > 12 ? r.envelopeId.substring(0, 12) + "..." : r.envelopeId) : "—"}
              </div>
              <div className="flex items-center">
                <span className={`px-3 py-1.5 rounded-xl text-xs font-medium ${statusColor(r.status)}`}>
                  {r.status}
                </span>
              </div>
              <div className="flex items-center text-muted text-xs">
                {r.sentAt ? new Date(r.sentAt).toLocaleDateString() : "-"}
              </div>
              <div className="flex items-center text-muted text-xs">
                {r.signedAt ? new Date(r.signedAt).toLocaleDateString() : "-"}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={sendModal} onClose={() => setSendModal(false)} title="Send for Signing">
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-muted">Employee *</label>
            <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand">
              <option value="">Select employee</option>
              {employees.map((e) => (<option key={e.id} value={e.id}>{e.name}</option>))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Document Name *</label>
            <input type="text" value={docName} onChange={(e) => setDocName(e.target.value)}
              placeholder="e.g. Offer Letter" className="w-full mt-2 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand" />
          </div>
          {/* TODO: integrate DocuSign API for production envelope creation */}
          <div className="bg-brand-soft rounded-xl p-4 text-xs text-brand">
            The recipient will receive a secure link to review and sign this document.
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button onClick={() => setSendModal(false)} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
            <button onClick={handleSend} className="px-6 py-3 rounded-xl bg-brand text-on-brand hover:bg-brand-hover font-medium transition-all">Send</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ESignature;
