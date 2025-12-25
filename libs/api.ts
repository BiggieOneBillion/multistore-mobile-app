import axios from "axios";
import { router } from "expo-router";

const api = axios.create({
  baseURL: "http://192.168.100.52:5050/v1", // Replace with your API base URL
  // baseURL: "http://192.168.249.209:5050/v1", // Replace with your API base URL
  // baseURL: "https://store-backend-3eir.onrender.com/v1", // Replace with your API base URL
  // baseURL: "http://localhost/v1", // Replace with your API base URLr
  timeout: 10000, // Optional: Set a request timeout (in ms)
  headers: {
    "Content-Type": "application/json",
    "X-Platform": "mobile",
    "X-App-Version": "1.0.0",
  },
});

// Add request interceptor to dynamically set headers
api.interceptors.request.use(
  (config) => {
    // You can add dynamic headers here
    config.headers["X-Request-Time"] = new Date().toISOString();
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      error.response?.data?.message === "Please authenticate"
    ) {
      // Clear any stored auth tokens or user data here

      // Redirect to login screen
      router.replace("/(tabs)/auth-re-login");
    }
    return Promise.reject(error);
  }
);

export default api;
