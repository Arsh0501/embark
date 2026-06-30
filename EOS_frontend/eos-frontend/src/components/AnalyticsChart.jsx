import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from "recharts";
import { useTheme } from "../context/ThemeContext";

function AnalyticsChart({ data = [] }) {
  const { darkMode } = useTheme();

  const colors = darkMode
    ? {
        axis: "#94aac6",
        barTop: "#5b9bd8",
        barBottom: "#1e4f86",
        cursor: "rgba(79,143,208,0.12)",
        tooltipBg: "#0e2238",
        tooltipBorder: "#2a4a6b",
      }
    : {
        axis: "#5b7390",
        barTop: "#2f6193",
        barBottom: "#9bb6d4",
        cursor: "rgba(50,98,149,0.08)",
        tooltipBg: "#ffffff",
        tooltipBorder: "#c9d6e3",
      };

  return (
    <div className="bg-surface rounded-2xl p-8 border border-line shadow-sm hover:shadow-md transition-shadow duration-300 h-full flex flex-col">
      <div className="mb-6 shrink-0">
        <h2 className="text-lg md:text-xl font-semibold text-ink">
          Workflow Analytics
        </h2>
        <p className="text-muted mt-1">
          Monthly onboarding performance
        </p>
      </div>
      <div className="flex-1 min-h-[200px]">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted">
            No data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors.barTop} />
                  <stop offset="100%" stopColor={colors.barBottom} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="month"
                tick={{ fill: colors.axis }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: colors.cursor, radius: 8 }}
                contentStyle={{
                  backgroundColor: colors.tooltipBg,
                  borderColor: colors.tooltipBorder,
                  borderRadius: "0.75rem",
                  color: darkMode ? "#e8eef6" : "#0b2240",
                }}
              />
              <Bar dataKey="count" radius={[10, 10, 4, 4]} fill="url(#barGradient)" maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default AnalyticsChart;
