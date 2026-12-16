import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

export const authService = {
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });
      if (response.data.token) {
        localStorage.setItem('puremark_user', JSON.stringify(response.data.user));
        localStorage.setItem('puremark_token', response.data.token);
        return response.data.user;
      }
      return null;
    } catch (error) {
      console.error("Login error", error.response?.data || error.message);
      return null;
    }
  },

  signup: async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/signup`, userData);
      if (response.data.token) {
        localStorage.setItem('puremark_user', JSON.stringify(response.data.user));
        localStorage.setItem('puremark_token', response.data.token);
        return response.data.user;
      }
      return null;
    } catch (error) {
      console.error("Signup error", error.response?.data || error.message);
      return null;
    }
  },

  logout: () => {
    localStorage.removeItem('puremark_user');
    localStorage.removeItem('puremark_token');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('puremark_user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (e) {
        return null;
      }
    }
    return null;
  },

  getToken: () => {
    return localStorage.getItem('puremark_token');
  }
};
