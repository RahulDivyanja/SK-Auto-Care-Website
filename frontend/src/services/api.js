import axios from "axios";
const API = axios.create({
  baseURL:
     import.meta.env.MODE === "production"
      ? import.meta.env.VITE_API_URL
      : "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});


export default API;