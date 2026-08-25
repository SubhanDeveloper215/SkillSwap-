import axios from "axios";

// A single axios instance used by the whole app.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5055/api",
});

// Interceptor: automatically attach the JWT token (if we have one)
// to the Authorization header of every request.
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem("skillswap_user");
  if (stored) {
    const { token } = JSON.parse(stored);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
