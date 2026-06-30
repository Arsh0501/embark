import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

function StatCard({ title, value, change, changeColor = "text-muted", featured = false, to }) {
  const Wrapper = to ? Link : "div";
  const wrapperProps = to ? { to } : {};

  return (
    <Wrapper
      {...wrapperProps}
      className={`group block rounded-2xl p-7 border transition-all duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:-translate-y-2 hover:scale-[1.02] ${
        featured
          ? "bg-brand border-brand text-on-brand shadow-lg shadow-brand/30 hover:shadow-2xl hover:shadow-brand/45"
          : "bg-surface border-line shadow-sm hover:shadow-xl hover:border-brand/40"
      } ${to ? "cursor-pointer" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={`text-sm font-medium ${featured ? "text-on-brand/80" : "text-muted"}`}>
          {title}
        </p>
        <span
          className={`w-8 h-8 rounded-full grid place-items-center transition-all duration-300 group-hover:rotate-12 ${
            featured
              ? "bg-on-brand/15 text-on-brand group-hover:bg-on-brand/25"
              : "bg-elevated text-muted group-hover:bg-brand-soft group-hover:text-brand"
          }`}
        >
          <ArrowUpRight size={16} />
        </span>
      </div>

      <h1 className={`text-4xl md:text-5xl font-semibold mt-6 tracking-tight ${featured ? "text-on-brand" : "text-ink"}`}>
        {value}
      </h1>

      <p className={`text-sm mt-5 ${featured ? "text-on-brand/80" : changeColor}`}>
        {change}
      </p>
    </Wrapper>
  );
}

export default StatCard;
