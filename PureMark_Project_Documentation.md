# Decentralized Luxury Handbag Authentication and Traceability System using Blockchain Technology (PureMark)

## 1. Executive Summary
The luxury handbag market suffers from counterfeiting, costing brands billions and damaging consumer trust. Traditional centralized verification methods are opaque and vulnerable to manipulation. PureMark solves this by leveraging blockchain technology to create an immutable, decentralized ledger for luxury handbags. By registering a digital twin for every physical handbag via smart contracts, we enable end-to-end traceability, secure ownership transfer, and instant authenticity verification. This project delivers a functional decentralized application (dApp) built on Ethereum (using Solidity, Ganache, and MetaMask) with a web frontend, providing a transparent, trustless supply chain solution.

## 2. Project Introduction
PureMark is a decentralized application designed to authenticate and trace luxury handbags throughout their lifecycle. From the manufacturer to the end consumer, every transaction and ownership transfer is recorded on an immutable blockchain network. This ensures that any stakeholder can cryptographically verify the authenticity of a handbag without relying on a central authority, fundamentally altering how trust is established in the luxury market.

## 3. Problem Statement
The luxury goods industry, specifically handbags, is plagued by high-quality counterfeits ("superfakes"). Consumers cannot easily verify authenticity, and brands cannot effectively track their products post-sale. Furthermore, stolen goods are easily resold due to the lack of a centralized, globally accessible registry of ownership.

## 4. Existing System Limitations
- **Centralized Databases:** Susceptible to hacking, single points of failure, and data tampering.
- **Lack of Transparency:** Consumers cannot view the supply chain history of a product.
- **Paper Certificates:** Authenticity cards can be easily forged, lost, or degraded.
- **Siloed Systems:** Brands, retailers, and secondary markets do not share a unified tracking system.

## 5. Proposed Blockchain Solution
PureMark utilizes Ethereum-based smart contracts to assign a unique, tamper-proof digital identity to every physical handbag. This "digital twin" records the product's origin, specifications, and entire ownership history on a decentralized public ledger. Verification and transfers are executed via cryptographic signatures using MetaMask, ensuring absolute security and transparency.

## 6. Objectives of the Project
- **Eliminate Counterfeits:** Provide cryptographic proof of a product's authenticity.
- **Establish Traceability:** Create an immutable timeline from manufacturing to current ownership.
- **Secure Ownership:** Facilitate transparent and secure peer-to-peer ownership transfers.
- **Decentralize Trust:** Remove reliance on centralized brand databases for authentication.

## 7. System Architecture Overview
The system follows a standard 3-tier dApp architecture:
1. **Frontend Tier:** HTML/CSS/JS interface where users interact with the system.
2. **Integration Tier:** Web3.js / Ethers.js and MetaMask act as the bridge, managing user wallets and signing transactions.
3. **Blockchain Tier:** The Ethereum network (simulated by Ganache) hosts the `ProductRegistry.sol` smart contract, which stores the state and executes logic.

## 8. Detailed Explanation of Every Tool Used
- **Ethereum:** A decentralized, open-source blockchain with smart contract functionality. It serves as the immutable database and execution environment for the project.
- **Solidity:** An object-oriented, high-level language for implementing smart contracts on Ethereum.
- **Remix IDE:** A browser-based IDE used to write, compile, and deploy Solidity smart contracts efficiently.
- **Ganache:** A personal blockchain for local Ethereum development. It allows testing and deploying contracts locally without spending real Ether.
- **MetaMask:** A crypto wallet and browser extension that securely manages private keys, interacts with the blockchain, and signs transactions.
- **HTML:** Provides the structural markup for the web interface.
- **CSS:** Handles the presentation and styling, providing a "luxury" dark aesthetic.
- **JavaScript:** Implements the frontend logic and user interactions.
- **Ethers.js / Web3.js:** JavaScript libraries that allow the frontend to communicate with the local or remote Ethereum node via JSON-RPC.

## 9. Detailed Explanation of Frontend Architecture
The frontend is a lightweight, responsive web application. It uses HTML for structure, CSS for styling, and JavaScript for business logic. The key architectural component is the Web3 integration script. It detects the `window.ethereum` object injected by MetaMask, requests account access, instantiates the smart contract using its ABI and address, and maps UI button clicks (like "Register" or "Transfer") to the corresponding smart contract function calls.

