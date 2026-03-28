// api/axios.js
import axios from "axios";

// ✅ Create a single axios instance
const api = axios.create({
  baseURL: "http://localhost:5000/api", // backend API
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    // Try admin token first
    const adminInfo = JSON.parse(localStorage.getItem("adminInfo")) ||
                      JSON.parse(sessionStorage.getItem("adminInfo"));
    
    // If no admin token, fallback to user token
    const userInfo = JSON.parse(localStorage.getItem("userInfo")) ||
                     JSON.parse(sessionStorage.getItem("userInfo"));

    const token = adminInfo?.token || userInfo?.token;

    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
      console.log("JWT attached:", token); // optional debug
    } else {
      console.log("No JWT token found");
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Response interceptor to catch unauthorized errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("adminInfo");
      sessionStorage.removeItem("adminInfo");
      localStorage.removeItem("userInfo");
      sessionStorage.removeItem("userInfo");
      window.location.href = "/login"; // redirect to login
    }
    return Promise.reject(error);
  }
);

export default api;