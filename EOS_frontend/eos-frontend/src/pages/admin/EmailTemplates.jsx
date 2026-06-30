import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import api from "../../services/api";

function EmailTemplates() {
  const [templates, setTemplates] = useState([]);
  const [editModal, setEditModal] = useState(false);
  const [createModal, setCreateModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: "", subject: "", body: "", variables: "" });

  useEffect(() => { fetchTemplates(); }, []);

  const fetchTemplates = async () => {
    try {
      const res = await api.get("/email-templates");
      setTemplates(Array.isArray(res.data) ? res.data : []);
    } catch { toast.error("Failed to fetch templates"); }
  };

  const openEdit = (t) => {
    setEditId(t.id);
    setForm({ name: t.name, subject: t.subject, body: t.body, variables: t.variables || "" });
    setEditModal(true);
  };

  const handleSave = async () => {
    try {
      if (editId) {
        await api.put(`/email-templates/${editId}`, form);
        toast.success("Template updated");
      } else {
        await api.post("/email-templates", form);
        toast.success("Template created");
      }
      setEditModal(false);
      setCreateModal(false);
      setEditId(null);
      setForm({ name: "", subject: "", body: "", variables: "" });
      fetchTemplates();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/email-templates/${id}`);
      toast.success("Template deleted");
      fetchTemplates();
    } catch { toast.error("Delete failed"); }
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Email Templates" subtitle="Manage email notification templates" />

      <div className="bg-surface border border-line rounded-2xl shadow-sm p-6 flex justify-between items-center">
        <p className="text-sm text-muted">Use <code className="bg-elevated border border-line px-2 py-0.5 rounded text-accent">{'{{variable}}'}</code> syntax for dynamic values</p>
        <button onClick={() => { setEditId(null); setForm({ name: "", subject: "", body: "", variables: "" }); setCreateModal(true); }}
          className="bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all">
          Create Template
        </button>
      </div>

      <div className="grid gap-6">
        {templates.length === 0 ? (
          <div className="bg-surface border border-line rounded-2xl shadow-sm p-10 text-center text-muted">
            No email templates yet
          </div>
        ) : templates.map((t) => (
          <div key={t.id} className="bg-surface border border-line rounded-2xl shadow-sm p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-ink">{t.name}</h3>
                <p className="text-sm text-muted mt-1">Subject: {t.subject}</p>
                {t.variables && <p className="text-xs text-muted mt-1">Variables: {t.variables}</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(t)}
                  className="bg-brand-soft text-brand px-4 py-2 rounded-xl text-sm font-medium hover:bg-brand hover:text-on-brand transition-all">
                  Edit
                </button>
                <button onClick={() => handleDelete(t.id)}
                  className="bg-danger-soft text-danger px-4 py-2 rounded-xl text-sm font-medium hover:bg-danger hover:text-on-brand transition-all">
                  Delete
                </button>
              </div>
            </div>
            <div className="mt-4 bg-elevated border border-line rounded-xl p-4 max-h-32 overflow-y-auto text-sm text-muted whitespace-pre-wrap">
              {t.body?.substring(0, 500)}{t.body?.length > 500 ? "..." : ""}
            </div>
            <div className="mt-3 text-xs text-muted">
              Created: {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "—"} | Updated: {t.updatedAt ? new Date(t.updatedAt).toLocaleDateString() : "—"}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={editModal || createModal} onClose={() => { setEditModal(false); setCreateModal(false); }} title={editId ? "Edit Template" : "Create Template"}>
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-muted">Name *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Template name" className="w-full mt-2 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand" />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Subject</label>
            <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="e.g. Welcome to {{company}}" className="w-full mt-2 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand" />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Variables (comma-separated)</label>
            <input value={form.variables} onChange={(e) => setForm({ ...form, variables: e.target.value })}
              placeholder="email, password, name" className="w-full mt-2 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand" />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">HTML Body</label>
            <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={12}
              placeholder="<html>...</html>"
              className="w-full mt-2 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand resize-none font-mono text-sm" />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button onClick={() => { setEditModal(false); setCreateModal(false); }} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
            <button onClick={handleSave} className="px-6 py-3 rounded-xl bg-brand text-on-brand hover:bg-brand-hover font-medium transition-all">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default EmailTemplates;
