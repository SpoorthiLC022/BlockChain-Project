import axios from 'axios';
import { authService } from './authService';

const API_URL = 'http://localhost:5000/api/history';

const getHeaders = () => {
  const token = authService.getToken();
  return {
    headers: { Authorization: `Bearer ${token}` }
  };
};

export const historyService = {
  getHistory: async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return [];
      
      const response = await axios.get(`${API_URL}/user/${user.id}`, getHeaders());
      // Map MongoDB _id and transform data for UI
      return response.data.map(item => ({
        id: item._id,
        serial: item.productId,
        method: item.method,
        result: item.result,
        date: new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date(item.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
      }));
    } catch (error) {
      console.error("Error fetching history", error);
      return [];
    }
  },
  
  addHistoryRecord: async (record) => {
    try {
      const user = authService.getCurrentUser();
      const payload = {
        userId: user ? user.id : undefined,
        productId: record.serial,
        method: record.method,
        result: record.result
      };
      const response = await axios.post(`${API_URL}/add`, payload, getHeaders());
      return response.data;
    } catch (error) {
      console.error("Error adding history", error);
      return null;
    }
  },

  getStats: async () => {
    try {
      const history = await historyService.getHistory();
      return {
        total: history.length,
        authentic: history.filter(item => item.result === 'Authentic').length,
        fake: history.filter(item => item.result === 'Fake').length
      };
    } catch (error) {
      return { total: 0, authentic: 0, fake: 0 };
    }
  }
};
