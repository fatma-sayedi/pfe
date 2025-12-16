import axios from "axios";
import authHeader from "./auth-header";

const API_URL = "http://localhost:8080/api/admin/";

class AdminService {
  // User Management
  async deleteUser(id) {
    try {
      const response = await axios.delete(`${API_URL}users/${id}`, {
        headers: authHeader()
      });
      return response.data;
    } catch (error) {
      console.error("Erreur lors de la suppression de l'utilisateur : ", error);
      throw error;
    }
  }
 
 
   async updateUser(id, userData) {
    try {
      const response = await axios.patch(
        `${API_URL}users/${id}`,
        userData,
        {
          headers: {
            ...authHeader(),
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error("Erreur lors de la modification de l'utilisateur : ", error);
      throw error;
    }
  }

  // Garde Management
  async getAllGardes() {
    try {
      const response = await axios.get(`${API_URL}gardes`, {
        headers: authHeader()
      });
      return response.data;
    } catch (error) {
      this.handleError(error, "fetching gardes");
      throw error;
    }
  }

  async getGardeById(id) {
    try {
      const response = await axios.get(`${API_URL}gardes/${id}`, {
        headers: authHeader()
      });
      return response.data;
    } catch (error) {
      this.handleError(error, "fetching garde details");
      throw error;
    }
  }

  async checkDoctorAvailability(doctorId, startDate, endDate) {
    try {
      const response = await axios.get(`${API_URL}doctors/${doctorId}/availability`, {
        params: { startDate, endDate },
        headers: authHeader()
      });
      return response.data;
    } catch (error) {
      this.handleError(error, "checking doctor availability");
      throw error;
    }
  }

  async addGarde(gardeData) {
    try {
      const response = await axios.post(`${API_URL}gardes`, gardeData, {
        headers: authHeader()
      });
      return response.data;
    } catch (error) {
      this.handleError(error, "adding garde");
      throw error;
    }
  }

  async deleteGarde(gardeId) {
    try {
      const response = await axios.delete(`${API_URL}gardes/${gardeId}`, {
        headers: authHeader()
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        const errorMessage = error.response.data.message || 
                           `Erreur ${error.response.status} lors de la suppression`;
        throw new Error(errorMessage);
      } else {
        throw new Error("Erreur réseau ou serveur indisponible");
      }
    }
  }

  async generateAutoPlanning(planningData) {
    try {
      const response = await axios.post(`${API_URL}gardes/generate`, planningData, {
        headers: authHeader()
      });
      return response.data;
    } catch (error) {
      this.handleError(error, "generating planning");
      throw error;
    }
  }

  // Exchange Management
  async requestGardeExchange(exchangeData) {
    try {
      const response = await axios.post(`${API_URL}gardes/exchange`, exchangeData, {
        headers: authHeader()
      });
      return response.data;
    } catch (error) {
      this.handleError(error, "requesting exchange");
      throw error;
    }
  }

  async getPendingExchangeRequests() {
    try {
      const response = await axios.get(`${API_URL}gardes/exchange-requests`, {
        headers: authHeader()
      });
      return response.data;
    } catch (error) {
      this.handleError(error, "fetching pending exchanges");
      throw error;
    }
  }

  async validateExchangeRequest(validationData) {
    try {
      const response = await axios.post(
        `${API_URL}gardes/validate-exchange`, 
        validationData, 
        { headers: authHeader() }
      );
      return response.data;
    } catch (error) {
      this.handleError(error, "validating exchange");
      throw error;
    }
  }
  
// statistics
async getGardeStatsByService() {
  try {
    const response = await axios.get(`${API_URL}gardes/stats/service`, {
      headers: authHeader()
    });
    console.log("Réponse de l'API:", response.data); 
    return response.data;
  } catch (error) {
    this.handleError(error, "fetching garde statistics");
    throw error;
  }
}

async getMostSolicitedDoctors(limit = 5, startDate = null, endDate = null) {
  try {
    const params = { limit };
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    const response = await axios.get(`${API_URL}gardes/stats/medecins`, {
      params,
      headers: authHeader()
    });
    return response.data;
  } catch (error) {
    this.handleError(error, "fetching most solicited doctors");
    throw error;
  }
}

async getTotalDoctors() {
  try {
    const response = await axios.get(`${API_URL}doctors/count`, {
      headers: authHeader()
    });
    return response.data.total;
  } catch (error) {
    this.handleError(error, "fetching total doctors count");
    throw error;
  }
}

async getAvailableDoctors() {
   try {
    const response = await axios.get(`${API_URL}doctors/available`, {
      headers: authHeader()
    });
    return response.data.count || response.data.total || response.data;
  } catch (error) {
    this.handleError(error, "fetching available doctors count");
    throw error;
  }
}



  handleError(error, context) {
    const errorMessage = error.response?.data?.message || 
                        error.message || 
                        `Unknown error occurred while ${context}`;
    
    console.error(`Error ${context}:`, {
      message: errorMessage,
      status: error.response?.status,
      data: error.response?.data
    });
  }
}



export default new AdminService();