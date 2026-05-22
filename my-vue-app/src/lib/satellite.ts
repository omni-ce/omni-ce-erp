import axios from "axios";

const satellite = axios.create({
  headers: {
    "Content-Type": "application/json",
  },
});

// request interceptor
satellite.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      const role_selected = localStorage.getItem("role_selected");
      console.log({
        role_selected,
      });
      if (role_selected) {
        config.headers["x-role-selected"] = role_selected;
      }
    } catch {
      // ignore parse errors
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// response interceptor
satellite.interceptors.response.use(
  (response) => {
    // header: x-new-token
    const newToken = response.headers["x-new-token"] as string | undefined; // like refresh token
    if (newToken) {
      localStorage.setItem("token", newToken);
    }
    return response;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default satellite;
