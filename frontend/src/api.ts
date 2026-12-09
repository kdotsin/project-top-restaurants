import axios from "axios";

// every call to our backend goes through this, the vite proxy sends /api to the server
const api = axios.create({ baseURL: "/api" });

// attach the saved token to every request, so pages don't have to remember to
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// our backend sends errors as { message }, fall back to a general message
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message;
  }
  return "Something went wrong. Please try again.";
}

export default api;
