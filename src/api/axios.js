import axios from "axios";

const api = axios.create({
    baseURL: " https://payroll-backend-esmi.onrender.com"   //"http://localhost:8081"
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// If the server rejects our token, clear the stale session and send the
// user back to login instead of leaving the app stuck on failed requests.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            const onLoginPage = window.location.pathname === "/login" || window.location.pathname === "/";
            if (!onLoginPage) {
                localStorage.removeItem("token");
                localStorage.removeItem("role");
                localStorage.removeItem("email");
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default api;
