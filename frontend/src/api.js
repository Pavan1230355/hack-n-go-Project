import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 20000
});

export const createDocument = async (payload) => {
  const response = await api.post("/api/documents", payload);
  return response.data;
};

export const generateEmbeddings = async () => {
  const response = await api.post("/api/generate-embeddings", {});
  return response.data;
};

export const searchDocuments = async (query, topK) => {
  const response = await api.post("/api/search", { query, topK });
  return response.data;
};

export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post("/api/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return response.data;
};

export const seedDatabase = async () => {
  const response = await api.post("/api/seed", {});
  return response.data;
};

export const getAnalyticsDaily = async () => {
  const response = await api.get("/api/analytics/daily");
  return response.data;
};

export const getAnalyticsSummary = async () => {
  const response = await api.get("/api/analytics/summary");
  return response.data;
};
