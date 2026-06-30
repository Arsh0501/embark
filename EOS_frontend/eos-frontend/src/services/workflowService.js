import api from "./api";

export const getActiveProcesses = async () => {
  const response = await api.get("/workflow/active");
  return response.data;
};

export const getEmployeeWorkflow = async (employeeId) => {
  const response = await api.get(`/workflow/employee/${employeeId}`);
  return response.data;
};

export const startWorkflow = async (employeeId) => {
  const response = await api.post(`/workflow/start/${employeeId}`);
  return response.data;
};

export const completeTask = async (taskId, decision, comment = "") => {
  const response = await api.post("/workflow/complete", { taskId, decision, comment });
  return response.data;
};

export const getApprovalStats = async () => {
  const response = await api.get("/workflow/approval-stats");
  return response.data;
};

export const getMyWorkflow = async () => {
  const response = await api.get("/workflow/my-status");
  return response.data;
};

export const resubmitForReview = async () => {
  const response = await api.post("/workflow/resubmit");
  return response.data;
};

export const getSlaOverview = async () => {
  const response = await api.get("/workflow/sla-overview");
  return response.data;
};

export const setTaskSla = async (taskId, dueDate) => {
  await api.put(`/workflow/${taskId}/sla`, { dueDate });
};
