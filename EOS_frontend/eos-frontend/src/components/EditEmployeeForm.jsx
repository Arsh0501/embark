import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as departmentService from "../services/departmentService";
import * as employeeService from "../services/employeeService";

function EditEmployeeForm({ employee, onClose, onSave }) {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    firstName: employee.firstName || "",
    lastName: employee.lastName || "",
    email: employee.email || "",
    departmentId: employee.departmentId || "",
    dateOfJoining: employee.dateOfJoining || "",
    employmentType: employee.employmentType || "FULL_TIME",
    reportingManagerId: employee.reportingManagerId || "",
  });

  useEffect(() => {
    departmentService.getDepartments().then((data) => {
      setDepartments(Array.isArray(data) ? data : []);
    }).catch(() => {});
    employeeService.getEmployees().then((data) => {
      setEmployees(Array.isArray(data) ? data : []);
    }).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updated = await employeeService.updateEmployee(employee.id, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        departmentId: Number(formData.departmentId),
        dateOfJoining: formData.dateOfJoining || null,
        employmentType: formData.employmentType,
        reportingManagerId: formData.reportingManagerId ? Number(formData.reportingManagerId) : null,
      });
      toast.success("Employee updated");
      onSave(updated);
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update employee");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium text-muted">First Name</label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            className="w-full mt-3 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-muted">Last Name</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            className="w-full mt-3 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-muted">Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className="w-full mt-3 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
        />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium text-muted">Department</label>
          <select
            name="departmentId"
            value={formData.departmentId}
            onChange={handleChange}
            className="w-full mt-3 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          >
            <option value="">Select a department</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-muted">Employment Type</label>
          <select
            name="employmentType"
            value={formData.employmentType}
            onChange={handleChange}
            className="w-full mt-3 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          >
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERN">Intern</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium text-muted">Date of Joining</label>
          <input
            type="date"
            name="dateOfJoining"
            value={formData.dateOfJoining}
            onChange={handleChange}
            className="w-full mt-3 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-muted">Reporting Manager</label>
          <select
            name="reportingManagerId"
            value={formData.reportingManagerId}
            onChange={handleChange}
            className="w-full mt-3 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          >
            <option value="">None</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="px-6 py-3 rounded-xl bg-elevated border border-line text-ink font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-medium transition-all"
        >
          Save Changes
        </button>
      </div>
    </form>
  );
}

export default EditEmployeeForm;
