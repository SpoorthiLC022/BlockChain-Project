import { ethers } from 'ethers';
import { supabase } from './supabaseClient';
import { generateSecureNonce, generateUUID } from '../utils/crypto';
import { ServiceError } from '../utils/ServiceError';

export const authService = {
  login: async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);

      // Fetch additional profile data from custom users table
      let { data: profiles, error: profileErr } = await supabase
        .from('users')
        .select('*')
        .eq('email', email);
      
      let profile = profiles && profiles[0] ? profiles[0] : null;

      // Robust profile auto-creation:
      // If profile record does not exist in public.users table but user is authenticated, create it now!
      if (!profile && data.user) {
        console.log("Profile not found in public.users table for logged-in user. Auto-creating profile...");
        const newProfile = {
          id: data.user.id,
          name: data.user.user_metadata?.name || email.split('@')[0],
          email: email,
          role: data.user.user_metadata?.role || 'Customer',
          wallet_address: null
        };
        
        try {
          const { error: insError } = await supabase.from('users').insert(newProfile);
          if (!insError) {
            profile = newProfile;
          } else {
            console.warn("Failed to auto-create public profile row:", insError.message);
          }
        } catch (insEx) {
          console.warn("Exception auto-creating public profile row:", insEx.message);
        }
      }
      
      const user = {
        id: data.user.id,
        email: data.user.email,
        name: profile?.name || data.user.user_metadata?.name || data.user.email.split('@')[0],
        role: profile?.role || data.user.user_metadata?.role || 'Customer',
        walletAddress: profile?.wallet_address
      };

      localStorage.setItem('puremark_user', JSON.stringify(user));
      localStorage.setItem('puremark_token', data.session.access_token);
      return user;
    } catch (error) {
      console.error("Login error:", error.message);
      throw new ServiceError(error.message || 'Login failed', ServiceError.AUTH_FAILED, error);
    }
  },

  signup: async (userData) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            name: userData.name,
            role: userData.role
          }
        }
      });
      if (error) throw new Error(error.message);

      // Persist additional metadata fields into custom public profile table
      const userProfile = {
        id: data.user.id,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        wallet_address: null
      };

      // Try inserting into public users table, handle RLS/session missing gracefully if email confirmation is required
      try {
        const { error: insertError } = await supabase.from('users').insert(userProfile);
        if (insertError) {
          console.warn("Public users table profile insert returned warning (handled gracefully):", insertError.message);
        }
      } catch (insertEx) {
        console.warn("Public users table profile insert threw exception (handled gracefully):", insertEx.message);
      }

      const user = {
        id: data.user.id,
        email: data.user.email,
        name: userData.name,
        role: userData.role,
        walletAddress: null
      };

      localStorage.setItem('puremark_user', JSON.stringify(user));
      if (data.session) {
        localStorage.setItem('puremark_token', data.session.access_token);
      }
      return user;
    } catch (error) {
      console.error("Signup error:", error.message);
      throw error;
    }
  },

  loginWithWallet: async () => {
    try {
      if (typeof window === 'undefined' || typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask is not installed. Please install MetaMask to use wallet login.');
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      if (accounts.length === 0) {
        throw new Error('No accounts returned from MetaMask.');
      }
      const address = accounts[0].toLowerCase();

      // Retrieve dynamic challenge nonce for this specific wallet
      const { data: nonces, error: nonceErr } = await supabase
        .from('wallet_nonces')
        .select('*')
        .eq('wallet_address', address);
      
      const nonceObj = nonces && nonces[0] ? nonces[0] : null;
      let nonce = nonceObj ? nonceObj.nonce : null;
      let expiresAt = nonceObj ? nonceObj.expires_at : null;

      const now = new Date();
      const nextExpiry = new Date(Date.now() + 5 * 60 * 1000).toISOString();

      if (!nonce || !expiresAt || new Date(expiresAt) < now) {
        // Generate new secure random nonce and cache it with 5 min expiration
        nonce = generateSecureNonce();
        expiresAt = nextExpiry;
        
        if (nonceObj) {
          await supabase
            .from('wallet_nonces')
            .update({ nonce: nonce, expires_at: nextExpiry })
            .eq('wallet_address', address);
        } else {
          await supabase.from('wallet_nonces').insert({
            wallet_address: address,
            nonce: nonce,
            expires_at: nextExpiry
          });
        }
      }

      // Request secure MetaMask signature over our challenge message
      const signer = await provider.getSigner();
      const challengeMessage = `Welcome to PureMark! Sign this message to authenticate your wallet: ${nonce}`;
      const signature = await signer.signMessage(challengeMessage);

      // Validate nonce is still valid (not expired) when signed/verified
      if (new Date(expiresAt) < new Date()) {
        throw new Error('Challenge nonce has expired. Please try again.');
      }

      // Cryptographically recover signer address locally (decentralized validation)
      const recoveredAddress = ethers.utils.verifyMessage(challengeMessage, signature);
      if (recoveredAddress.toLowerCase() !== address) {
        throw new Error('Cryptographic signature verification failed.');
      }

      // Consume the nonce immediately to prevent replay attacks (single-use guarantee)
      const nextNonce = generateSecureNonce();
      await supabase
        .from('wallet_nonces')
        .update({ nonce: nextNonce, expires_at: nextExpiry })
        .eq('wallet_address', address);

      // Find or register new public user profile associated with this wallet address
      const { data: profiles, error: profileErr } = await supabase
        .from('users')
        .select('*')
        .eq('wallet_address', address);

      let profile = profiles && profiles[0] ? profiles[0] : null;

      if (!profile) {
        const shortAddress = address.substring(0, 6) + '...' + address.substring(address.length - 4);
        const newUserProfile = {
          id: generateUUID(),
          name: `Wallet User (${shortAddress})`,
          wallet_address: address,
          role: 'Customer'
        };
        await supabase.from('users').insert(newUserProfile);
        profile = newUserProfile;
      }

      const user = {
        id: profile.id,
        name: profile.name,
        role: profile.role,
        walletAddress: profile.wallet_address
      };

      localStorage.setItem('puremark_user', JSON.stringify(user));
      localStorage.setItem('puremark_token', `wallet_token_${address}`);
      return user;
    } catch (error) {
      console.error("Wallet login error:", error.message);
      throw error;
    }
  },

  logout: async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error("Error signing out:", e);
    }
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
