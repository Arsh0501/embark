import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

// Columns that don't represent sortable data.
const NON_SORTABLE = new Set(["actions", "action", ""]);

function columnKey(column) {
  return column === "Employee" ? "name" : column.toLowerCase();
}

function DataTable({ columns, data, renderRow, onSort }) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const handleSort = (column) => {
    const key = columnKey(column);
    const dir = sortKey === key && sortDir === "asc" ? "desc" : "asc";
    setSortKey(key);
    setSortDir(dir);
    onSort?.(key, dir);
  };

  return (
    <div className="bg-surface rounded-2xl border border-line shadow-sm overflow-hidden">

      {/* HEADER */}
      <div
        className="grid px-8 py-5 bg-elevated border-b border-line"
        style={{
          gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
        }}
      >
        {columns.map((column, index) => {
          const key = columnKey(column);
          const sortable = !NON_SORTABLE.has(column.trim().toLowerCase());
          const active = sortable && sortKey === key;

          if (!sortable) {
            return (
              <span key={index} className="font-semibold text-ink text-left">
                {column}
              </span>
            );
          }

          return (
            <button
              key={index}
              onClick={() => handleSort(column)}
              className={`group flex items-center gap-1 font-semibold text-left transition-colors ${
                active ? "text-accent" : "text-ink hover:text-accent"
              }`}
            >
              {column}
              {active ? (
                sortDir === "asc" ? (
                  <ChevronUp size={15} />
                ) : (
                  <ChevronDown size={15} />
                )
              ) : (
                <ChevronUp
                  size={15}
                  className="opacity-0 group-hover:opacity-40 transition-opacity"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* BODY */}
      <div>
        {data.map((item, index) => renderRow(item, index))}
      </div>
    </div>
  );
}

export default DataTable;
