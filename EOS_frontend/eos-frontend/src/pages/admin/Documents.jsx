import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import SpinnerLoader from "../../components/loaders/SpinnerLoader";
import * as documentService from "../../services/documentService";
import * as employeeService from "../../services/employeeService";

const TABS = ["All Documents", "Categories", "Templates"];

function Documents() {
  const [activeTab, setActiveTab] = useState("All Documents");
  const [documents, setDocuments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [uploadModal, setUploadModal] = useState(false);
  const [uploadName, setUploadName] = useState("");
  const [uploadEmployeeId, setUploadEmployeeId] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadExpiry, setUploadExpiry] = useState("");
  const [uploadCategory, setUploadCategory] = useState("");
  const [selectedDocs, setSelectedDocs] = useState(new Set());
  const [catModal, setCatModal] = useState(false);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [tmplModal, setTmplModal] = useState(false);
  const [tmplName, setTmplName] = useState("");
  const [tmplDesc, setTmplDesc] = useState("");
  const [tmplContent, setTmplContent] = useState("");
  const [tmplCategory, setTmplCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchDocuments();
    employeeService.getEmployees().then((data) => {
      const list = Array.isArray(data) ? data : [];
      setEmployees(list.map((e) => ({
        id: e.id,
        name: `${e.firstName || ""} ${e.lastName || ""}`.trim(),
      })));
    }).catch(() => {});
    fetchCategories();
    fetchTemplates();
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await documentService.getAllDocuments();
      setDocuments(Array.isArray(data) ? data : []);
    } catch {
      setError(true);
      toast.error("Failed to fetch documents");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await documentService.getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch {}
  };

  const fetchTemplates = async () => {
    try {
      const data = await documentService.getTemplates();
      setTemplates(Array.isArray(data) ? data : []);
    } catch {}
  };

  const toggleSelect = (id) => {
    setSelectedDocs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedDocs.size === documents.length) {
      setSelectedDocs(new Set());
    } else {
      setSelectedDocs(new Set(documents.map((d) => d.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedDocs.size === 0) return;
    try {
      await documentService.bulkDeleteDocuments([...selectedDocs]);
      toast.success("Documents deleted");
      setSelectedDocs(new Set());
      fetchDocuments();
    } catch { toast.error("Bulk delete failed"); }
  };

  const handleVerify = async (id, status) => {
    try {
      await documentService.verifyDocument(id, status);
      toast.success(`Document ${status.toLowerCase()}`);
      fetchDocuments();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update");
    }
  };

  const handleDelete = async (id) => {
    try {
      await documentService.deleteDocument(id);
      toast.success("Document deleted");
      fetchDocuments();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete");
    }
  };

  const handleUpload = async () => {
    if (!uploadName.trim() || !uploadEmployeeId || !uploadFile) {
      toast.error("Please fill all required fields");
      return;
    }
    try {
      await documentService.uploadDocument(
        uploadName.trim(), Number(uploadEmployeeId), uploadFile,
        uploadExpiry || null, uploadCategory ? Number(uploadCategory) : null
      );
      toast.success("Document uploaded");
      setUploadModal(false);
      setUploadName(""); setUploadEmployeeId(""); setUploadFile(null);
      setUploadExpiry(""); setUploadCategory("");
      fetchDocuments();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Upload failed");
    }
  };

  const handleCreateCategory = async () => {
    if (!catName.trim()) return;
    try {
      await documentService.createCategory({ name: catName.trim(), description: catDesc.trim() });
      toast.success("Category created");
      setCatModal(false); setCatName(""); setCatDesc("");
      fetchCategories();
    } catch { toast.error("Failed to create category"); }
  };

  const handleCreateTemplate = async () => {
    if (!tmplName.trim()) return;
    try {
      await documentService.createTemplate({
        name: tmplName.trim(), description: tmplDesc.trim(),
        content: tmplContent, categoryId: tmplCategory ? Number(tmplCategory) : null,
      });
      toast.success("Template created");
      setTmplModal(false); setTmplName(""); setTmplDesc(""); setTmplContent(""); setTmplCategory("");
      fetchTemplates();
    } catch { toast.error("Failed to create template"); }
  };

  const getEmployeeName = (id) => {
    const emp = employees.find((e) => e.id === id);
    return emp ? emp.name : `Employee #${id}`;
  };

  const statusColor = (s) => {
    switch (s) {
      case "VERIFIED": return "bg-success-soft text-success";
      case "REJECTED": return "bg-danger-soft text-danger";
      default: return "bg-warning-soft text-warning";
    }
  };
  const isExpired = (date) => date && new Date(date) < new Date();
  const isExpiringSoon = (date) => {
    if (!date) return false;
    const d = new Date(date);
    const soon = new Date();
    soon.setDate(soon.getDate() + 30);
    return d > new Date() && d <= soon;
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Document Management" subtitle="Categories, templates, bulk upload & expiry tracking" />

      <div className="flex gap-2 border-b border-line">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-medium transition-all border-b-2 -mb-px ${
              activeTab === tab
                ? "border-brand text-accent"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "All Documents" && (
        <>
          <div className="bg-surface rounded-2xl border border-line shadow-sm p-6 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex gap-3 items-center">
              {selectedDocs.size > 0 && (
                <>
                  <span className="text-sm text-muted">{selectedDocs.size} selected</span>
                  <button onClick={handleBulkDelete} className="bg-danger-soft text-danger px-4 py-2 rounded-xl text-sm font-medium hover:opacity-80 transition-all">
                    Delete Selected
                  </button>
                  <button onClick={() => setSelectedDocs(new Set())} className="text-sm text-muted hover:text-ink">Clear</button>
                </>
              )}
            </div>
            <button onClick={() => setUploadModal(true)} className="bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all">
              Upload Document
            </button>
          </div>

          <div className="bg-surface rounded-2xl border border-line shadow-sm overflow-hidden">
            <div className="grid grid-cols-7 px-8 py-5 bg-elevated border-b border-line text-sm font-semibold text-ink">
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={selectedDocs.size === documents.length && documents.length > 0} onChange={toggleSelectAll} className="rounded" />
              </div>
              <span>Employee</span>
              <span>Document</span>
              <span>Category</span>
              <span>Expiry</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            <div>
              {loading && (
                <SpinnerLoader />
              )}
              {!loading && error && (
                <div className="px-8 py-10 text-center">
                  <p className="text-danger font-medium">Couldn't load documents. Try again.</p>
                  <button
                    onClick={fetchDocuments}
                    className="mt-4 bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all"
                  >
                    Retry
                  </button>
                </div>
              )}
              {!loading && !error && documents.length === 0 && (
                <div className="px-8 py-10 text-center text-muted">No documents found</div>
              )}
              {!loading && !error && documents.map((doc) => (
                <div key={doc.id} className="grid grid-cols-7 px-8 py-5 border-b border-line hover:bg-elevated transition-all text-sm">
                  <div className="flex items-center">
                    <input type="checkbox" checked={selectedDocs.has(doc.id)} onChange={() => toggleSelect(doc.id)} className="rounded" />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand shrink-0 flex items-center justify-center text-on-brand font-semibold text-xs">
                      {getEmployeeName(doc.employeeId)
                        .split(" ")
                        .map((p) => p[0] || "")
                        .join("")
                        .substring(0, 2)
                        .toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-ink">{getEmployeeName(doc.employeeId)}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-muted font-medium">{doc.documentName}</div>
                  <div className="flex items-center">
                    <span className="bg-elevated border border-line px-3 py-1.5 rounded-full text-xs font-medium text-muted">
                      {doc.categoryName || "Uncategorized"}
                    </span>
                  </div>
                  <div className="flex items-center">
                    {doc.expiryDate ? (
                      <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                        isExpired(doc.expiryDate) ? "bg-danger-soft text-danger" :
                        isExpiringSoon(doc.expiryDate) ? "bg-warning-soft text-warning" :
                        "bg-success-soft text-success"
                      }`}>
                        {isExpired(doc.expiryDate) ? "Expired" : new Date(doc.expiryDate).toLocaleDateString()}
                      </span>
                    ) : (
                      <span className="text-muted">N/A</span>
                    )}
                  </div>
                  <div className="flex items-center">
                    <span className={`px-3 py-1.5 rounded-xl text-xs font-medium ${statusColor(doc.verificationStatus)}`}>
                      {doc.verificationStatus}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleVerify(doc.id, "VERIFIED")} disabled={doc.verificationStatus === "VERIFIED"}
                      className="bg-success-soft text-success px-3 py-1.5 rounded-xl text-xs font-medium hover:opacity-80 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                      Approve
                    </button>
                    <button onClick={() => handleVerify(doc.id, "REJECTED")} disabled={doc.verificationStatus === "REJECTED"}
                      className="bg-danger-soft text-danger px-3 py-1.5 rounded-xl text-xs font-medium hover:opacity-80 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                      Reject
                    </button>
                    <button onClick={() => handleDelete(doc.id)}
                      className="bg-elevated border border-line text-muted px-3 py-1.5 rounded-xl text-xs font-medium hover:bg-surface transition-all">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === "Categories" && (
        <>
          <div className="bg-surface rounded-2xl border border-line shadow-sm p-6 flex justify-end">
            <button onClick={() => setCatModal(true)} className="bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all">
              Add Category
            </button>
          </div>
          <div className="bg-surface rounded-2xl border border-line shadow-sm overflow-hidden">
            <div className="grid grid-cols-3 px-8 py-5 bg-elevated border-b border-line text-sm font-semibold text-ink">
              <span>Name</span>
              <span>Description</span>
              <span>Actions</span>
            </div>
            {categories.length === 0 ? (
              <div className="px-8 py-10 text-center text-muted">No categories</div>
            ) : categories.map((cat) => (
              <div key={cat.id} className="grid grid-cols-3 px-8 py-5 border-b border-line hover:bg-elevated transition-all text-sm">
                <div className="flex items-center font-medium text-ink">{cat.name}</div>
                <div className="flex items-center text-muted">{cat.description || "-"}</div>
                <div className="flex items-center">
                  <button onClick={() => { documentService.deleteCategory(cat.id).then(() => { toast.success("Deleted"); fetchCategories(); }).catch(() => toast.error("Delete failed")); }}
                    className="bg-danger-soft text-danger px-3 py-1.5 rounded-xl text-xs font-medium hover:opacity-80 transition-all">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === "Templates" && (
        <>
          <div className="bg-surface rounded-2xl border border-line shadow-sm p-6 flex justify-end">
            <button onClick={() => setTmplModal(true)} className="bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all">
              Create Template
            </button>
          </div>
          <div className="bg-surface rounded-2xl border border-line shadow-sm overflow-hidden">
            <div className="grid grid-cols-5 px-8 py-5 bg-elevated border-b border-line text-sm font-semibold text-ink">
              <span>Name</span>
              <span>Category</span>
              <span>Content Preview</span>
              <span>Created By</span>
              <span>Actions</span>
            </div>
            {templates.length === 0 ? (
              <div className="px-8 py-10 text-center text-muted">No templates</div>
            ) : templates.map((t) => (
              <div key={t.id} className="grid grid-cols-5 px-8 py-5 border-b border-line hover:bg-elevated transition-all text-sm">
                <div className="flex items-center font-medium text-ink">{t.name}</div>
                <div className="flex items-center">
                  <span className="bg-elevated border border-line px-3 py-1.5 rounded-full text-xs text-muted">
                    {t.categoryName || "Uncategorized"}
                  </span>
                </div>
                <div className="flex items-center text-muted truncate max-w-[200px]">{t.content?.substring(0, 60) || "-"}</div>
                <div className="flex items-center text-muted">{t.createdBy || "-"}</div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { documentService.deleteTemplate(t.id).then(() => { toast.success("Deleted"); fetchTemplates(); }).catch(() => toast.error("Delete failed")); }}
                    className="bg-danger-soft text-danger px-3 py-1.5 rounded-xl text-xs font-medium hover:opacity-80 transition-all">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <Modal isOpen={uploadModal} onClose={() => setUploadModal(false)} title="Upload Document">
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-muted">Document Name *</label>
            <input type="text" value={uploadName} onChange={(e) => setUploadName(e.target.value)}
              placeholder="e.g. PAN Card" className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Employee *</label>
            <select value={uploadEmployeeId} onChange={(e) => setUploadEmployeeId(e.target.value)}
              className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none">
              <option value="">Select employee</option>
              {employees.map((emp) => (<option key={emp.id} value={emp.id}>{emp.name}</option>))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Category</label>
            <select value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)}
              className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none">
              <option value="">No category</option>
              {categories.map((cat) => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Expiry Date</label>
            <input type="date" value={uploadExpiry} onChange={(e) => setUploadExpiry(e.target.value)}
              className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">File *</label>
            <input type="file" onChange={(e) => setUploadFile(e.target.files[0])}
              className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-brand file:text-on-brand" />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button onClick={() => setUploadModal(false)} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
            <button onClick={handleUpload} className="px-6 py-3 rounded-xl bg-brand text-on-brand hover:bg-brand-hover font-medium transition-all">Upload</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={catModal} onClose={() => setCatModal(false)} title="Add Category">
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-muted">Name *</label>
            <input type="text" value={catName} onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Identity Documents" className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Description</label>
            <input type="text" value={catDesc} onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Optional description" className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none" />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button onClick={() => setCatModal(false)} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
            <button onClick={handleCreateCategory} className="px-6 py-3 rounded-xl bg-brand text-on-brand hover:bg-brand-hover font-medium transition-all">Create</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={tmplModal} onClose={() => setTmplModal(false)} title="Create Template">
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-muted">Name *</label>
            <input type="text" value={tmplName} onChange={(e) => setTmplName(e.target.value)}
              placeholder="e.g. Offer Letter" className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Description</label>
            <input type="text" value={tmplDesc} onChange={(e) => setTmplDesc(e.target.value)}
              placeholder="Template description" className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Category</label>
            <select value={tmplCategory} onChange={(e) => setTmplCategory(e.target.value)}
              className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none">
              <option value="">No category</option>
              {categories.map((cat) => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Content</label>
            <textarea value={tmplContent} onChange={(e) => setTmplContent(e.target.value)} rows={6}
              placeholder="Template content / HTML..."
              className="w-full mt-2 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none resize-none" />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button onClick={() => setTmplModal(false)} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
            <button onClick={handleCreateTemplate} className="px-6 py-3 rounded-xl bg-brand text-on-brand hover:bg-brand-hover font-medium transition-all">Create</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Documents;
