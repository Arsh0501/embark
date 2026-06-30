import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageHeader from "../../components/PageHeader";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import Pagination from "../../components/Pagination";
import ActionMenu from "../../components/ActionMenu";
import SpinnerLoader from "../../components/loaders/SpinnerLoader";
import * as departmentService from "../../services/departmentService";

const DEPARTMENTS_PER_PAGE = 5;

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");

  const [createModal, setCreateModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [newName, setNewName] = useState("");
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => { fetchDepartments(); }, []);

  useEffect(() => { setCurrentPage(1); }, [search]);

  const fetchDepartments = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await departmentService.getDepartments();
      setDepartments(Array.isArray(data) ? data : []);
    } catch {
      setError(true);
      toast.error("Failed to fetch departments");
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) { toast.error("Name is required"); return; }
    try {
      await departmentService.createDepartment({ name: newName.trim() });
      toast.success("Department created");
      setNewName("");
      setCreateModal(false);
      fetchDepartments();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create");
    }
  };

  const handleEdit = async () => {
    if (!editName.trim()) { toast.error("Name is required"); return; }
    try {
      await departmentService.updateDepartment(selected.id, { name: editName.trim() });
      toast.success("Department updated");
      setEditModal(false);
      setSelected(null);
      fetchDepartments();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update");
    }
  };

  const handleDelete = async () => {
    try {
      await departmentService.deleteDepartment(selected.id);
      toast.success("Department deleted");
      setDeleteModal(false);
      setSelected(null);
      fetchDepartments();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete");
    }
  };

  const filtered = departments
    .filter((d) => d.name?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const av = String(a[sortField] || "").toLowerCase();
      const bv = String(b[sortField] || "").toLowerCase();
      return sortOrder === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / DEPARTMENTS_PER_PAGE));
  const paginated = filtered.slice(
    (currentPage - 1) * DEPARTMENTS_PER_PAGE,
    currentPage * DEPARTMENTS_PER_PAGE
  );

  return (
    <div className="space-y-8">
      <PageHeader title="Departments" subtitle="Manage organization departments" />

      <div className="bg-surface rounded-2xl border border-line shadow-sm p-6 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
        <input
          type="text"
          placeholder="Search departments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none w-full md:w-[320px]"
        />
        <button
          onClick={() => { setNewName(""); setCreateModal(true); }}
          className="bg-brand text-on-brand hover:bg-brand-hover px-6 py-4 rounded-xl font-medium transition-all duration-300 hover:scale-[1.01]"
        >
          Add Department
        </button>
      </div>

      {loading ? (
        <div className="bg-surface rounded-2xl border border-line shadow-sm">
          <SpinnerLoader />
        </div>
      ) : error ? (
        <div className="bg-danger-soft border border-line rounded-2xl shadow-sm p-10 text-center">
          <p className="text-danger font-medium">Couldn't load departments. Try again.</p>
          <button
            onClick={fetchDepartments}
            className="mt-4 bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all"
          >
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-line shadow-sm p-10 text-center text-muted">
          No departments found
        </div>
      ) : (
      <DataTable
        columns={["Name", "Actions"]}
        data={paginated}
        onSort={handleSort}
        renderRow={(dept) => (
          <div
            key={dept.id}
            className="grid grid-cols-2 px-8 py-6 border-b border-line hover:bg-elevated transition-all"
          >
            <div className="flex items-center font-semibold text-ink">
              {dept.name}
            </div>
            <div className="flex items-center">
              <ActionMenu
                onEdit={() => { setSelected(dept); setEditName(dept.name); setEditModal(true); }}
                onDelete={() => { setSelected(dept); setDeleteModal(true); }}
              />
            </div>
          </div>
        )}
      />
      )}

      {!loading && !error && filtered.length > 0 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      )}

      <Modal isOpen={createModal} onClose={() => setCreateModal(false)} title="Create Department">
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-muted">Department Name</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Enter department name"
              className="w-full mt-3 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none"
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button onClick={() => setCreateModal(false)} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
            <button onClick={handleCreate} className="px-6 py-3 rounded-xl bg-brand text-on-brand hover:bg-brand-hover font-medium transition-all">Create</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={editModal} onClose={() => setEditModal(false)} title="Edit Department">
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-muted">Department Name</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full mt-3 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none"
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button onClick={() => setEditModal(false)} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
            <button onClick={handleEdit} className="px-6 py-3 rounded-xl bg-brand text-on-brand hover:bg-brand-hover font-medium transition-all">Save Changes</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Department">
        <div className="space-y-6">
          <p className="text-muted text-lg">
            Are you sure you want to delete <span className="font-bold">{selected?.name}</span>?
          </p>
          <div className="flex justify-end gap-4 pt-4">
            <button onClick={() => setDeleteModal(false)} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
            <button onClick={handleDelete} className="px-6 py-3 rounded-xl bg-danger text-on-brand font-medium transition-all">Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Departments;
