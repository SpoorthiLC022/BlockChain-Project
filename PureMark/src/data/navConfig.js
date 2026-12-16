/**
 * PureMark — Navigation configuration
 * 
 * Centralizes all navigation links, icons, and role-based access rules.
 */

export const NAV_LINKS = [
  {
    path: '/generate-qr',
    label: 'Mint Twin',
    roles: ['Manufacturer']
  },
  {
    path: '/admin',
    label: 'Admin Control',
    roles: ['Manufacturer']
  },
  {
    path: '/track',
    label: 'Track', // Label for supply chain / tracker
    roles: ['Manufacturer', 'Retailer', 'Seller', 'Customer', 'guest'],
    customLabels: {
      'Manufacturer': 'Supply Chain',
    }
  },
  {
    path: '/transparency',
    label: 'Transparency',
    roles: ['Manufacturer', 'Retailer', 'Seller', 'guest']
  },
  {
    path: '/verify',
    label: 'Verify',
    roles: ['Manufacturer', 'Retailer', 'Seller', 'Customer', 'guest']
  },
  {
    path: '/history',
    label: 'Sales Log',
    roles: ['Retailer', 'Seller', 'Customer'],
    customLabels: {
      'Customer': 'My Wardrobe'
    }
  },
  {
    path: '/how-it-works',
    label: 'How It Works',
    roles: ['Customer', 'guest']
  }
];