## 10. Detailed Explanation of Blockchain Architecture
The blockchain architecture consists of the Ethereum Virtual Machine (EVM) running on the Ganache local network. The state of all handbags (IDs, hashes, owners) is stored in the Merkle Patricia Trie of the Ethereum blockchain. The architecture ensures that any state change (e.g., transferring ownership) requires a digitally signed transaction, mined into a block, and propagated across the network consensus.

## 11. Smart Contract Design
The smart contract acts as the backend logic. It defines who the administrator is (usually the manufacturer) and uses mappings to link unique string identifiers (product IDs) to complex data structures containing the product's details and ownership status. It employs modifiers (like `onlyAdmin`) to restrict certain actions, such as registering new products.

## 12. Handbag Data Structure Design
In Solidity, the handbag is represented as a `struct`:
```solidity
struct Product {
    string productId;    // Unique physical serial ID
    string productHash;  // Cryptographic hash of metadata (brand, model, date)
    address currentOwner; // Wallet address of the current owner
    bool isRegistered;   // Boolean flag indicating valid registration
}
```

## 13. Contract Functions Explanation
- **Register Handbag:** Takes `productId` and `productHash`. It verifies the product isn't already registered, stores the details in the `products` mapping, sets the caller as the initial owner, and emits a `ProductRegistered` event.
- **Verify Handbag:** Takes a `productId`. It checks if the product exists. If it does, it returns `isAuthentic` (true), the `productHash`, and the `currentOwner` address. Since it's a `view` function, it costs no gas.
- **Transfer Ownership:** Takes `productId` and `newOwner` address. It checks that the product is registered and that the caller (`msg.sender`) is the current owner. It then updates the `currentOwner` state and emits an `OwnershipTransferred` event.
- **View Product Details:** Essentially the same as verification, it fetches the struct data from the mapping and returns it to the frontend.

## 14. MetaMask Integration Process
MetaMask acts as an Injected Web3 Provider. The frontend uses `await window.ethereum.request({ method: 'eth_requestAccounts' });` to prompt the user to connect their wallet. Once connected, Ethers.js wraps this provider to sign and send transactions to the Ganache network seamlessly.

## 15. Ganache Setup and Purpose
Ganache creates a simulated Ethereum blockchain on the local machine (usually port 7545 or 8545). It provides 10 test accounts, each pre-loaded with 100 fake ETH. Its purpose is to allow rapid development, testing, and debugging of smart contracts without the costs and delays of the Ethereum Mainnet or Testnets.

## 16. Remix Deployment Process
1. Write the `.sol` file in the Remix editor.
2. Compile the code using the Solidity Compiler plugin.
3. Switch to the "Deploy & Run Transactions" tab.
4. Select "Injected Provider - MetaMask" as the environment.
5. Click "Deploy". MetaMask will prompt for a transaction signature.
6. Once confirmed, Remix displays the deployed contract address and ABI.

## 17. Complete Transaction Lifecycle
1. User clicks a button on the UI (e.g., Transfer).
2. Frontend JS prepares the transaction parameters.
3. Ethers.js sends the transaction request to MetaMask.
4. MetaMask prompts the user to review gas fees and sign the transaction with their private key.
5. The signed transaction is sent to the Ganache RPC endpoint.
6. Ganache executes the smart contract code within the EVM, updates the state, and mines the transaction into a block.
7. A transaction receipt is returned to the frontend.

## 18. Frontend to Blockchain Communication Flow
Frontend (JS) -> Ethers.js/Web3.js -> MetaMask (Injected Provider) -> JSON-RPC -> Ethereum Node (Ganache) -> EVM -> Smart Contract.

## 19. Ownership Transfer Workflow
1. Current owner logs into the dApp via MetaMask.
2. Owner inputs the `productId` and the buyer's public wallet address (`newOwner`).
3. Smart contract verifies `msg.sender == currentOwner`.
4. State is updated: `currentOwner = newOwner`.
5. Event emitted. The physical bag is then handed to the buyer.

## 20. Authentication Verification Workflow
1. A buyer scans the physical bag's QR code or enters the serial ID into the dApp.
2. The frontend calls the `verifyProduct` (read-only) function on the smart contract.
3. The contract returns the `productHash` and `currentOwner`.
4. The buyer compares the UI data with the physical bag and verifies the current owner matches the seller's wallet.

