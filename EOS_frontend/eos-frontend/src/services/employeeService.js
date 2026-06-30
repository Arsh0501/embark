import api from "./api";

export const getEmployees = async () => {
  const response = await api.get(
    "/employees"
  );

  return response.data;
};

export const getEmployeeById = async (id) => {
  const response = await api.get(
    `/employees/${id}`
  );

  return response.data;
};

export const createEmployee = async (
  employeeData
) => {

  const response =
    await api.post(
      "/employees",
      employeeData
    );

  return response.data;
};
export const updateEmployee = async (id, data) => {
  const response = await api.put(`/employees/${id}`, data);
  return response.data;
};

export const deleteEmployee = async (id) => {
  await api.delete(`/employees/${id}`);
};

export const getProfile =
  async () => {

    const response =
      await api.get(
        "/employees/profile"
      );

    return response.data;
  };

export const updateProfile =
  async (data) => {

    const response =
      await api.put(
        "/employees/profile",
        data
      );

    return response.data;
  };

export const getOrgChart = async () => {
  const response = await api.get("/employees/org-chart");
  return response.data;
};

export const changeEmployeeStatus = async (id, status, reason = "") => {
  const response = await api.put(`/employees/${id}/status`, { status, reason });
  return response.data;
};