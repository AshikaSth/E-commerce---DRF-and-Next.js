"use client";
import axios from "axios";
import {refreshToken} from  "@/utils/auth"
import {toast} from "sonner";

export const axiosPublic = axios.create({
  baseURL: "http://localhost:8000/api/ecom/",
  withCredentials: true, // needed for cookies
});

export const axiosAuth = axios.create({
  baseURL: "http://localhost:8000/api/ecom/",
  withCredentials: true, // needed for cookies
});

let isRefreshing = false;
let failedQueue = [];
const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = []
}

axiosAuth.interceptors.response.use(
  res => res,
  async err => {
    const originalRequest = err.config;

    if (
      err.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/login") &&
      !originalRequest.url.includes("/logout") &&
      !originalRequest.url.includes("/refresh")
    ) {
      originalRequest._retry = true;

      if(isRefreshing){
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = `Bearer ${token}`;
            return axiosAuth(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }
      isRefreshing = true;

      try {
        const newAccessToken = await refreshToken(); 
        processQueue(null, newAccessToken);
        originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
        return axiosAuth(originalRequest);
      } catch (err) {
        processQueue(err, null);
        toast.error("Session expired. Please log in again.");
       
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(err);
  }
)