## 21. Supply Chain Transparency Mechanism
Transparency is achieved through Event Logs. Every time a product is registered or transferred, an event is emitted and permanently stored in the blockchain's transaction receipts. Anyone can query these logs to trace the entire history of the product from creation to the current day.

## 22. Security Features
- **Immutability:** Once registered, data cannot be altered or deleted.
- **Cryptography:** Wallets and transactions are secured by Elliptic Curve Cryptography (secp256k1).
- **Access Control:** `msg.sender` checks ensure only the rightful owner can transfer a product.
- **Decentralization:** No single server to hack.

## 23. Advantages of Blockchain in this Project
- Absolute proof of authenticity and ownership.
- Cannot be forged or duplicated (unlike physical certificates).
- High availability and transparency.
- Trustless interactions (buyers don't need to trust the seller, only the blockchain).

## 24. Challenges Encountered During Development
- **MetaMask Connection Issues:** Handling state changes when users switch accounts or networks in MetaMask.
- **Gas Estimation:** Ensuring transactions don't fail due to out-of-gas errors during local testing.
- **Asynchronous Flow:** Managing UI loading states while waiting for blockchain blocks to be mined.

## 25. Testing Methodology
- **Unit Testing:** Testing individual smart contract functions in Remix using JavaScript test scripts.
- **Integration Testing:** Ensuring the frontend correctly communicates with the contract via MetaMask.
- **Manual Flow Testing:** Simulating a full lifecycle: Manufacturer registers -> transfers to Retailer -> transfers to Customer -> Customer verifies.

## 26. Implementation Summary
We successfully built a full-stack dApp. The Solidity contract was written, compiled in Remix, and deployed to a local Ganache blockchain via MetaMask. We built a frontend that connects to MetaMask, allowing users to register, transfer, and verify luxury handbags seamlessly, proving the technical viability of the solution.

## 27. Expected Results
The system provides a 100% accurate, immutable record of handbag authenticity. Users can verify a bag in seconds, and ownership transfers are completed securely without third-party escrow services, drastically reducing the risk of purchasing counterfeit goods.

## 28. Future Enhancements
- Integration with IPFS to store high-resolution images of the handbags.
- Integration of physical NFC chips in the handbags that securely link to the blockchain ID.
- Deployment to Ethereum Mainnet or a Layer 2 scaling solution like Polygon to reduce gas fees.

## 29. Conclusion
The PureMark project successfully demonstrates how blockchain technology can revolutionize the luxury goods market. By replacing easily forged paper certificates and centralized databases with an immutable, decentralized ledger, we provide a robust, transparent, and secure ecosystem that protects brand integrity and consumer investments.

---

# FLOW DIAGRAMS

### 1. Complete System Architecture
**ASCII Diagram:**
```text
+-------------------+       +--------------------+       +-------------------+
|                   |       |                    |       |                   |
|  User / Browser   |<----->|  MetaMask Wallet   |<----->|  Ganache (Local   |
|  (Frontend dApp)  |       |  (Signer/Provider) |       |  Ethereum Node)   |
|                   |       |                    |       |                   |
+-------------------+       +--------------------+       +-------------------+
                                                                 |
                                                                 v
                                                         +-------------------+
                                                         |                   |
                                                         |  Smart Contract   |
                                                         | (ProductRegistry) |
                                                         |                   |
                                                         +-------------------+
```
**Mermaid Diagram:**
```mermaid
graph LR
    A[Frontend UI / Browser] <-->|Web3.js / Ethers.js| B[MetaMask Extension]
    B <-->|JSON-RPC| C[Ganache Local Node]
    C -->|Executes| D[(Smart Contract: ProductRegistry.sol)]
```

### 2. User Interaction Flow
**Mermaid Diagram:**
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant MetaMask
    participant Blockchain
    
    User->>Frontend: Clicks 'Connect Wallet'
    Frontend->>MetaMask: Request Account Access
    MetaMask-->>Frontend: Returns Wallet Address
    User->>Frontend: Enters Product ID & Action
    Frontend->>MetaMask: Request Transaction Signature
    User->>MetaMask: Approves & Signs
    MetaMask->>Blockchain: Submits Signed Tx
    Blockchain-->>Frontend: Tx Receipt (Success/Fail)
    Frontend-->>User: Displays Result
```

### 3. Handbag Registration Flow
**Mermaid Diagram:**
```mermaid
flowchart TD
    A[Manufacturer Logs In] --> B[Enter Product ID & Metadata Hash]
    B --> C[Click Register Product]
    C --> D{Is Caller Admin/Manufacturer?}
    D -- Yes --> E{Is Product ID Unique?}
    D -- No --> F[Transaction Reverted]
    E -- Yes --> G[Save to Blockchain Mapping]
    E -- No --> F
    G --> H[Emit ProductRegistered Event]
    H --> I[Registration Complete]
```

### 4. Product Authentication Flow
**Mermaid Diagram:**
```mermaid
flowchart TD
    A[Customer Scans/Enters ID] --> B[Frontend calls verifyProduct]
    B --> C{Does Product Exist?}
    C -- Yes --> D[Return Hash & Current Owner Address]
    C -- No --> E[Return 'Not Authentic / Not Found']
    D --> F[Customer compares Owner Address with Seller's Address]
    F --> G[Authenticity Verified]
```

### 5. Ownership Transfer Flow
**Mermaid Diagram:**
```mermaid
sequenceDiagram
    participant Seller
    participant Contract
    participant Buyer
    
    Seller->>Contract: transferOwnership(productID, buyerAddress)
    Contract->>Contract: Check: is Registered?
    Contract->>Contract: Check: msg.sender == currentOwner?
    Contract->>Contract: Update currentOwner = buyerAddress
    Contract->>Contract: Emit OwnershipTransferred Event
    Contract-->>Seller: Transaction Success
    Seller->>Buyer: Hands over physical handbag
```

### 6. Smart Contract Execution Flow
```mermaid
stateDiagram-v2
    [*] --> Unregistered
    Unregistered --> Registered : Manufacturer calls registerProduct()
    Registered --> Registered : Owner calls transferOwnership()
    Registered --> Verified : Anyone calls verifyProduct()
```

### 7. MetaMask Transaction Approval Flow
```mermaid
flowchart LR
    A[DApp Initiates Tx] --> B[MetaMask Opens Popup]
    B --> C[User Reviews Gas & Details]
    C --> D{User Action}
    D -- Reject --> E[Tx Cancelled]
    D -- Approve --> F[MetaMask Signs Tx with Private Key]
    F --> G[Tx Broadcast to Network]
```

### 8. Frontend → MetaMask → Blockchain Flow
```mermaid
graph TD
    A[HTML/JS Button Click] --> B[Ethers.js Contract Object Method]
    B --> C[window.ethereum Provider]
    C --> D[MetaMask Signing Engine]
    D --> E[RPC Request to Ganache http://127.0.0.1:7545]
    E --> F[EVM Execution]
    F --> G[State Change in Block]
```

### 9. Complete Supply Chain Traceability Flow
```mermaid
timeline
    title Handbag Traceability Timeline
    Manufacturing : Manufacturer Registers Bag
                  : Owner = Manufacturer
    Distribution : Manufacturer Transfers to Retailer
                 : Owner = Retailer
    Primary Sale : Retailer Transfers to Customer A
                 : Owner = Customer A
    Secondary Market : Customer A Transfers to Customer B
                     : Owner = Customer B
```

### 10. End-to-End Working of the Entire System
```mermaid
flowchart TD
    Start((Start)) --> Deploy[Admin Deploys Contract]
    Deploy --> MfgReg[Manufacturer Registers Handbag]
    MfgReg --> ChainStore[(Blockchain Storage)]
    ChainStore --> RetailTx[Transfer to Retailer]
    RetailTx --> ChainStore
    RetailTx --> CustVerify[Customer Verifies Authenticity via UI]
    CustVerify --> BuyTx[Transfer to Customer]
    BuyTx --> ChainStore
    ChainStore --> End((End))
```

---

# DETAILED IMPLEMENTATION SECTION

### Step 1: Ganache Blockchain Startup
- **Purpose:** To create a local, controlled Ethereum blockchain for development.
- **Components:** Ganache Desktop App.
- **Internal Working:** Generates 10 test wallets with private keys and sets up an RPC server.
- **Outputs:** An RPC URL (e.g., HTTP://127.0.0.1:7545) and a list of accounts with 100 ETH.
- **Blockchain interaction:** Acts as the node that will receive and mine transactions.

### Step 2: MetaMask Configuration
- **Purpose:** To allow the browser to interact with the Ganache network.
- **Components:** MetaMask Browser Extension.
- **Internal Working:** User adds a Custom Network (RPC URL: 127.0.0.1:7545, Chain ID: 1337 or 5777).
- **Inputs:** RPC URL, Chain ID.
- **Outputs:** MetaMask is now pointing to the local test network instead of Mainnet.

### Step 3: Importing Ganache Accounts
- **Purpose:** To give MetaMask control over the funds and signing capabilities of the test accounts.
- **Components:** Ganache, MetaMask.
- **Internal Working:** Copy the private key from Ganache and paste it into MetaMask's "Import Account" feature.
- **Outputs:** MetaMask displays 100 ETH balance.

### Step 4: Creating Solidity Contract
- **Purpose:** To define the rules and data structure for the handbag registry.
- **Components:** Remix IDE.
- **Internal Working:** Writing the `struct`, `mapping`, `events`, and functions (`registerProduct`, `transferOwnership`).

### Step 5: Compiling Contract in Remix
- **Purpose:** To translate human-readable Solidity code into EVM bytecode.
- **Components:** Remix Solidity Compiler.
- **Internal Working:** Checks for syntax errors and compiles.
- **Outputs:** Bytecode and ABI (Application Binary Interface).

### Step 6: Connecting Remix with MetaMask
- **Purpose:** To allow Remix to deploy the contract using an account managed by MetaMask.
- **Components:** Remix Deploy Tab, MetaMask.
- **Internal Working:** Select "Injected Provider - MetaMask" in the Environment dropdown. Remix connects to `window.ethereum`.

### Step 7: Deploying Contract
- **Purpose:** To place the smart contract permanently onto the local blockchain.
- **Components:** Remix, MetaMask, Ganache.
- **Internal Working:** Remix sends a contract creation transaction.
- **Inputs:** Deployment parameters (if any).
- **Blockchain interaction:** A transaction without a 'to' address is sent, signaling contract creation.

### Step 8: Approving Deployment Transaction
- **Purpose:** To authorize gas payment for deployment.
- **Components:** MetaMask.
- **Internal Working:** User clicks "Confirm" on the MetaMask popup.
- **Outputs:** Signed transaction sent to Ganache.

### Step 9: Obtaining Contract Address
- **Purpose:** To know where the contract lives so the frontend can interact with it.
- **Components:** Remix / Ganache.
- **Outputs:** A 42-character hexadecimal address (e.g., `0x123...`).

### Step 10: Executing Smart Contract Functions
- **Purpose:** To register a bag or transfer ownership.
- **Components:** Frontend UI or Remix interface.
- **Inputs:** `productId` (e.g., "BAG-001"), `productHash`, or `newOwner` address.
- **Outputs:** Method calls routed through MetaMask for signing.

### Step 11: Recording Transactions on Blockchain
- **Purpose:** To make the state change immutable.
- **Components:** Ganache EVM.
- **Internal Working:** Miner processes the transaction, updates the mapping, emits events, and adds the block.
- **Blockchain interaction:** Block height increases; gas is deducted from the sender.

### Step 12: Viewing and Verifying Product Data
- **Purpose:** To read the blockchain state for authenticity.
- **Components:** Frontend UI -> Smart Contract.
- **Internal Working:** A `call` is made (not a transaction) to `verifyProduct`.
- **Outputs:** UI displays the product hash and current owner address. No gas is spent.

---

# PROJECT REVIEW PREPARATION

**1. What problem the project solves.**
It eliminates the reliance on easily forged paper certificates and centralized databases by providing an immutable, cryptographically secure digital identity for luxury handbags.

**2. Why blockchain is required.**
Blockchain provides an immutable, decentralized ledger. This ensures that once a handbag is registered, its history cannot be altered or deleted by malicious actors, hackers, or even the manufacturer.

**3. Why decentralization is important.**
It removes the single point of failure. Buyers and sellers can trust the cryptographic proof of the network without needing to trust a central corporate server that could go offline or be compromised.

**4. How counterfeit prevention is achieved.**
Every authentic bag gets a unique digital twin upon creation. If a counterfeiter produces a fake bag, they cannot create a valid digital twin because they do not have the private keys of the manufacturer (Admin).

**5. How transparency is achieved.**
All transactions (registrations and transfers) are recorded on a public ledger. Anyone can query the smart contract to see the current state and history of a product.

**6. How traceability is achieved.**
Through emitted events (`ProductRegistered`, `OwnershipTransferred`), the system leaves an audit trail showing the journey of the handbag from the manufacturer through various owners.

**7. How ownership is tracked.**
The smart contract maintains a mapping linking a `productId` to a struct that contains the `currentOwner`'s wallet address.

**8. Why MetaMask is required.**
MetaMask acts as a bridge between the browser and the blockchain. It securely holds the user's private keys and signs transactions, ensuring that only the actual owner can authorize a transfer.

**9. Why Ganache is used.**
Ganache provides a free, fast, local blockchain environment for testing and development, avoiding the real financial costs associated with Ethereum Mainnet gas fees.

**10. Why Remix is used.**
Remix is a zero-setup, browser-based IDE specifically designed for Solidity, making compiling and deploying smart contracts extremely efficient.

**11. How the frontend communicates with the blockchain.**
The frontend uses libraries like Ethers.js to format requests via JSON-RPC, which are routed through the MetaMask provider to the blockchain node.

**12. How transactions are created and confirmed.**
A user triggers an action on the UI; Ethers.js builds the transaction; MetaMask signs it; Ganache executes it in the EVM, mines it into a block, and returns a confirmation receipt.

**13. What happens when ownership changes.**
The smart contract verifies `msg.sender` is the current owner. If true, it updates the `currentOwner` variable to the new address and emits an event.

**14. What data is stored on-chain.**
The `productId` (string), a `productHash` (string, metadata representation), the `currentOwner` (address), and a registration status (boolean).

**15. Benefits over traditional centralized systems.**
Zero downtime, cryptographic security, trustless peer-to-peer transfers, and prevention of database manipulation.

---

# VIVA PREPARATION

### Top 30 Probable Viva Questions with Answers

1. **What is the main objective of your project?**
   *Answer:* To create a decentralized, immutable system using blockchain to authenticate luxury handbags and track their ownership history to combat counterfeiting.

2. **Why did you choose Ethereum for this project?**
   *Answer:* Ethereum supports smart contracts, which are programmable scripts necessary to define the rules of handbag registration and ownership transfer.

3. **What is a Smart Contract?**
   *Answer:* A self-executing contract with the terms of the agreement directly written into lines of code. It lives on the blockchain.

4. **What programming language did you use for the smart contract?**
   *Answer:* Solidity, an object-oriented language for writing smart contracts on various blockchain platforms, most notably Ethereum.

5. **Explain the architecture of your system.**
   *Answer:* It's a 3-tier architecture: Frontend (HTML/JS), Middleware/Wallet (MetaMask/Ethers.js), and Backend (Smart Contract on Ganache Blockchain).

6. **What is Ganache?**
   *Answer:* A personal, local blockchain used for Ethereum development, allowing us to deploy contracts, develop applications, and run tests locally safely and without cost.

7. **What is MetaMask and why is it needed?**
   *Answer:* It's a cryptocurrency wallet and browser extension. It's needed to manage user identities (private keys) and sign transactions before they are sent to the blockchain.

8. **How does your system prevent a counterfeiter from registering a fake bag?**
   *Answer:* The `registerProduct` function is protected by an `onlyAdmin` modifier. Only the wallet address that deployed the contract (the manufacturer) can register new bags.

9. **What data structure did you use to store product information?**
   *Answer:* A Solidity `struct` containing `productId`, `productHash`, `currentOwner`, and a boolean `isRegistered`.

10. **How do you look up a product's details quickly?**
    *Answer:* We use a `mapping(string => Product)` which acts like a hash table, providing O(1) lookup time for any product ID.

11. **What is a "digital twin" in the context of your project?**
    *Answer:* It is the digital representation (the record on the blockchain) of the physical luxury handbag.

12. **How do you prove that ownership has been transferred?**
    *Answer:* The `transferOwnership` function updates the `currentOwner` address in the mapping and emits an `OwnershipTransferred` event logged on the blockchain.

13. **Why do we need a `productHash` instead of storing all details (color, material, etc.) on the blockchain?**
    *Answer:* Storing large amounts of data on the blockchain is highly expensive (costs gas). Storing a hash of the metadata is cheap and ensures data integrity.

14. **What happens if someone tries to transfer a bag they don't own?**
    *Answer:* The transaction will revert. The contract checks `require(msg.sender == prod.currentOwner)`. Since `msg.sender` is cryptographically proven by MetaMask, it cannot be spoofed.

15. **What is the difference between a 'call' and a 'transaction' in your project?**
    *Answer:* A 'transaction' (like registering or transferring) changes the blockchain state and costs gas. A 'call' (like verifying a product) only reads data, changes nothing, and is free.

16. **How does the frontend communicate with MetaMask?**
    *Answer:* Through the `window.ethereum` object injected into the browser by the MetaMask extension, using Web3.js or Ethers.js libraries.

17. **What is an ABI and why is it important?**
    *Answer:* ABI stands for Application Binary Interface. It is a JSON representation of the contract's functions and is required for the frontend JS to understand how to interact with the deployed bytecode.

18. **Explain the role of Remix IDE in your workflow.**
    *Answer:* It was used to write the Solidity code, compile it into bytecode/ABI, and deploy it to the Ganache network via MetaMask.

19. **What is 'Gas' in Ethereum?**
    *Answer:* Gas is the fee required to successfully conduct a transaction or execute a contract on the Ethereum blockchain platform, compensating miners for computing energy.

20. **Can the smart contract code be changed after deployment?**
    *Answer:* No. Once deployed, the code on a specific address is immutable. To make changes, a entirely new contract must be deployed.

21. **How do you handle the physical to digital link?**
    *Answer:* The physical bag has a unique serial number or QR code. This ID matches the `productId` string stored in the smart contract mapping.

22. **What does `msg.sender` represent in Solidity?**
    *Answer:* It represents the Ethereum address of the account (or smart contract) that is calling the current function.

23. **What are Solidity Events used for?**
    *Answer:* They are used to log data to the blockchain in a searchable way. The frontend can listen to these events to update the UI dynamically.

24. **Why didn't you use a centralized database like MySQL?**
    *Answer:* A centralized database can be hacked, altered by the database admin, or go offline. Blockchain guarantees immutability, transparency, and high availability.

25. **What happens if a user loses their MetaMask private key?**
    *Answer:* They lose access to their digital assets (the digital twin of the bag). In blockchain, the private key is the sole proof of ownership.

26. **How did you test your smart contract?**
    *Answer:* We performed manual testing using the Remix IDE interface to simulate registrations, transfers, and verifications, and verified the state changes.

27. **What is a modifier in Solidity?**
    *Answer:* A modifier is code that can be run before and/or after a function call. We used it (`onlyAdmin`) to restrict access to the registration function.

28. **Is this system scalable?**
    *Answer:* On Ethereum Mainnet, scalability (high gas fees, slow tx) could be an issue. In the future, deploying to a Layer-2 solution (like Polygon) would solve this.

29. **What happens if the manufacturer goes out of business?**
    *Answer:* The blockchain network remains active. Consumers can still verify their bags and transfer ownership seamlessly because the system is decentralized.

30. **What is the most significant challenge in your system?**
    *Answer:* The "Oracle Problem"—ensuring the physical bag perfectly corresponds to the digital token. If someone steals the bag but not the digital wallet, a discrepancy occurs. NFC chips securely linked to the blockchain are a future solution.

### Topic-Specific Interview Questions
- **Blockchain/Solidity:** Explain the difference between `memory` and `storage` keywords in Solidity.
- **MetaMask/Ganache:** How does Ganache process blocks differently than the main Ethereum network? (Answer: Automining instantly vs proof-of-stake consensus).
- **Frontend Integration:** Explain how Ethers.js constructs a transaction object before sending it to the provider.
- **Architecture:** Compare your dApp architecture with a traditional Web2 application (Client-Server vs Client-Node-EVM).
- **Security:** What is a reentrancy attack, and is your contract vulnerable to it? (Answer: Not vulnerable as we don't handle Ether withdrawals).
