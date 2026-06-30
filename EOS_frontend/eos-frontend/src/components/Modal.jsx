function Modal({
  isOpen,
  onClose,
  title,
  children,
}) {

  if (!isOpen) return null;

  return (

    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >

      {/* MODAL BOX */}

      <div
        className="w-full max-w-2xl bg-surface rounded-2xl border border-line shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >

        {/* HEADER */}

        <div className="flex items-center justify-between px-7 py-5 border-b border-line">

          <h2 className="text-xl font-semibold text-ink">

            {title}

          </h2>

          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg bg-elevated border border-line text-muted hover:text-ink hover:bg-brand-soft transition-colors"
          >

            ✕

          </button>

        </div>

        {/* CONTENT */}

        <div className="p-7">

          {children}

        </div>

      </div>

    </div>
  );
}

export default Modal;
