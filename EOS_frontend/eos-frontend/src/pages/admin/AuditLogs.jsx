import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageHeader from "../../components/PageHeader";
import SpinnerLoader from "../../components/loaders/SpinnerLoader";
import api from "../../services/api";

function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [actionFilter, setActionFilter] = useState("");
  const [entityFilter, setEntityFilter] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [actionSummary, setActionSummary] = useState({});

  useEffect(() => {
    fetchLogs();
    api.get("/audit/actions").then((r) => setActionSummary(r.data || {})).catch(() => {});
  }, [page]);

  const fetchLogs = async () => {
    setLoading(true);
    setError(false);
    try {
      const params = { page, size: 25 };
      if (actionFilter) params.action = actionFilter;
      if (entityFilter) params.entityType = entityFilter;
      if (userFilter) params.performedBy = userFilter;
      const res = await api.get("/audit", { params });
      setLogs(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch {
      setError(true);
      toast.error("Failed to fetch audit logs");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(0);
    fetchLogs();
  };

  const actionColor = (action) => {
    if (action?.includes("CREATE") || action?.includes("INITIATED") || action?.includes("UPLOAD")) return "bg-success-soft text-success";
    if (action?.includes("DELETE") || action?.includes("TERMINATED")) return "bg-danger-soft text-danger";
    if (action?.includes("UPDATE") || action?.includes("VERIFIED") || action?.includes("REJECTED") || action?.includes("COMPLETED")) return "bg-brand-soft text-brand";
    return "bg-elevated border border-line text-muted";
  };

  return (
    <div className="space-y-8">
      <PageHeader title="Audit Logs" subtitle="Track all system activities and changes" />

      <div className="bg-surface rounded-2xl border border-line shadow-sm p-6">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="text-xs font-medium text-muted mb-1 block">Action</label>
            <input value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}
              placeholder="e.g. CREATE" className="bg-elevated border border-line text-ink px-4 py-3 rounded-xl outline-none w-40" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted mb-1 block">Entity Type</label>
            <input value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)}
              placeholder="e.g. EMPLOYEE" className="bg-elevated border border-line text-ink px-4 py-3 rounded-xl outline-none w-40" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted mb-1 block">Performed By</label>
            <input value={userFilter} onChange={(e) => setUserFilter(e.target.value)}
              placeholder="email" className="bg-elevated border border-line text-ink px-4 py-3 rounded-xl outline-none w-40" />
          </div>
          <button onClick={handleSearch}
            className="bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all">
            Search
          </button>
          <button onClick={() => { setActionFilter(""); setEntityFilter(""); setUserFilter(""); setPage(0); }}
            className="bg-elevated border border-line text-ink px-6 py-3 rounded-xl font-medium transition-all">
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(actionSummary).slice(0, 8).map(([action, count]) => (
          <div key={action} className="bg-surface rounded-2xl border border-line shadow-sm p-4 text-center">
            <p className="text-2xl font-semibold text-ink">{count}</p>
            <p className="text-xs text-muted mt-1">{action}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface rounded-2xl border border-line shadow-sm overflow-hidden">
        <div className="grid grid-cols-6 px-8 py-5 bg-elevated border-b border-line text-sm font-semibold text-ink">
          <span>Timestamp</span>
          <span>Action</span>
          <span>Entity</span>
          <span>Entity ID</span>
          <span>Performed By</span>
          <span>Details</span>
        </div>
        <div>
          {loading ? (
            <SpinnerLoader />
          ) : error ? (
            <div className="px-8 py-10 text-center">
              <p className="text-danger font-medium">Couldn't load audit logs. Try again.</p>
              <button
                onClick={fetchLogs}
                className="mt-4 bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all"
              >
                Retry
              </button>
            </div>
          ) : logs.length === 0 ? (
            <div className="px-8 py-10 text-center text-muted">No audit logs found</div>
          ) : logs.map((log) => (
            <div key={log.id} className="grid grid-cols-6 px-8 py-4 border-b border-line hover:bg-elevated transition-all text-sm">
              <div className="flex items-center text-muted text-xs">
                {new Date(log.timestamp).toLocaleString()}
              </div>
              <div className="flex items-center">
                <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${actionColor(log.action)}`}>
                  {log.action}
                </span>
              </div>
              <div className="flex items-center text-muted">{log.entityType}</div>
              <div className="flex items-center text-muted">{log.entityId || "-"}</div>
              <div className="flex items-center text-muted">{log.performedBy}</div>
              <div className="flex items-center text-muted truncate max-w-[250px]" title={log.details}>
                {log.details || "-"}
              </div>
            </div>
          ))}
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-3">
          <button disabled={page === 0} onClick={() => setPage(page - 1)}
            className="px-5 py-3 rounded-xl bg-elevated border border-line text-ink font-medium disabled:opacity-50">
            Previous
          </button>
          <span className="flex items-center text-sm text-muted">Page {page + 1} of {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}
            className="px-5 py-3 rounded-xl bg-elevated border border-line text-ink font-medium disabled:opacity-50">
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default AuditLogs;
