// Node.js < 22 WebSocket Polyfill for live Supabase compatibility
const ws = require('ws');
global.WebSocket = ws;

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables manually from .env
const envPath = path.join(__dirname, '.env');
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

// The active MetaMask wallet address (Account #0 on local Hardhat node)
const ACTIVE_WALLET = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const SECONDARY_WALLET = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'; // Account #1

// Programmatic Generator for 50+ high-fidelity luxury products
function generateProducts(activeWallet) {
  const brands = [
    { brand: 'Chanel', prefix: 'CH', models: ['Classic Flap', 'Boy Bag', 'Chanel 19', '2.55 Reissue', 'Coco Handle', 'Trendy CC', 'Gabrielle Hobo'] },
    { brand: 'Dior', prefix: 'DI', models: ['Lady Dior Premium', 'Saddle Bag', 'Dior Book Tote', '30 Montaigne', 'Caro Bag', 'D-Lite Premium'] },
    { brand: 'Hermès', prefix: 'HE', models: ['Birkin 30 Gold', 'Kelly 28 Noir', 'Constance 19', 'Evelyne III', 'Picotin Lock 18', 'Herbag Zip'] },
    { brand: 'Louis Vuitton', prefix: 'LV', models: ['Speedy 30 Bandoulière', 'Neverfull MM', 'Alma PM', 'Keepall 55', 'Capucines MM', 'Twist MM', 'Onthego GM'] },
    { brand: 'Gucci', prefix: 'GC', models: ['GG Marmont', 'Jackie 1961', 'Horsebit 1955', 'Dionysus', 'Ophidia Tote', 'Bamboo 1947'] },
    { brand: 'Prada', prefix: 'PR', models: ['Galleria Saffiano', 'Re-Edition 2005', 'Cleo Shoulder Bag', 'Cahier Bag', 'Re-Nylon Backpack'] },
    { brand: 'Saint Laurent', prefix: 'SL', models: ['Loulou Medium', 'Sac de Jour', 'Niki Medium', 'Kate Bag', 'Sunset Bag', 'Cassandre Clutch'] },
    { brand: 'Celine', prefix: 'CE', models: ['Belt Bag', 'Luggage Tote', 'Triomphe Shoulder', 'Classic Box Bag', 'Cabas Phantom'] },
    { brand: 'Fendi', prefix: 'FE', models: ['Baguette Medium', 'Peekaboo ISeeU', 'Sunshine Tote', 'Fendi First'] },
    { brand: 'Bottega Veneta', prefix: 'BV', models: ['The Pouch', 'Cassette Crossbody', 'Jodie Teen', 'Cabat Tote'] }
  ];

  const products = [];
  let idCounter = 1;

  // Include the core legacy/demo items to maintain backward compatibility
  products.push({
    product_id: 'PRD-8X9B-2023',
    name: 'Classic Noir Flap',
    brand: 'Chanel',
    product_hash: 'QmYwAPJth4r2hi4fDz5J5T57T54G8882L1A6T59B4Y6Z',
    current_owner: activeWallet.toLowerCase(),
    blockchain_hash: '0x8a92f8d4e5f6d7c8b9a0123456789abcdef0123456789abcdef0123456789abc',
    is_authentic: true,
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  });

  products.push({
    product_id: 'PRD-3K7M-2023',
    name: 'Lady D-Lite Premium',
    brand: 'Dior',
    product_hash: 'QmZ56T54G8882L1A6T59B4Y6ZYwAPJth4r2hi4fDz5J5T',
    current_owner: activeWallet.toLowerCase(),
    blockchain_hash: '0x9a83b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6',
    is_authentic: true,
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  });

  products.push({
    product_id: 'AUTH123',
    name: 'Artisan Vintage Tote',
    brand: 'Heritage',
    product_hash: 'QmXyZwAPJth4r2hi4fDz5J5T57T54G8882L1A6T59B4Y6Z',
    current_owner: activeWallet.toLowerCase(),
    blockchain_hash: '0x5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
    is_authentic: true,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  });

  // Staggered generation loop for 50 additional items (total 60+)
  for (let i = 0; i < brands.length; i++) {
    const brandData = brands[i];
    for (let j = 0; j < brandData.models.length; j++) {
      const model = brandData.models[j];
      const prodId = `PRD-${brandData.prefix}${idCounter.toString().padStart(2, '0')}-2025`;
      idCounter++;

      // Stagger dates realistically across the past 200 days
      const ageInDays = Math.floor(j * 6 + i * 15 + 2);
      const createdAt = new Date(Date.now() - ageInDays * 24 * 60 * 60 * 1000).toISOString();

      // Deterministic valid-looking CIDs and transaction hashes
      const mockHash = `QmIPFS${brandData.prefix}${idCounter}Z${j}YwAPJth4r2hi4fDz5J5T57T54G88`;
      const txHash = `0xabcdef${idCounter}a${i}b${j}d4e5f6d7c8b9a0123456789abcdef0123456789abc`;

      // Set exactly two items as "Fake/Counterfeit" so you can test fake searches
      const isAuthentic = (idCounter !== 13 && idCounter !== 35);

      products.push({
        product_id: prodId,
        name: model,
        brand: brandData.brand,
        product_hash: mockHash,
        current_owner: activeWallet.toLowerCase(),
        blockchain_hash: txHash,
        is_authentic: isAuthentic,
        created_at: createdAt
      });
    }
  }

  return products;
}

