# PureMark – Blockchain-Based Luxury Product Authentication and Traceability System

PureMark is a decentralized web application (dApp) that eliminates counterfeit luxury handbags by binding every physical product to an immutable digital twin on Ethereum-compatible smart contracts, storing metadata on IPFS, and indexing ownership and verification audits in Supabase.

---

## Repository Structure

```text
Block_Chain_Project-main/
├── PureMark/                         # Primary React + Vite + Hardhat + Supabase application
│   ├── blockchain/
│   │   ├── contracts/ProductRegistry.sol   # Solidity smart contract (registration, verification, transfers, pause, whitelist)
│   │   ├── scripts/deploy.js               # Solc compiler + deployment script (updates src/services/contractDetails.json)
│   │   └── test/ProductRegistry.test.cjs   # Hardhat smart contract unit tests
│   ├── src/
│   │   ├── components/               # Navbar, Footer, ProtectedRoute, Dashboard widgets
│   │   ├── context/AuthContext.jsx   # Email/Password + MetaMask signature auth context
│   │   ├── pages/                    # Home, Login, Signup, Dashboard, Verification, TrackProduct, Transparency, History, Profile, GenerateQR, Admin, About, HowItWorks
│   │   ├── services/                 # supabaseClient.js, blockchainService.js, ipfsService.js, productService.js, authService.js, historyService.js, userService.js
│   │   └── utils/                    # crypto.js, demoData.js, mapProduct.js, ServiceError.js
│   ├── rag_chatbot/app.py            # Optional Python LangChain/FAISS RAG assistant
│   ├── seedSupabase.cjs              # Seeds Supabase + local EVM node with 59 luxury handbags
│   ├── supabase_rls.sql              # Row-Level Security (RLS) policy migration for Supabase
│   ├── hardhat.config.cjs            # Hardhat configuration (Solidity 0.8.20)
│   └── .env.example                  # Environment variable template
├── PureMark (2)/                     # Legacy Express + In-Memory MongoDB snapshot (retained for reference)
├── PRD/master_prd.md                 # Product requirements document
├── PureMark_Project_Documentation.md # Architecture, flow diagrams, and viva reference
└── checkSupabase.js                  # Quick Supabase connectivity check script
```

---

## Prerequisites

- **Node.js** v18+ (tested with Node.js v25.0.0 and npm 11.6.2)
- **MetaMask** browser extension (required only for signing on-chain transactions: minting digital twins, transferring ownership, and admin governance; read-only verification and tracking work without MetaMask)

---

## Quick Start (PureMark)

### 1. Install Dependencies

```bash
cd PureMark
npm install
```

### 2. Configure Environment Variables (Optional)

PureMark includes a **zero-configuration local fallback** for both Supabase (via `localStorage`) and Pinata IPFS (via deterministic SHA-256 mock CIDs), so the app runs immediately out of the box.

To connect live cloud services, copy `.env.example` to `.env` inside `PureMark/`:

```bash
cp .env.example .env
```

Fill in the credentials you wish to enable:
- `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` — Live Supabase database & authentication (apply `PureMark/supabase_rls.sql` to your Supabase project and optionally run `node seedSupabase.cjs`)
- `VITE_PINATA_API_KEY`, `VITE_PINATA_SECRET_KEY`, `VITE_PINATA_GATEWAY` — Live IPFS metadata pinning via Pinata
- `RPC_URL` & `PRIVATE_KEY` — Custom Layer-2 / testnet deployment target (defaults to `http://127.0.0.1:8545`)

### 3. Run Local Blockchain & Deploy Smart Contract (Optional but Recommended)

In Terminal 1, start the local Hardhat EVM node:

```bash
cd PureMark
npm run chain
```

In Terminal 2, compile and deploy `ProductRegistry.sol` to `http://127.0.0.1:8545`:

```bash
cd PureMark
npm run deploy:local
```

This writes the deployed contract address and ABI to `PureMark/src/services/contractDetails.json`.

### 4. Start the Frontend Application

```bash
cd PureMark
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Smart Contract Tests & Verification

Run the Solidity smart contract unit test suite (12 tests covering deployment, manufacturer whitelist, product registration, counterfeit checks, ownership transfers, and emergency pause):

```bash
cd PureMark
npm run test:contracts
```

Run ESLint and production build checks:

```bash
cd PureMark
npm run lint
npm run build
```

---

## Key Features & Roles

- **Public Verification (`/verify` & `/verify?id=...`)**: Verify handbags via QR scan simulation, URL query parameter, manual serial entry, or simulated NFC scan. Resolves on-chain status, IPFS metadata, and off-chain index records.
- **Supply Chain Tracking (`/track` & `/transparency`)**: View real-time custody, current owner wallet, and reconstructed `ProductRegistered` / `OwnershipTransferred` blockchain events.
- **Manufacturer Portal (`/dashboard`, `/generate-qr`, `/admin`)**:
  - Pin metadata to IPFS, mint digital twins on-chain, generate scannable QR PNGs, and download QR assets.
  - Ship factory inventory to retailers via MetaMask transactions.
  - Manage smart contract pause circuit breaker and manufacturer wallet whitelist in the Admin Control Center.
- **Retailer / Seller / Customer Portals (`/dashboard`, `/history`, `/profile`)**:
  - Accept incoming shipments, execute peer-to-peer ownership transfers, filter/export CSV audit logs, and manage account profiles.
- **Authentication (`/login`, `/signup`)**: Supports both Email/Password and cryptographic MetaMask wallet nonce-signature login.

---

## Vercel Deployment

`PureMark/` is configured for one-click static + serverless deployment on **Vercel**:

- **Root Directory:** `PureMark`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Configured in `PureMark/vercel.json` so deep links like `/verify?id=...` work on direct load and refresh.
- **Zero-Config Mode:** Runs out of the box with `localStorage` persistence and deterministic SHA-256 CID fallbacks when environment variables are omitted.
- **Optional Production Services:**
  - **Supabase:** Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel (and apply `PureMark/supabase_rls.sql`).
  - **Pinata IPFS:** Set `VITE_ENABLE_IPFS_PROXY=true`, `PINATA_API_KEY`, and `PINATA_SECRET_KEY` (server-side only via `PureMark/api/pin-ipfs.js`, never exposed in client bundles).

