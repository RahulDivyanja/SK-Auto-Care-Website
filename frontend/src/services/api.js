import axios from "axios";
const API = axios.create({
  baseURL:
    import.meta.env.MODE === "production"
      ? import.meta.env.VITE_API_URL
      : "http://localhost:3000/api",
});

// Ensure FormData requests are not JSON-stringified and allow the browser
// to set the multipart Content-Type boundary.
API.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    if (config.headers) {
      // remove Content-Type so browser/axios can set the proper boundary
      delete config.headers["Content-Type"];
    }
  }
  return config;
});

export default API;