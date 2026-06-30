import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader";
import * as employeeService from "../../services/employeeService";

function OrgChart() {
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    employeeService.getOrgChart()
      .then((data) => setTree(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusColor = (status) => {
    switch (status) {
      case "ACTIVE": return "bg-success";
      case "PROBATION": return "bg-warning";
      case "ONBOARDING": return "bg-brand";
      case "ON_LEAVE": return "bg-purple-500";
      case "TERMINATED": return "bg-danger";
      default: return "bg-elevated";
    }
  };

  function TreeNode({ node }) {
    const hasChildren = node.children && node.children.length > 0;
    return (
      <div className="flex flex-col items-center">
        <div className="bg-surface border border-line rounded-2xl shadow-sm p-5 w-64 text-center hover:shadow-md transition-all">
          <div className="w-16 h-16 rounded-full bg-brand mx-auto mb-3 flex items-center justify-center text-on-brand text-xl font-semibold">
            {node.name?.charAt(0) || "?"}
          </div>
          <h3 className="font-semibold text-ink text-lg">{node.name}</h3>
          <p className="text-muted text-sm mt-1">{node.designation || "N/A"}</p>
          <p className="text-muted text-xs mt-1">{node.department}</p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <span className={`w-2.5 h-2.5 rounded-full ${statusColor(node.status)}`}></span>
            <span className="text-xs text-muted">{node.status || "N/A"}</span>
          </div>
        </div>
        {hasChildren && (
          <>
            <div className="w-0.5 h-8 bg-line"></div>
            <div className="flex flex-wrap justify-center gap-6">
              {node.children.map((child) => (
                <div key={child.id} className="flex flex-col items-center">
                  <div className="w-0.5 h-6 bg-line"></div>
                  <TreeNode node={child} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Organization Chart" subtitle="View your company hierarchy" />

      {loading ? (
        <div className="bg-surface border border-line rounded-2xl shadow-sm p-10 text-center text-muted">
          Loading...
        </div>
      ) : tree.length === 0 ? (
        <div className="bg-surface border border-line rounded-2xl shadow-sm p-10 text-center text-muted">
          No employees found. Create employees with managers to see the org chart.
        </div>
      ) : (
        <div className="bg-surface border border-line rounded-2xl shadow-sm p-10 overflow-x-auto">
          <div className="flex justify-center">
            {tree.length === 1 ? (
              <TreeNode node={tree[0]} />
            ) : (
              <div className="flex flex-wrap justify-center gap-8">
                {tree.map((node) => (
                  <div key={node.id} className="flex flex-col items-center">
                    <TreeNode node={node} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default OrgChart;
