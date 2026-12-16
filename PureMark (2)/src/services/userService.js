import axios from 'axios';
import { authService } from './authService';

const API_URL = 'http://localhost:5000/api/users';

const getHeaders = () => ({
  headers: { Authorization: `Bearer ${authService.getToken()}` }
});

export const userService = {
  getProfile: async () => {
    try {
      const response = await axios.get(`${API_URL}/me`, getHeaders());
      return response.data;
    } catch (error) {
      console.error('Error fetching profile', error);
      return null;
    }
  },

  updateProfile: async ({ name, email, password }) => {
    const payload = { name, email };
    if (password) payload.password = password;

    const response = await axios.put(`${API_URL}/update-profile`, payload, getHeaders());
    return response.data; // { message, user }
  }
};
