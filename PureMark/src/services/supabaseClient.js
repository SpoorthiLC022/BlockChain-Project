import { createClient } from '@supabase/supabase-js';
import { BRANDS } from '../constants';

// Read Supabase environment variables from Vite configuration
const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || '';

// Determine if we should run in mock/fallback mode (zero-barrier developer mode)
const isMockMode = !supabaseUrl || !supabaseAnonKey;

let supabaseInstance = null;

if (!isMockMode) {
  try {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
    console.log('Supabase client successfully initialized in standard mode.');
  } catch (err) {
    console.error('Failed to initialize standard Supabase client. Activating mock fallback...', err);
  }
}

if (!supabaseInstance) {
  console.log('Supabase credentials missing or invalid. Activating zero-barrier local mock database and authentication mode.');

  // Helper to simulate asynchronous database delay
  const delay = (ms = 200) => new Promise(resolve => setTimeout(resolve, ms));

  // local DB initialization using localStorage
  const getLocalDB = (table) => {
    try {
      const data = localStorage.getItem(`pm_supabase_mock_${table}`);
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed.length > 0) return parsed;
      }
      
      // Auto-seeding default high-fidelity data if database is empty
      let defaultData = [];
      if (table === 'products') {
        const brands = BRANDS;

        defaultData.push({
          id: '1',
          product_id: 'PRD-8X9B-2023',
          name: 'Classic Noir Flap',
          brand: 'Chanel',
          product_hash: 'QmYwAPJth4r2hi4fDz5J5T57T54G8882L1A6T59B4Y6Z',
          current_owner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
          blockchain_hash: '0x8a92f8d4e5f6d7c8b9a0123456789abcdef0123456789abcdef0123456789abc',
          is_authentic: true,
          created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        });

        defaultData.push({
          id: '2',
          product_id: 'PRD-3K7M-2023',
          name: 'Lady D-Lite Premium',
          brand: 'Dior',
          product_hash: 'QmZ56T54G8882L1A6T59B4Y6ZYwAPJth4r2hi4fDz5J5T',
          current_owner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
          blockchain_hash: '0x9a83b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6',
          is_authentic: true,
          created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
        });

        defaultData.push({
          id: '3',
          product_id: 'AUTH123',
          name: 'Artisan Vintage Tote',
          brand: 'Heritage',
          product_hash: 'QmXyZwAPJth4r2hi4fDz5J5T57T54G8882L1A6T59B4Y6Z',
          current_owner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
          blockchain_hash: '0x5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
          is_authentic: true,
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        });

        let idCounter = 1;
        for (let i = 0; i < brands.length; i++) {
          const brandData = brands[i];
          for (let j = 0; j < brandData.models.length; j++) {
            const model = brandData.models[j];
            const prodId = `PRD-${brandData.prefix}${idCounter.toString().padStart(2, '0')}-2025`;
            idCounter++;

            const ageInDays = Math.floor(j * 6 + i * 15 + 2);
            const mockHash = `QmIPFS${brandData.prefix}${idCounter}Z${j}YwAPJth4r2hi4fDz5J5T57T54G88`;
            const txHash = `0xabcdef${idCounter}a${i}b${j}d4e5f6d7c8b9a0123456789abcdef0123456789abc`;
            const isAuthentic = (idCounter !== 13 && idCounter !== 35);

            defaultData.push({
              id: (idCounter + 10).toString(),
              product_id: prodId,
              name: model,
              brand: brandData.brand,
              product_hash: mockHash,
              current_owner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
              blockchain_hash: txHash,
              is_authentic: isAuthentic,
              created_at: new Date(Date.now() - ageInDays * 24 * 60 * 60 * 1000).toISOString()
            });
          }
        }
      } else if (table === 'verification_history') {
        defaultData = [
          {
            id: 'v1',
            product_id: 'PRD-8X9B-2023',
            method: 'NFC Chip Scan',
            result: 'Authentic',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            id: 'v2',
            product_id: 'PRD-3K7M-2023',
            method: 'QR Code Scan',
            result: 'Authentic',
            timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
          },
          {
            id: 'v3',
            product_id: 'AUTH123',
            method: 'Manual Entry',
            result: 'Authentic',
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
          },
          {
            id: 'v4',
            product_id: 'PRD-LV03-2025',
            method: 'QR Code Scan',
            result: 'Authentic',
            timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            id: 'v5',
            product_id: 'PRD-HE04-2025',
            method: 'NFC Chip Scan',
            result: 'Authentic',
            timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            id: 'v6',
            product_id: 'PRD-FAKE-999',
            method: 'Manual Entry',
            result: 'Fake',
            timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
          }
        ];
      }
      
      if (defaultData.length > 0) {
        localStorage.setItem(`pm_supabase_mock_${table}`, JSON.stringify(defaultData));
        return defaultData;
      }
      
      return [];
    } catch {
      return [];
    }
  };

  const setLocalDB = (table, data) => {
    localStorage.setItem(`pm_supabase_mock_${table}`, JSON.stringify(data));
  };

  // Mock implementation matching standard Supabase client interface
  const encodeSecret = (val) => {
    try {
      return btoa(unescape(encodeURIComponent(String(val || ''))));
    } catch {
      return String(val || '');
    }
  };

  supabaseInstance = {
    auth: {
      signUp: async ({ email, password, options }) => {
        await delay();
        const normalizedEmail = (email || '').toLowerCase().trim();
        const users = getLocalDB('users');
        const exists = users.find(u => (u.email || '').toLowerCase() === normalizedEmail);
        if (exists) {
          return { data: { user: null, session: null }, error: { message: 'User already exists' } };
        }

        const newUser = {
          id: Math.random().toString(36).substring(2, 15),
          email: normalizedEmail,
          name: options?.data?.name || 'Customer User',
          role: options?.data?.role || 'Customer',
          wallet_address: null,
          _password: encodeSecret(password),
          created_at: new Date().toISOString()
        };

        users.push(newUser);
        setLocalDB('users', users);
        const safeUser = {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
          user_metadata: { name: newUser.name, role: newUser.role }
        };
        localStorage.setItem('pm_mock_session_user', JSON.stringify(safeUser));

        return {
          data: {
            user: safeUser,
            session: { access_token: `mock_jwt_token_${newUser.id}` }
          },
          error: null
        };
      },

      signInWithPassword: async ({ email, password }) => {
        await delay();
        const normalizedEmail = (email || '').toLowerCase().trim();
        const users = getLocalDB('users');
        const user = users.find(u => (u.email || '').toLowerCase() === normalizedEmail);
        if (!user) {
          return { data: { session: null, user: null }, error: { message: 'Invalid login credentials' } };
        }
        if (user._password && user._password !== encodeSecret(password)) {
          return { data: { session: null, user: null }, error: { message: 'Invalid login credentials' } };
        }

        const safeUser = {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          user_metadata: { name: user.name, role: user.role }
        };
        localStorage.setItem('pm_mock_session_user', JSON.stringify(safeUser));
        return {
          data: {
            session: { access_token: `mock_jwt_token_${user.id}` },
            user: safeUser
          },
          error: null
        };
      },

      updateUser: async ({ password }) => {
        await delay();
        const userStr = localStorage.getItem('pm_mock_session_user');
        if (!userStr) {
          return { data: { user: null }, error: { message: 'Not authenticated' } };
        }
        const sessionUser = JSON.parse(userStr);
        if (password) {
          const users = getLocalDB('users');
          const updatedUsers = users.map(u =>
            u.id === sessionUser.id ? { ...u, _password: encodeSecret(password) } : u
          );
          setLocalDB('users', updatedUsers);
        }
        return { data: { user: sessionUser }, error: null };
      },

      signOut: async () => {
        await delay();
        localStorage.removeItem('pm_mock_session_user');
        return { error: null };
      },

      getUser: async () => {
        const userStr = localStorage.getItem('pm_mock_session_user');
        if (userStr) {
          try {
            return { data: { user: JSON.parse(userStr) }, error: null };
          } catch {
            return { data: { user: null }, error: null };
          }
        }
        return { data: { user: null }, error: null };
      }
    },

    // Chainable PostgREST-compatible query builder matching standard Supabase client
    from: (table) => {
      const filters = [];
      let operation = 'select';
      let payload = null;

      const matchesFilters = (item) =>
        filters.every(({ column, value, op }) =>
          op === 'neq' ? item[column] !== value : item[column] === value
        );

      const execute = async () => {
        await delay();
        let queryData = getLocalDB(table);

        if (operation === 'insert') {
          const items = Array.isArray(payload) ? payload : [payload];
          const newItems = items.map(item => ({
            id: item.id || Math.random().toString(36).substring(2, 15),
            created_at: new Date().toISOString(),
            ...item
          }));
          queryData.push(...newItems);
          setLocalDB(table, queryData);
          return { data: newItems, error: null };
        }

        if (operation === 'update') {
          const updatedRows = [];
          queryData = queryData.map(item => {
            if (matchesFilters(item)) {
              const updated = { ...item, ...payload };
              updatedRows.push(updated);
              return updated;
            }
            return item;
          });
          setLocalDB(table, queryData);
          return { data: updatedRows, error: null };
        }

        if (operation === 'delete') {
          const kept = queryData.filter(item => !matchesFilters(item));
          setLocalDB(table, kept);
          return { data: [], error: null };
        }

        const selected = filters.length > 0 ? queryData.filter(matchesFilters) : [...queryData];
        return { data: selected, error: null };
      };

      const chain = {
        select: () => chain,

        eq: (column, value) => {
          filters.push({ column, value, op: 'eq' });
          return chain;
        },

        neq: (column, value) => {
          filters.push({ column, value, op: 'neq' });
          return chain;
        },

        insert: (records) => {
          operation = 'insert';
          payload = records;
          return chain;
        },

        update: (updates) => {
          operation = 'update';
          payload = updates;
          return chain;
        },

        delete: () => {
          operation = 'delete';
          return chain;
        },

        then: (resolve, reject) => execute().then(resolve, reject),
        catch: (reject) => execute().catch(reject)
      };

      return chain;
    },

    storage: {
      from: (bucket) => ({
        upload: async (path) => {
          await delay();
          const mockUrl = `https://supabase.mock.storage/${bucket}/${path}`;
          return { data: { path, url: mockUrl }, error: null };
        },
        getPublicUrl: (path) => ({
          data: { publicUrl: `https://supabase.mock.storage/${bucket}/${path}` }
        })
      })
    }
  };
}

export const supabase = supabaseInstance;
