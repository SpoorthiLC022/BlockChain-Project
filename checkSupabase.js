const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Parse .env manually
const envPath = path.join(__dirname, '../PureMark/.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length === 2) {
    env[parts[0].trim()] = parts[1].trim();
  }
});

const supabaseUrl = env['VITE_SUPABASE_URL'];
const supabaseAnonKey = env['VITE_SUPABASE_ANON_KEY'];

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
  try {
    console.log('Connecting to Supabase...');
    const { data: users, error: userErr } = await supabase.from('users').select('*');
    if (userErr) throw userErr;
    
    console.log('Users in live database:', users.length);
    users.forEach(u => {
      console.log(`- ID: ${u.id}, Name: ${u.name}, Wallet: ${u.wallet_address}, Role: ${u.role}`);
    });

  } catch (err) {
    console.error('Error:', err);
  }
}

check();
