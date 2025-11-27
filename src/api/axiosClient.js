import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081/api/v1";

console.log(' API URL configurada:', API_URL);

const axiosClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
  withCredentials: false,
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    console.log(` ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Error en la petición:', error);
    return Promise.reject(error);
  }
);

axiosClient.interceptors.response.use(
  (res) => {
    console.log(` ${res.config.method?.toUpperCase()} ${res.config.url} - ${res.status}`);
    return res;
  },
  (err) => {
    // Mejorar el manejo de errores
    if (err.response) {
      // El servidor respondió con un código de estado fuera del rango 2xx
      console.error(` Error ${err.response.status}:`, err.response.data);
    } else if (err.request) {
      // La petición se hizo pero no se recibió respuesta
      console.error('Error de red - No se pudo conectar al servidor');
      console.error('URL intentada:', err.config?.url);
      console.error('Base URL:', err.config?.baseURL);
      
      err.response = {
        data: { 
          message: `Error de conexión con el servidor (${err.config?.baseURL || API_URL}). Verifica que el backend esté corriendo en el puerto 8081.` 
        }
      };
    } else {
      // Algo pasó al configurar la petición
      console.error(' Error al configurar la petición:', err.message);
      err.response = {
        data: { message: err.message || 'Error desconocido' }
      };
    }
    return Promise.reject(err);
  }
);

export default axiosClient;