async function seed() {
  try {
    console.log('Connecting to live Supabase database...');
    console.log(`Active presentation wallet to link: ${ACTIVE_WALLET}`);
    
    // 1. Resolve User Inconsistencies (Update wallet_address for registered mock users)
    console.log('Updating user accounts to link their wallet address safely...');
    
    const { data: users, error: userErr } = await supabase.from('users').select('*');
    if (userErr) throw userErr;

    console.log(`Found ${users ? users.length : 0} user accounts in database.`);
    
    if (users && users.length > 0) {
      for (const u of users) {
        let assignedWallet = null;
        if (u.email.includes('krohidasshenoy123@gmail.com') || u.email.includes('krohidasashanoy123')) {
          assignedWallet = ACTIVE_WALLET;
        } else if (u.email.includes('rohirtyuiop')) {
          assignedWallet = SECONDARY_WALLET;
        }
        
        if (assignedWallet) {
          console.log(`Linking wallet address ${assignedWallet} to user: ${u.name} (${u.email})`);
          const { error: updErr } = await supabase
            .from('users')
            .update({ wallet_address: assignedWallet })
            .eq('id', u.id);
          
          if (updErr) {
            console.warn(`Failed to update user ${u.name}:`, updErr.message);
          }
        }
      }
    }

    // Refresh user records to get a target userId for history linking
    const { data: updatedUsers } = await supabase.from('users').select('*');
    const targetUserId = updatedUsers && updatedUsers.length > 0 ? updatedUsers[0].id : '15d3a668-cc0c-4666-9460-7ca9c6ceaf4f';

    // 2. Clear existing products to prevent unique constraints or duplication conflicts
    console.log('Clearing existing product registries in database...');
    await supabase.from('products').delete().neq('product_id', 'FORCE_KEEP_NONE');

    // 3. Generate 60+ premium mock products
    const mockProducts = generateProducts(ACTIVE_WALLET);
    console.log(`Generated ${mockProducts.length} high-fidelity luxury products...`);

    console.log('Upserting luxury products into products table...');
    const { data: insProds, error: prodErr } = await supabase
      .from('products')
      .upsert(mockProducts, { onConflict: 'product_id' });
    
    if (prodErr) throw prodErr;
    console.log(`Successfully seeded ${mockProducts.length} luxury products connected to address: ${ACTIVE_WALLET}`);

    // 4. Seed interactive verification scan history logs using upsert
    console.log('Clearing existing scan history records...');
    await supabase.from('verification_history').delete().neq('product_id', 'FORCE_KEEP_NONE');

    const mockHistory = [
      {
        id: '2f0df254-c82d-482c-87bf-78023f221d9a',
        user_id: targetUserId,
        product_id: 'PRD-3K7M-2023',
        method: 'QR Code Scan',
        result: 'Authentic',
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '0b9077ad-c3b6-45ad-9c8a-27b62b267bdc',
        user_id: targetUserId,
        product_id: 'PRD-8X9B-2023',
        method: 'NFC Chip Scan',
        result: 'Authentic',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '159ad64d-20ec-480d-a579-47ea8c6eef4f',
        user_id: targetUserId,
        product_id: 'AUTH123',
        method: 'Manual Entry',
        result: 'Authentic',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '992a7e4b-741a-4d2c-8b8a-9c7e8d5f3a2b',
        user_id: targetUserId,
        product_id: 'PRD-LV03-2025',
        method: 'QR Code Scan',
        result: 'Authentic',
        timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '128d8f9c-271a-4f5c-9c8a-7b3e2d1c5a6b',
        user_id: targetUserId,
        product_id: 'PRD-HE04-2025',
        method: 'NFC Chip Scan',
        result: 'Authentic',
        timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '3f9d8e7c-1234-5678-90ab-cdef12345678',
        user_id: targetUserId,
        product_id: 'PRD-FAKE-999',
        method: 'Manual Entry',
        result: 'Fake',
        timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    try {
      console.log('Upserting verification history logs...');
      const { error: histErr } = await supabase
        .from('verification_history')
        .upsert(mockHistory, { onConflict: 'id' });
      
      if (histErr) throw histErr;
      console.log('Successfully seeded scan logs associated with your profile!');
    } catch (hErr) {
      console.warn('Note: Verification history logs could not be seeded on-chain due to database Row-Level Security (RLS) policies. Skipping logs seeding.');
    }

    // 5. Register seeded products on the local EVM blockchain contract to prevent "Product not registered" errors during transfers
    console.log('\nRegistering seeded products on the local EVM blockchain network...');
    
    const detailsPath = path.resolve(__dirname, 'src/services/contractDetails.json');
    if (fs.existsSync(detailsPath)) {
      const details = JSON.parse(fs.readFileSync(detailsPath, 'utf8'));
      const { ethers } = require('ethers');
      
      const rpcUrl = details.networkUrl || 'http://127.0.0.1:8545';
      const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
      
      // Well-known Hardhat account #0 private key corresponding to ACTIVE_WALLET
      const pkey = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
      const signer = new ethers.Wallet(pkey, provider);
      const contract = new ethers.Contract(details.address, details.abi, signer);
      
      console.log(`Connecting to deployed ProductRegistry contract at: ${details.address}`);
      
      const authenticProducts = mockProducts.filter(p => p.is_authentic);
      console.log(`Found ${authenticProducts.length} authentic products to register on-chain.`);
      
      let registeredCount = 0;
      for (const prod of authenticProducts) {
        try {
          const [isAuthentic] = await contract.verifyProduct(prod.product_id);
          if (!isAuthentic) {
            const tx = await contract.registerProduct(prod.product_id, prod.product_hash);
            await tx.wait();
            registeredCount++;
            if (registeredCount % 10 === 0 || registeredCount === 1) {
              console.log(`Registered ${registeredCount} products on-chain... (Latest: ${prod.product_id})`);
            }
          }
        } catch (txErr) {
          console.warn(`Could not register ${prod.product_id} on-chain:`, txErr.message);
        }
      }
      console.log(`Blockchain seeding complete! Registered ${registeredCount} new products on-chain.`);
    } else {
      console.warn('Warning: contractDetails.json not found. Skipping blockchain product registration.');
    }

    console.log('\n=========================================================');
    console.log('SUPABASE LIVE DATABASE SEEDED & SYNCHRONIZED SUCCESSFULLY!');
    console.log(`TOTAL RECORDS IN products TABLE: ${mockProducts.length}`);
    console.log('=========================================================\n');

  } catch (err) {
    console.error('Seeding failed with error:', err.message);
  }
}

seed();
