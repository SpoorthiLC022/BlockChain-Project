import axios from 'axios';
import { authService } from './authService';

const API_URL = 'http://localhost:5000/api/products';

const getHeaders = () => {
  const token = authService.getToken();
  return {
    headers: { Authorization: `Bearer ${token}` }
  };
};

export const productService = {
  verifyProduct: async (productId, method) => {
    try {
      const response = await axios.post(`${API_URL}/verify`, { productId, method }, getHeaders());
      return response.data; // { result: 'Authentic'|'Fake', message, product? }
    } catch (error) {
      console.error("Error verifying product", error);
      return { result: 'Fake', message: 'Verification failed or service unavailable.' };
    }
  },

  trackProduct: async (productId) => {
    try {
      const response = await axios.get(`${API_URL}/track/${productId}`, getHeaders());
      return response.data; // { product, timeline }
    } catch (error) {
      console.error("Error tracking product", error);
      return null;
    }
  }
};
