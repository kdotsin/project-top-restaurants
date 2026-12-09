import axios from "axios";

// on Render VITE_API_URL is the backend's address. Locally it isn't set,
// so we use /api and the vite proxy sends it to the backend
let baseURL = "/api";
if (import.meta.env.VITE_API_URL) {
  baseURL = import.meta.env.VITE_API_URL;
}

// every call to our backend goes through this
const api = axios.create({ baseURL });

// attach the saved token to every request, so pages don't have to remember to
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// a 401 means the token is missing, expired, or invalid: clear it and go to the log in page.
// a full page load (not navigate) also resets everything the app had in memory
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// our backend sends errors as { message }, fall back to a general message
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message;
  }
  return "Something went wrong. Please try again.";
}

export default api;
