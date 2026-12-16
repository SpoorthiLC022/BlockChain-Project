import { Cpu, Database, Layers, CheckCircle, BadgeCheck } from 'lucide-react';

/**
 * PureMark — Home Page Data
 * 
 * Centralizes all editable text arrays, features list, marquees, case studies,
 * and future visions for the Home page, facilitating content management and
 * reducing file size of Home.jsx.
 */

export const MARQUEE_ROW_1 = [
  { name: 'Birkin 30 Gold', id: 'HB-BK30-8802', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=400' },
  { name: 'Classic Flap Bag', id: 'HB-CF09-4321', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&q=80&w=400' },
  { name: 'Lady D-Lite', id: 'HB-LD05-9988', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=400' },
  { name: 'Speedy Bandoulière', id: 'HB-SP25-0012', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=400' },
];

export const MARQUEE_ROW_2 = [
  { name: 'On-Chain Signature', id: 'BLOCK-0x7F2A', image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=400' },
  { name: 'Verification Success', id: 'IPFS-QmXb2', image: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&q=80&w=400' },
  { name: 'NFC Bound State', id: 'NFC-UUID-9081', image: 'https://images.unsplash.com/photo-1563013544-824ae1d704d3?auto=format&fit=crop&q=80&w=400' },
  { name: 'Ledger Registry', id: 'ETH-L2-ARB', image: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?auto=format&fit=crop&q=80&w=400' },
];

export const PLATFORM_FEATURES = [
  { 
    index: '01', 
    title: 'Blockchain Cryptographic Lock', 
    desc: 'Binds every high-end handbag to an immutable ERC-721 digital twin on the ledger, rendering replication mathematically impossible.' 
  },
  { 
    index: '02', 
    title: 'Dual-Phase Verification', 
    desc: 'Integrates physical NFC chip scans directly with public IPFS decentralized metadata and database indexes in less than 2 seconds.' 
  },
  { 
    index: '03', 
    title: 'Full Lifecycle Provenance', 
    desc: 'Traces product origin all the way from the ethical sourcing of exotic materials through to wholesale logistics and final sale.' 
  },
  { 
    index: '04', 
    title: 'Decentralized IPFS Storage', 
    desc: 'Stores rich media files, production batch data, and certificates on-chain as a cryptographically verifiable Content Identifier.' 
  },
  { 
    index: '05', 
    title: 'Smart Contract Ownership', 
    desc: 'Facilitates secure P2P transfers authenticated via MetaMask wallet keys, creating a reliable ledger of previous owners.' 
  },
  { 
    index: '06', 
    title: 'Tamper Protection Engine', 
    desc: 'Actively detects NFC chip clones or database mismatches and flags suspicious serials as instant red counterfeit risks.' 
  }
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    role: 'Manufacturer',
    title: 'Artisan Assembly & NFC Injection',
    desc: 'The luxury manufacturer crafts the bag and embeds a physical cryptographic NFC chip inside the handbag lining.',
    icon: Cpu
  },
  {
    step: '02',
    role: 'Blockchain Registration',
    title: 'Decentralized Twin Registry',
    desc: 'Brand officials pin rich metadata (batch, model, images) to IPFS, executing a smart contract to mint the digital twin on-chain.',
    icon: Database
  },
  {
    step: '03',
    role: 'Distributor Tracking',
    title: 'Supply Chain Custody Logs',
    desc: 'Every distributor scan updates the digital twin ledger, ensuring real-time provenance before dispatch to boutique retailers.',
    icon: Layers
  },
  {
    step: '04',
    role: 'Retail Verification',
    title: 'Boutique Authenticity Check',
    desc: 'Boutiques tap physical NFC tags to verify ledger validation in real-time, locking certificates of authenticity for the buyer.',
    icon: CheckCircle
  },
  {
    step: '05',
    role: 'Customer',
    title: 'Ownership Transfer & Resale',
    desc: 'The buyer claims digital custody. Future secondary market handoffs are cryptographically signed, preserving lifetime trust.',
    icon: BadgeCheck
  }
];

export const CASE_STUDIES = [
  {
    id: 'case-01',
    title: 'Aura Paris Integration',
    category: 'Decentralized Twin Rollout',
    desc: 'Deployed over 10,000 unique NFT-backed handbag digital twins across European boutiques, dropping counterfeit instances to zero.',
    stat: '99.9% Trust Rate',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'case-02',
    title: 'Hermès Birkin Provenance',
    category: 'Supply Chain Ledger',
    desc: 'Traced artisanal French manufacturing logs and rare calfskin sourcing chains, making audit details accessible to secondary buyers.',
    stat: '100% Immutability',
    image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'case-03',
    title: 'P2P Secondary Resale Shield',
    category: 'MetaMask Transfer System',
    desc: 'Empowered high-end luxury consignment buyers to verify authentic bags instantly and accept official cryptographic custody.',
    stat: '0% Consignment Fraud',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=800'
  }
];

export const SMART_CONTRACT_FEATURES = [
  { title: 'Zero Replay Attacks', desc: 'Secure backend time-bound nonces verify signatures to prevent authentication replays.' },
  { title: 'Immutable ERC-721 standard', desc: 'Compliant with luxury NFT standards ensuring broad compatibility across public wallets.' },
  { title: 'Multi-Network Support', desc: 'Built for Ethereum L1, and deployed on Polygon Amoy & Arbitrum Sepolia for low gas transactions.' },
  { title: 'Real-time Chain Events', desc: 'Dynamic timeline reconstruction by querying smart contract logs directly from block zero.' }
];

export const TECH_STACK = [
  { name: 'Solidity', desc: 'Immutable smart contracts', category: 'Blockchain' },
  { name: 'Ethereum L2 / Hardhat', desc: 'Polygon, Arbitrum & local EVM', category: 'Network' },
  { name: 'IPFS / Pinata', desc: 'Decentralized metadata hosting', category: 'Storage' },
  { name: 'Ethers.js v5', desc: 'Cryptographic wallet interaction', category: 'Library' },
  { name: 'React 19 / Vite 5', desc: 'High-speed cinematic frontend', category: 'Frontend' },
  { name: 'Supabase Auth & RLS', desc: 'Cryptographic & JWT sessions', category: 'Auth' },
  { name: 'PostgreSQL / Supabase', desc: 'Row-level indexed product ledger', category: 'Database' },
  { name: 'MetaMask Integration', desc: 'Secure signature validation', category: 'Wallet' }
];

export const FUTURE_VISION = [
  {
    title: 'AI-Powered Material Verification',
    desc: 'Integrating microscopic optical scanners with AI models to cross-reference leather weave patterns with digital twin hashes.'
  },
  {
    title: 'Zero-Knowledge Proofs for Ownership',
    desc: 'Allowing customers to prove their handbag is authentic without disclosing their personal identity or wallet addresses.'
  },
  {
    title: 'Cross-Chain Metadata Portability',
    desc: 'Enabling digital twins to seamlessly migrate between high-performance L2 and L3 chains to ensure perpetual storage.'
  }
];
