function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}) {

  return (

    <div className="flex items-center justify-between mt-8">

      {/* INFO */}

      <p className="text-muted">

        Page {currentPage} of {totalPages}

      </p>

      {/* BUTTONS */}

      <div className="flex items-center gap-3">

        <button
          onClick={() =>
            onPageChange(currentPage - 1)
          }
          disabled={currentPage === 1}
          className="px-5 py-3 rounded-xl bg-elevated border border-line text-ink disabled:opacity-50"
        >

          Previous

        </button>

        <button
          onClick={() =>
            onPageChange(currentPage + 1)
          }
          disabled={currentPage === totalPages}
          className="px-5 py-3 rounded-xl bg-brand text-on-brand hover:bg-brand-hover disabled:opacity-50"
        >

          Next

        </button>

      </div>

    </div>
  );
}

export default Pagination;