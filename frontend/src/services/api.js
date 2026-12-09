

import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Automatically attach the authentication token.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("careerconnect_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Let Axios set the correct multipart boundary for FormData.
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  } else if (config.data && typeof config.data === "object") {
    config.headers["Content-Type"] = "application/json";
  }

  return config;
});

export default api;


