import api from "./api";

export const getAllDocuments = async () => {
  const response = await api.get("/documents");
  return response.data;
};

export const getEmployeeDocuments = async (employeeId) => {
  const response = await api.get(`/documents/employee/${employeeId}`);
  return response.data;
};

export const uploadDocument = async (documentName, employeeId, file, expiryDate, categoryId) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("documentName", documentName);
  formData.append("employeeId", employeeId);
  if (expiryDate) formData.append("expiryDate", expiryDate);
  if (categoryId) formData.append("categoryId", categoryId);
  const response = await api.post("/documents/upload", formData);
  return response.data;
};

export const downloadDocument = async (documentId) => {
  const response = await api.get(`/documents/download/${documentId}`, {
    responseType: "blob",
  });
  return response.data;
};

export const verifyDocument = async (documentId, status) => {
  const response = await api.put(`/documents/${documentId}/verify`, { status });
  return response.data;
};

export const deleteDocument = async (documentId) => {
  await api.delete(`/documents/${documentId}`);
};

export const bulkDeleteDocuments = async (ids) => {
  await api.delete("/documents/bulk", { data: { ids } });
};

export const getMyDocuments = async () => {
  const response = await api.get("/documents/my");
  return response.data;
};

export const uploadMyDocument = async (documentName, file, expiryDate, categoryId) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("documentName", documentName);
  if (expiryDate) formData.append("expiryDate", expiryDate);
  if (categoryId) formData.append("categoryId", categoryId);
  const response = await api.post("/documents/my/upload", formData);
  return response.data;
};

export const getCategories = async () => {
  const response = await api.get("/documents/categories");
  return response.data;
};

export const createCategory = async (data) => {
  const response = await api.post("/documents/categories", data);
  return response.data;
};

export const deleteCategory = async (id) => {
  await api.delete(`/documents/categories/${id}`);
};

export const getTemplates = async () => {
  const response = await api.get("/documents/templates");
  return response.data;
};

export const createTemplate = async (data) => {
  const response = await api.post("/documents/templates", data);
  return response.data;
};

export const updateTemplate = async (id, data) => {
  const response = await api.put(`/documents/templates/${id}`, data);
  return response.data;
};

export const deleteTemplate = async (id) => {
  await api.delete(`/documents/templates/${id}`);
};
