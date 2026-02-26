import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ─── Employee APIs ───────────────────────────────────────────

export const getEmployees = () => api.get("/api/employees/");

export const getEmployee = (employeeId) =>
  api.get(`/api/employees/${employeeId}`);

export const createEmployee = (data) => api.post("/api/employees/", data);

export const deleteEmployee = (employeeId) =>
  api.delete(`/api/employees/${employeeId}`);

// ─── Attendance APIs ─────────────────────────────────────────

export const markAttendance = (data) => api.post("/api/attendance/", data);

export const getAttendance = (employeeId, date) => {
  const params = date ? { date } : {};
  return api.get(`/api/attendance/${employeeId}`, { params });
};

export const getAttendanceSummary = (employeeId) =>
  api.get(`/api/attendance/${employeeId}/summary`);

// ─── Dashboard API ───────────────────────────────────────────

export const getDashboard = () => api.get("/api/dashboard/");

export default api;
