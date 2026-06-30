import { useEffect, useRef, useState } from "react";

function ActionMenu({ onEdit, onDelete, editLabel = "Edit", deleteLabel = "Delete" }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="w-10 h-10 rounded-xl bg-elevated border border-line text-ink hover:bg-brand-soft transition-all"
      >
        ⋮
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-44 bg-surface border border-line rounded-xl shadow-xl overflow-hidden z-50">
          <button
            onClick={() => { onEdit?.(); setOpen(false); }}
            className="w-full text-left px-5 py-4 text-ink hover:bg-elevated transition-all"
          >
            {editLabel}
          </button>
          <button
            onClick={() => { onDelete?.(); setOpen(false); }}
            className="w-full text-left px-5 py-4 text-danger hover:bg-danger-soft transition-all"
          >
            {deleteLabel}
          </button>
        </div>
      )}
    </div>
  );
}

export default ActionMenu;
