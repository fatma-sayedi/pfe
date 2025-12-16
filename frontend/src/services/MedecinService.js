import axios from "axios";
import authHeader from "./auth-header";

const api = axios.create({
  baseURL: "http://localhost:8080/api/medecin/",
  headers: {
    "Content-Type": "application/json",
  },
});


api.interceptors.request.use(
  (config) => {
    const token = authHeader()?.Authorization;
    if (token) {
      config.headers.Authorization = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

class MedecinService {
  
  async getGardes() {
    try {
      const response = await api.get("gardes");
      return response.data;
    } catch (error) {
      console.error("Erreur API:", error.response?.data);
      throw error;
    }
  }

  async changePassword(userId, currentPassword, newPassword) {
    try {
      const response = await api.put(`users/${userId}/change-password`, {
        currentPassword,
        newPassword
      });
      return response.data;
    } catch (error) {
      console.error("Erreur lors du changement de mot de passe:", error.response?.data);
      throw error;
    }
  }

 
}

export default new MedecinService();
