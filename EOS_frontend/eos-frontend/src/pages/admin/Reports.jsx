import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";
import PageHeader from "../../components/PageHeader";
import api from "../../services/api";

const COLORS = ["#326295", "#7d9bc1", "#003a70", "#a7bcd6", "#1e88c7", "#0b2240"];

function NoData() {
  return (
    <div className="h-[300px] flex items-center justify-center text-muted text-sm">
      No data available
    </div>
  );
}

function Reports() {
  const [tab, setTab] = useState("overview");
  const [deptData, setDeptData] = useState([]);
  const [statusData, setStatusData] = useState([]);
  const [docStatusData, setDocStatusData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [activityData, setActivityData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/analytics/employees-by-department"),
      api.get("/analytics/employees-by-status"),
      api.get("/analytics/documents-by-status"),
      api.get("/analytics/monthly-onboarding"),
      api.get("/analytics/activity-timeline"),
    ]).then(([dept, status, docStatus, monthly, activity]) => {
      setDeptData(dept.data || []);
      setStatusData(status.data || []);
      setDocStatusData(docStatus.data || []);
      setMonthlyData(monthly.data || []);
      setActivityData(activity.data || []);
    }).catch(() => toast.error("Failed to load analytics"))
    .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    try {
      const res = await api.get("/analytics/export");
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "report.json"; a.click();
      a.remove(); window.URL.revokeObjectURL(url);
      toast.success("Report exported");
    } catch { toast.error("Export failed"); }
  };

  const tabs = ["overview", "employees", "documents", "timeline"];

  const hasData = (d) => Array.isArray(d) && d.length > 0;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <PageHeader title="Reports & Analytics" subtitle="Data-driven insights" />
        <button onClick={handleExport}
          className="bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all">
          Export Report
        </button>
      </div>

      <div className="flex gap-2 border-b border-line">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-6 py-3 text-sm font-medium transition-all border-b-2 -mb-px capitalize ${
              tab === t ? "border-brand text-accent" : "border-transparent text-muted"
            }`}>
            {t}
          </button>
        ))}
      </div>

      {loading && (
        <div className="bg-surface border border-line rounded-2xl p-10 text-center text-muted">Loading...</div>
      )}

      {!loading && tab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface border border-line rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-ink mb-4">Employees by Department</h3>
            {hasData(deptData) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={deptData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#326295" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <NoData />}
          </div>

          <div className="bg-surface border border-line rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-ink mb-4">Employees by Status</h3>
            {hasData(statusData) ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {statusData.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <NoData />}
          </div>

          <div className="bg-surface border border-line rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-ink mb-4">Documents by Status</h3>
            {hasData(docStatusData) ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={docStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {docStatusData.map((_, idx) => <Cell key={idx} fill={COLORS[(idx + 2) % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <NoData />}
          </div>

          <div className="bg-surface border border-line rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-ink mb-4">Monthly Onboarding</h3>
            {hasData(monthlyData) ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#326295" strokeWidth={3} dot={{ fill: "#326295" }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <NoData />}
          </div>
        </div>
      )}

      {!loading && tab === "employees" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface border border-line rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-ink mb-4">Department Distribution</h3>
            {hasData(deptData) ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={deptData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#326295" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <NoData />}
          </div>
          <div className="bg-surface border border-line rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-ink mb-4">Status Breakdown</h3>
            {hasData(statusData) ? (
            <div className="space-y-4">
              {statusData.map((s, i) => (
                <div key={s.name} className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                  <span className="flex-1 text-ink">{s.name}</span>
                  <span className="font-semibold text-ink">{s.value}</span>
                </div>
              ))}
            </div>
            ) : <NoData />}
          </div>
        </div>
      )}

      {!loading && tab === "documents" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface border border-line rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-ink mb-4">Document Verification Status</h3>
            {hasData(docStatusData) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={docStatusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {docStatusData.map((_, idx) => <Cell key={idx} fill={COLORS[(idx + 3) % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <NoData />}
          </div>
        </div>
      )}

      {!loading && tab === "timeline" && (
        <div className="bg-surface border border-line rounded-2xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-ink mb-4">Activity Timeline</h3>
          {hasData(activityData) ? (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#7d9bc1" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <NoData />}
        </div>
      )}
    </div>
  );
}

export default Reports;
