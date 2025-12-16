import axios from 'axios';
import authHeader from './auth-header';

const API_URL = 'http://localhost:8080/api/contraintes/';

class ContrainteService {
  getDefaultConstraints() {
    return {
      reposMinimum: 24,    // Notez le camelCase pour correspondre au backend
      maxGardesMois: 8,
      joursMaxConsecutifs: 3,
      dureeMaxGarde: 24
    };
  }

  getConstraints() {
    return axios.get(API_URL, { headers: authHeader() })
      .then(response => {
        if (response.data && response.data.length > 0) {
          return response.data[0]; // Prend la première contrainte
        }
        return this.getDefaultConstraints();
      });
  }

  updateConstraints(id, constraints) {
    return axios.put(API_URL + id, constraints, { headers: authHeader() });
  }

  createConstraints(constraints) {
    return axios.post(API_URL, constraints, { headers: authHeader() });
  }
}

export default new ContrainteService();