/**
 * PureMark — Centralized Constants
 * 
 * Single source of truth for brand data, role constants, and configuration
 * values that were previously duplicated across supabaseClient.js, 
 * blockchainService.js, and Dashboard.jsx.
 */

// Luxury brand catalog with model prefixes for product ID generation
export const BRANDS = [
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

// User role constants
export const ROLES = {
  MANUFACTURER: 'Manufacturer',
  RETAILER: 'Retailer',
  SELLER: 'Seller',
  CUSTOMER: 'Customer'
};

// Default Hardhat account #0 — used as the manufacturer wallet in local dev
export const MANUFACTURER_WALLET = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';

// localStorage keys used across the app
export const STORAGE_KEYS = {
  USER: 'puremark_user',
  TOKEN: 'puremark_token',
  PENDING_SYNC: 'puremark_pending_sync'
};
