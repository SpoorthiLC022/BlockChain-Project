import { supabase } from './supabaseClient';
import { authService } from './authService';
import { ethers } from 'ethers';
import { ServiceError } from '../utils/ServiceError';

export const userService = {
  getProfile: async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return null;

      const { data: profiles, error } = await supabase
        .from('users')
        .select('id, name, email, role, wallet_address, created_at')
        .eq('id', user.id);
      
      if (error) throw new Error(error.message);

      const profile = profiles && profiles[0] ? profiles[0] : null;
      if (!profile) return null;

      return {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        walletAddress: profile.wallet_address,
        createdAt: profile.created_at
      };
    } catch (error) {
      console.error('Error fetching profile from Supabase', error);
      return null;
    }
  },

  updateProfile: async ({ name, email, password }) => {
    try {
      const user = authService.getCurrentUser();
      if (!user) throw new ServiceError('Unauthenticated', ServiceError.AUTH_FAILED);

      // Input validation — prevents .trim() crash on undefined
      if (!name || typeof name !== 'string' || !name.trim()) {
        throw new ServiceError('Name is required', ServiceError.VALIDATION_ERROR);
      }

      const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
      // Email is required for email/password accounts, optional for wallet-only accounts
      if (!user.walletAddress && !trimmedEmail) {
        throw new ServiceError('Email is required', ServiceError.VALIDATION_ERROR);
      }
      if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        throw new ServiceError('Invalid email format', ServiceError.VALIDATION_ERROR);
      }

      // 1. Optional password update in Supabase Auth
      if (password) {
        const { error: authErr } = await supabase.auth.updateUser({ password });
        if (authErr) throw new Error(authErr.message);
      }

      // 2. Profile table update in custom public schema
      const updates = {
        name: name.trim(),
        ...(trimmedEmail ? { email: trimmedEmail } : {}),
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', user.id);

      if (error) throw new Error(error.message);

      // 3. Update localStorage cache
      const updatedUser = {
        ...user,
        name: name.trim(),
        ...(trimmedEmail ? { email: trimmedEmail } : {})
      };
      localStorage.setItem('puremark_user', JSON.stringify(updatedUser));

      return {
        message: 'Profile updated successfully.',
        user: updatedUser
      };
    } catch (error) {
      console.error('Error updating profile in Supabase', error);
      throw error;
    }
  },

  linkWalletAddress: async (walletAddress) => {
    try {
      const user = authService.getCurrentUser();
      if (!user) throw new ServiceError('Unauthenticated', ServiceError.AUTH_FAILED);

      // Validate Ethereum address format
      if (!walletAddress || !ethers.utils.isAddress(walletAddress)) {
        throw new ServiceError('Invalid Ethereum wallet address format', ServiceError.VALIDATION_ERROR);
      }

      const { data, error } = await supabase
        .from('users')
        .update({ 
          wallet_address: walletAddress.toLowerCase(), 
          updated_at: new Date().toISOString() 
        })
        .eq('id', user.id);

      if (error) throw new Error(error.message);

      // Update localStorage cache
      const updatedUser = {
        ...user,
        walletAddress: walletAddress.toLowerCase()
      };
      localStorage.setItem('puremark_user', JSON.stringify(updatedUser));

      return updatedUser;
    } catch (error) {
      console.error('Error linking wallet address in Supabase', error);
      throw error;
    }
  }
};
