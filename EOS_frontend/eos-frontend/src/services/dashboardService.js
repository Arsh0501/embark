import api from "./api";

export const getStats = async () => {
  const response = await api.get("/dashboard/stats");
  return response.data;
};

export const getAnalytics = async (months = 6) => {
  const response = await api.get("/dashboard/analytics", { params: { months } });
  return response.data;
};

export const getRecentActivities = async (limit = 10) => {
  const response = await api.get("/dashboard/recent-activities", { params: { limit } });
  return response.data;
};

export const getRecentApprovals = async (limit = 5) => {
  const response = await api.get("/dashboard/recent-approvals", { params: { limit } });
  return response.data;
};

export const getOnboardingProgress = async () => {
  const response = await api.get("/dashboard/onboarding-progress");
  return response.data;
};
