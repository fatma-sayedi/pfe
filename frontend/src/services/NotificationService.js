import axios from "axios";
import authHeader from "./auth-header";

const API_URL = "http://localhost:8080/api/notifications";

class NotificationService {
  getUserNotifications(userId) {
    return axios.get(`${API_URL}/user/${userId}`, { headers: authHeader() });
  }

  getUnreadCount(userId) {
    return axios.get(`${API_URL}/user/${userId}/count`, { headers: authHeader() });
  }

  markAsRead(notificationId) {
    return axios.put(`${API_URL}/${notificationId}/read`, {}, { headers: authHeader() });
  }

  markAllAsRead(userId) {
    return axios.put(`${API_URL}/user/${userId}/read-all`, {}, { headers: authHeader() });
  }
}

export default new NotificationService();