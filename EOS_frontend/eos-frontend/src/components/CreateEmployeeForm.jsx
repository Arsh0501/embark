import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as departmentService from "../services/departmentService";
import * as employeeService from "../services/employeeService";

function CreateEmployeeForm({ onClose, onCreate }) {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      departmentId: "",
      dateOfJoining: "",
      employmentType: "FULL_TIME",
      reportingManagerId: "",
    },
  });

  useEffect(() => {
    departmentService.getDepartments().then((data) => {
      setDepartments(Array.isArray(data) ? data : []);
    }).catch(() => {});
    employeeService.getEmployees().then((data) => {
      setEmployees(Array.isArray(data) ? data : []);
    }).catch(() => {});
  }, []);

  const onSubmit = async (data) => {
    try {
      await onCreate({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        departmentId: Number(data.departmentId),
        dateOfJoining: data.dateOfJoining || null,
        employmentType: data.employmentType,
        reportingManagerId: data.reportingManagerId ? Number(data.reportingManagerId) : null,
      });
      reset();
    } catch (error) {
      console.error("Employee creation failed:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium text-muted">First Name</label>
          <input
            type="text"
            placeholder="Enter first name"
            className="w-full mt-3 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            {...register("firstName", { required: "First name is required" })}
          />
          {errors.firstName && <p className="text-danger text-sm mt-2">{errors.firstName.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium text-muted">Last Name</label>
          <input
            type="text"
            placeholder="Enter last name"
            className="w-full mt-3 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            {...register("lastName", { required: "Last name is required" })}
          />
          {errors.lastName && <p className="text-danger text-sm mt-2">{errors.lastName.message}</p>}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-muted">Email Address</label>
        <input
          type="email"
          placeholder="Enter email address"
          className="w-full mt-3 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
          {...register("email", {
            required: "Email is required",
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email address" },
          })}
        />
        {errors.email && <p className="text-danger text-sm mt-2">{errors.email.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium text-muted">Department</label>
          <select
            className="w-full mt-3 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            {...register("departmentId", { required: "Department is required" })}
          >
            <option value="">Select a department</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
          {errors.departmentId && <p className="text-danger text-sm mt-2">{errors.departmentId.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium text-muted">Employment Type</label>
          <select
            className="w-full mt-3 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            {...register("employmentType")}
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
            className="w-full mt-3 bg-elevated border border-line text-ink placeholder:text-muted px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            {...register("dateOfJoining")}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-muted">Reporting Manager</label>
          <select
            className="w-full mt-3 bg-elevated border border-line text-ink px-5 py-4 rounded-xl outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            {...register("reportingManagerId")}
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
          Create Employee
        </button>
      </div>
    </form>
  );
}

export default CreateEmployeeForm;
