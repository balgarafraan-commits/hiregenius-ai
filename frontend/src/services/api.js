import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000" });

api.interceptors.request.use((c) => {
  const t = localStorage.getItem("hg_token");
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (e.response?.status === 401 && !e.config.url.startsWith("/auth/")) {
      localStorage.removeItem("hg_token");
      window.location.href = "/login";
    }
    return Promise.reject(e);
  }
);

export const errMsg = (e) => {
  const d = e.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x.msg).join(", ");
  return e.code === "ERR_NETWORK" ? "Cannot reach the server. Is the backend running?" : "Something went wrong";
};

export const authApi = {
  register: (b) => api.post("/auth/register", b),
  login: (email, password) => api.post("/auth/login", new URLSearchParams({ username: email, password })),
  me: () => api.get("/users/me"),
  update: (b) => api.patch("/users/me", b),
};
export const resumeApi = {
  list: () => api.get("/resume/"),
  upload: (file) => {
    const f = new FormData();
    f.append("file", file);
    return api.post("/resume/upload", f);
  },
};
export const jobsApi = {
  list: () => api.get("/jobs/"),
  create: (b) => api.post("/jobs/", b),
  match: (resume_id) => api.post("/jobs/match", { resume_id }),
  gap: (resume_id, role) => api.get("/jobs/skill-gap", { params: { resume_id, role } }),
};
export const interviewApi = { generate: (b) => api.post("/interview/generate", b) };
export const assistantApi = { chat: (message, history) => api.post("/assistant/chat", { message, history }) };
export default api;
