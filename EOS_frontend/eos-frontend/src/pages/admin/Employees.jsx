import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import PageHeader from "../../components/PageHeader";
import Modal from "../../components/Modal";
import CreateEmployeeForm from "../../components/CreateEmployeeForm";
import Pagination from "../../components/Pagination";
import DataTable from "../../components/DataTable";
import ActionMenu from "../../components/ActionMenu";
import EditEmployeeForm from "../../components/EditEmployeeForm";
import SpinnerLoader from "../../components/loaders/SpinnerLoader";
import api from "../../services/api";
import { createEmployee, deleteEmployee } from "../../services/employeeService";

const EMPLOYEES_PER_PAGE = 5;

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [deleteModal, setDeleteModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const fileInputRef = useRef(null);
  const [searchParams] = useSearchParams();

  // Seed the search box from the navbar's ?search= query param.
  useEffect(() => {
    const q = searchParams.get("search");
    if (q) setSearch(q);
  }, [searchParams]);

  useEffect(() => { setCurrentPage(1); }, [search, departmentFilter]);

  useEffect(() => { fetchEmployees(); }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await api.get("/employees");
      const data = Array.isArray(response.data) ? response.data : [];
      const formatted = data.map((emp) => ({
        id: emp.id,
        firstName: emp.firstName || "",
        lastName: emp.lastName || "",
        name: `${emp.firstName || ""} ${emp.lastName || ""}`.trim(),
        email: emp.email || "",
        role: emp.designation || "PENDING",
        department: emp.department,
        departmentId: emp.departmentId || "",
        status: emp.status,
      }));
      setEmployees(formatted);
    } catch {
      setError(true);
      toast.error("Failed to fetch employees");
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

  const handleDeleteEmployee = async () => {
    try {
      await deleteEmployee(selectedEmployee.id);
      toast.success(`${selectedEmployee.name} deleted`);
      setDeleteModal(false);
      setSelectedEmployee(null);
      fetchEmployees();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete");
    }
  };

  const handleCreateEmployee = async (employeeData) => {
    try {
      await createEmployee(employeeData);
      toast.success("Employee created successfully");
      await fetchEmployees();
      setOpenModal(false);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create employee");
    }
  };

  const handleSaveEmployee = () => {
    fetchEmployees();
  };

  const filteredEmployees = useMemo(() => {
    let filtered = employees.filter((employee) => {
      const matchesSearch = employee.name.toLowerCase().includes(search.toLowerCase());
      const matchesDepartment = departmentFilter === "All" || employee.department === departmentFilter;
      return matchesSearch && matchesDepartment;
    });

    if (sortField) {
      filtered.sort((a, b) => {
        const aValue = String(a[sortField] || "").toLowerCase();
        const bValue = String(b[sortField] || "").toLowerCase();
        return sortOrder === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      });
    }
    return filtered;
  }, [employees, search, departmentFilter, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / EMPLOYEES_PER_PAGE));
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * EMPLOYEES_PER_PAGE,
    currentPage * EMPLOYEES_PER_PAGE
  );

  return (
    <div className="space-y-8">
      <PageHeader title="Employees" subtitle="Manage organization employees" />

      <div className="bg-surface rounded-2xl border border-line shadow-sm p-6 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none w-full md:w-[320px]"
          />
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none"
          >
            <option value="All">All Departments</option>
            {[...new Set(employees.map((e) => e.department))].filter(Boolean).map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const formData = new FormData();
                formData.append("file", file);
                const res = await api.post("/bulk/import", formData);
                toast.success(res.data);
                fetchEmployees();
              } catch (err) {
                toast.error(err?.response?.data || "Import failed");
              }
              e.target.value = "";
            }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-elevated border border-line text-ink px-5 py-4 rounded-xl font-medium transition-all hover:bg-surface"
          >
            Import CSV
          </button>
          <button
            onClick={async () => {
              try {
                const res = await api.get("/bulk/export", { responseType: "blob" });
                const url = window.URL.createObjectURL(new Blob([res.data]));
                const link = document.createElement("a");
                link.href = url;
                link.setAttribute("download", "employees.csv");
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
                toast.success("Export complete");
              } catch {
                toast.error("Export failed");
              }
            }}
            className="bg-elevated border border-line text-ink px-5 py-4 rounded-xl font-medium transition-all hover:bg-surface"
          >
            Export CSV
          </button>
          <button
            onClick={() => setOpenModal(true)}
            className="bg-brand text-on-brand hover:bg-brand-hover px-6 py-4 rounded-xl font-medium transition-all duration-300 hover:scale-[1.01]"
          >
            Add Employee
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-surface rounded-2xl border border-line shadow-sm">
          <SpinnerLoader />
        </div>
      ) : error ? (
        <div className="bg-danger-soft border border-line rounded-2xl shadow-sm p-10 text-center">
          <p className="text-danger font-medium">Couldn't load employees. Try again.</p>
          <button
            onClick={fetchEmployees}
            className="mt-4 bg-brand text-on-brand hover:bg-brand-hover px-6 py-3 rounded-xl font-medium transition-all"
          >
            Retry
          </button>
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-line shadow-sm p-10 text-center text-muted">
          No employees found
        </div>
      ) : (
      <DataTable
        columns={["Employee", "Role", "Department", "Status", "Actions"]}
        data={paginatedEmployees}
        onSort={handleSort}
        renderRow={(employee, index) => (
          <div
            key={employee.id || index}
            className="grid grid-cols-5 px-8 py-6 border-b border-line hover:bg-elevated transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-brand flex items-center justify-center text-on-brand font-semibold">
                {((employee.firstName?.[0] || "") + (employee.lastName?.[0] || "")).toUpperCase()}
              </div>
              <div>
                <h2 className="font-semibold text-ink">{employee.name}</h2>
                <p className="text-sm text-muted mt-1">{employee.email}</p>
              </div>
            </div>
            <div className="flex items-center text-muted font-medium">{employee.role}</div>
            <div className="flex items-center">
              <span className="bg-brand-soft text-brand px-4 py-2 rounded-full text-sm font-medium">
                {employee.department}
              </span>
            </div>
            <div className="flex items-center">
              <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                employee.status === "Active" || employee.status === "ACTIVE"
                  ? "bg-success-soft text-success"
                  : employee.status === "ONBOARDING"
                  ? "bg-warning-soft text-warning"
                  : "bg-brand-soft text-brand"
              }`}>
                {employee.status}
              </span>
            </div>
            <div className="flex items-center">
              <ActionMenu
                onEdit={() => { setSelectedEmployee(employee); setEditModal(true); }}
                onDelete={() => { setSelectedEmployee(employee); setDeleteModal(true); }}
              />
            </div>
          </div>
        )}
      />
      )}

      {!loading && !error && filteredEmployees.length > 0 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      )}

      <Modal isOpen={openModal} onClose={() => setOpenModal(false)} title="Create New Employee">
        <CreateEmployeeForm onCreate={handleCreateEmployee} onClose={() => setOpenModal(false)} />
      </Modal>

      <Modal isOpen={editModal} onClose={() => setEditModal(false)} title="Edit Employee">
        {selectedEmployee && (
          <EditEmployeeForm employee={selectedEmployee} onSave={handleSaveEmployee} onClose={() => setEditModal(false)} />
        )}
      </Modal>

      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Employee">
        <div className="space-y-6">
          <p className="text-muted text-lg">
            Are you sure you want to delete <span className="font-bold">{selectedEmployee?.name}</span>?
          </p>
          <div className="flex justify-end gap-4 pt-4">
            <button onClick={() => setDeleteModal(false)} className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium">Cancel</button>
            <button onClick={handleDeleteEmployee} className="px-6 py-3 rounded-xl bg-danger text-on-brand font-medium transition-all">Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Employees;
