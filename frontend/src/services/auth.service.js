import axios from "axios";

const API_URL = "http://localhost:8080/api/auth/";

class AuthService {
  login(username, password) {
    return axios
      .post(API_URL + "signin", {
        username,
        password,
      })
      .then((response) => {
        
        if (response.data.accessToken) {
      
          localStorage.setItem("user", JSON.stringify(response.data));
        }

        return response.data;
      });
  }

  logout() {
    localStorage.removeItem("user");
  }

  register(username, email, password, speciality) {
    return axios.post(API_URL + "signup", {
      username,
      email,
      password,
      speciality,
    });
  }

  getCurrentUser() {
    return JSON.parse(localStorage.getItem("user"));
  }

  getUsers() {
    return axios.get(API_URL + "users"); 
  }
}

export default new AuthService();
