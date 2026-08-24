import { ITask } from "@/types/task";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL 
  ? `${process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")}/api`
  : "http://localhost:5000/api";// Helper to attach JWT token from localStorage to headers
function getAuthHeaders(): Record<string, string> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    // If token is invalid or expired, clear storage and redirect to login
    if (response.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Error ${response.status}: Action failed`);
  }
  return response.json();
}

// Extract actual task or array from any Express response wrapper
function unwrapTaskData(res: any): any {
  if (Array.isArray(res)) return res.map(normalizeTask);
  if (Array.isArray(res.tasks)) return res.tasks.map(normalizeTask);
  if (Array.isArray(res.data)) return res.data.map(normalizeTask);
  if (res.task) return normalizeTask(res.task);
  if (res.data?.task) return normalizeTask(res.data.task);
  if (res.data) return normalizeTask(res.data);
  return normalizeTask(res);
}

function normalizeTask(t: any) {
  if (!t) return t;
  return {
    ...t,
    _id: t._id || t.id,
    title: t.title || t.name || "Untitled Task",
    status: t.status || (t.completed ? "completed" : "pending"),
    priority: t.priority || "medium",
  };
}

// --- AUTH APIS ---
export async function registerUser(data: { name: string; email: string; password: string }) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<any>(res);
}

export async function loginUser(data: { email: string; password: string }) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<any>(res);
}

// --- TASK APIS ---
export async function getTasks() {
  const res = await fetch(`${API_BASE_URL}/tasks`, {
    headers: getAuthHeaders(),
    cache: "no-store",
  });
  const raw = await handleResponse<any>(res);
  return unwrapTaskData(raw);
}

// In src/services/api.ts

export async function createTask(taskData: { 
  title: string; 
  priority: string; 
  status?: string; 
}) {
  const res = await fetch(`${API_BASE_URL}/tasks`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(taskData),
  });
  const raw = await handleResponse<any>(res);
  return unwrapTaskData(raw);
}

export async function updateTask(id: string, updates: Partial<ITask>) {
  const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(updates),
  });
  const raw = await handleResponse<any>(res);
  return unwrapTaskData(raw);
}

export async function deleteTask(id: string) {
  const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return handleResponse<any>(res);
}