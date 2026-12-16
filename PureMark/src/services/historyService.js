import { supabase } from './supabaseClient';
import { authService } from './authService';

export const historyService = {
  getHistory: async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return [];

      const { data: history, error } = await supabase
        .from('verification_history')
        .select('*')
        .eq('user_id', user.id);
      
      if (error) throw new Error(error.message);

      return (history || []).map(item => ({
        id: item.id,
        serial: item.product_id,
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
        user_id: user ? user.id : null,
        product_id: record.serial,
        method: record.method,
        result: record.result,
        timestamp: new Date().toISOString()
      };

      const { data, error } = await supabase.from('verification_history').insert(payload);
      if (error) throw new Error(error.message);

      return data;
    } catch (error) {
      console.error("Error adding history", error);
      return null;
    }
  },

  getStats: async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return { total: 0, authentic: 0, fake: 0 };

      // Fetch only the 'result' column instead of SELECT * — reduces payload
      const { data: history, error } = await supabase
        .from('verification_history')
        .select('result')
        .eq('user_id', user.id);

      if (error) throw new Error(error.message);

      const records = history || [];
      let authentic = 0;
      let fake = 0;
      // Single-pass counting instead of two separate .filter() calls
      for (const item of records) {
        if (item.result === 'Authentic') authentic++;
        else if (item.result === 'Fake') fake++;
      }

      return { total: records.length, authentic, fake };
    } catch (error) {
      console.error("Error computing stats", error);
      return { total: 0, authentic: 0, fake: 0 };
    }
  }
};
