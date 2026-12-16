# PureMark Project Prompt

Please create a project matching the following specifications and code files exactly. Do not change anything in the project.

## Directory Structure
- .gitignore
- backend/
  - .env
  - models/
    - History.js
    - Product.js
    - User.js
  - package.json
  - routes/
    - auth.js
    - history.js
    - products.js
    - users.js
  - server.js
- blockchain/
  - contracts/
    - ProductRegistry.sol
- eslint.config.js
- index.html
- package.json
- rag_chatbot/
  - app.py
- README.md
- src/
  - App.css
  - App.jsx
  - components/
    - Footer.css
    - Footer.jsx
    - Navbar.css
    - Navbar.jsx
    - ProtectedRoute.jsx
  - context/
    - AuthContext.jsx
  - index.css
  - main.jsx
  - pages/
    - About.css
    - About.jsx
    - Admin.jsx
    - Auth.css
    - Dashboard.css
    - Dashboard.jsx
    - GenerateQR.jsx
    - History.css
    - History.jsx
    - Home.css
    - Home.jsx
    - HowItWorks.css
    - HowItWorks.jsx
    - Login.jsx
    - Profile.css
    - Profile.jsx
    - Signup.jsx
    - TrackProduct.css
    - TrackProduct.jsx
    - Transparency.css
    - Transparency.jsx
    - Verification.css
    - Verification.jsx
  - services/
    - authService.js
    - historyService.js
    - productService.js
    - userService.js
- vite.config.js

## File Contents

### `.gitignore`
```text
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

```

### `backend\.env`
```text
MONGO_URI=mongodb://localhost:27017/puremark
JWT_SECRET=supersecretpuremarkkey_change_in_production
PORT=5000

```

### `backend\models\History.js`
```javascript
const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  productId: { type: String, required: true },
  method: { type: String, enum: ['QR Scan', 'Manual Entry'], required: true },
  result: { type: String, enum: ['Authentic', 'Fake'], required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('History', HistorySchema);

```

### `backend\models\Product.js`
```javascript
const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  productId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  brand: { type: String, required: true },
  manufacturer: { type: String },
  currentOwner: { type: String },
  isAuthentic: { type: Boolean, default: true },
  blockchainHash: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', ProductSchema);

```

### `backend\models\User.js`
```javascript
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Customer', 'Manufacturer', 'Retailer', 'Admin'], default: 'Customer' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);

```

### `backend\package.json`
```json
{
  "name": "backend",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "bcryptjs": "^3.0.3",
    "cors": "^2.8.6",
    "dotenv": "^17.4.2",
    "express": "^5.2.1",
    "jsonwebtoken": "^9.0.3",
    "mongodb-memory-server": "^11.0.1",
    "mongoose": "^9.5.0"
  }
}

```

### `backend\routes\auth.js`
```javascript
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ name, email, password: hashedPassword, role });
    await user.save();

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({ token, user: { id: user._id, name, email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.status(200).json({ token, user: { id: user._id, name: user.name, email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

```

### `backend\routes\history.js`
```javascript
const express = require('express');
const History = require('../models/History');
const router = express.Router();

// Add History Record
router.post('/add', async (req, res) => {
  try {
    const { userId, productId, method, result } = req.body;
    const historyRecord = new History({ userId, productId, method, result });
    const saved = await historyRecord.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get User History
router.get('/user/:userId', async (req, res) => {
  try {
    // If we have a generic "All" history view for the demo we can just fetch all,
    // but here we filter by userId if provided. 
    // For testing without auth middleware attached yet, we can handle undefined userId.
    const query = req.params.userId !== 'all' ? { userId: req.params.userId } : {};
    const history = await History.find(query).sort({ timestamp: -1 });
    res.status(200).json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

```

### `backend\routes\products.js`
```javascript
const express = require('express');
const Product = require('../models/Product');
const router = express.Router();

// Verify Product
router.post('/verify', async (req, res) => {
  try {
    const { productId, method } = req.body;
    const product = await Product.findOne({ productId });

    if (product && product.isAuthentic) {
      return res.status(200).json({ 
        result: 'Authentic', 
        message: 'Product verified successfully',
        product 
      });
    } else {
      return res.status(200).json({ 
        result: 'Fake', 
        message: 'Product not found or marked as counterfeit' 
      });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Product Details
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ productId: req.params.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Track Product (Timeline Simulation)
router.get('/track/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ productId: req.params.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Mock timeline for tracking
    const timeline = [
      { status: 'Manufactured', location: 'Paris Facility', date: product.createdAt },
      { status: 'Registered on Blockchain', hash: product.blockchainHash, date: new Date(product.createdAt.getTime() + 86400000) },
      { status: 'Shipped to Retail', location: 'New York Boutique', date: new Date(product.createdAt.getTime() + 86400000 * 3) }
    ];

    res.status(200).json({ product, timeline });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create Product (Internal/Admin)
router.post('/', async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    const saved = await newProduct.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

```

### `backend\routes\users.js`
```javascript
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// JWT auth middleware
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// PUT /api/users/update-profile
router.put('/update-profile', authMiddleware, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Validate inputs
    if (!name || !name.trim()) return res.status(400).json({ message: 'Name cannot be empty' });
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return res.status(400).json({ message: 'Invalid email format' });

    // Check email uniqueness (allow same email)
    if (email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ message: 'Email already in use by another account' });
    }

    // Update fields
    user.name = name.trim();
    user.email = email.toLowerCase().trim();

    // Optional password update
    if (password) {
      if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    user.updatedAt = new Date();
    await user.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

```

### `backend\server.js`
```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const historyRoutes = require('./routes/history');
const userRoutes = require('./routes/users');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/users', userRoutes);

const { MongoMemoryServer } = require('mongodb-memory-server');

// Database Connection
async function startServer() {
  try {
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    await mongoose.connect(mongoUri);
    console.log('Connected to In-Memory MongoDB');
    
    // Seed some mock products for testing
    await seedDatabase();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
}

startServer();

async function seedDatabase() {
  const Product = require('./models/Product');
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.create([
      { productId: 'PRD-8X9B-2023', name: 'Classic Noir Flap', brand: 'Aura Paris', isAuthentic: true, blockchainHash: '0xabc123...' },
      { productId: 'AUTH123', name: 'Vintage Tote', brand: 'Heritage', isAuthentic: true, blockchainHash: '0xdef456...' }
    ]);
    console.log('Database seeded with mock products');
  }
}



```

### `blockchain\contracts\ProductRegistry.sol`
```sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ProductRegistry {
    address public admin;

    struct Product {
        string productId;
        string productHash;
        address currentOwner;
        bool isRegistered;
    }

    // Mapping from Product ID to Product details
    mapping(string => Product) private products;

    // Events for tracking history on-chain
    event ProductRegistered(string productId, string productHash, address indexed manufacturer);
    event OwnershipTransferred(string productId, address indexed oldOwner, address indexed newOwner);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /**
     * @dev Registers a new product digital twin on the blockchain
     * @param _productId The unique physical serial/ID of the product
     * @param _productHash A cryptographic hash of the product's metadata
     */
    function registerProduct(string memory _productId, string memory _productHash) public {
        require(!products[_productId].isRegistered, "Product already registered");
        
        products[_productId] = Product({
            productId: _productId,
            productHash: _productHash,
            currentOwner: msg.sender,
            isRegistered: true
        });

        emit ProductRegistered(_productId, _productHash, msg.sender);
    }

    /**
     * @dev Verifies if a product exists and returns its immutable data
     * @param _productId The unique physical serial/ID of the product
     * @return isAuthentic Boolean indicating if the product exists on-chain
     * @return productHash The metadata hash to compare against the centralized DB
     * @return currentOwner The wallet address of the current owner
     */
    function verifyProduct(string memory _productId) public view returns (bool isAuthentic, string memory productHash, address currentOwner) {
        Product memory prod = products[_productId];
        
        if (!prod.isRegistered) {
            return (false, "", address(0));
        }
        
        return (true, prod.productHash, prod.currentOwner);
    }

    /**
     * @dev Transfers ownership of a product to a new wallet address
     * @param _productId The unique physical serial/ID of the product
     * @param _newOwner The wallet address of the buyer/new owner
     */
    function transferOwnership(string memory _productId, address _newOwner) public {
        Product storage prod = products[_productId];
        
        require(prod.isRegistered, "Product not registered");
        require(prod.currentOwner == msg.sender || msg.sender == admin, "Not authorized to transfer ownership");
        require(_newOwner != address(0), "Invalid new owner address");

        address oldOwner = prod.currentOwner;
        prod.currentOwner = _newOwner;

        emit OwnershipTransferred(_productId, oldOwner, _newOwner);
    }
}

```

### `eslint.config.js`
```javascript
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
])

```

### `index.html`
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="PureMark - Blockchain Luxury Authentication & Transparency" />
    <title>PureMark | Blockchain Luxury Authentication & Transparency</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

```

### `package.json`
```json
{
  "name": "puremark",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.15.2",
    "ethers": "^6.16.0",
    "lucide-react": "^1.11.0",
    "react": "^19.2.5",
    "react-dom": "^19.2.5",
    "react-router-dom": "^7.14.2"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.1",
    "eslint": "^10.2.1",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.2",
    "globals": "^17.5.0",
    "vite": "^8.0.10"
  }
}

```

### `rag_chatbot\app.py`
```python
# RAG Chatbot implementation

"""RAG Chatbot using Python, FAISS, and OpenAI (or compatible) LLM.

Features:
- Load documents (PDF, txt, markdown) from ./knowledge_base
- Create embeddings with sentence-transformers (or OpenAI embeddings)
- Index embeddings in FAISS for semantic search
- Retrieve top 3-5 relevant chunks per query
- Pass retrieved context to LLM to generate answer
- Simple CLI for interaction
"""

import os
import sys
from pathlib import Path

# ---- Configuration ----
# Model settings – adjust as needed
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-3.5-turbo")  # default OpenAI model
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")

# Knowledge base directory (place PDFs, .txt, .md files here)
KB_DIR = Path(__file__).parent / "knowledge_base"

# Number of top documents to retrieve
TOP_K = int(os.getenv("TOP_K", 5))

# ---- Imports for Retrieval ----
try:
    from langchain.document_loaders import DirectoryLoader, TextLoader, PyPDFLoader
    from langchain.text_splitter import RecursiveCharacterSplitter
    from langchain.embeddings import HuggingFaceEmbeddings, OpenAIEmbeddings
    from langchain.vectorstores import FAISS
    from langchain.llms import OpenAI, AzureOpenAI, HuggingFaceHub
    from langchain.chains import RetrievalQA
except ImportError as e:
    print("Required packages not installed. Please run: pip install langchain[all] openai sentence-transformers faiss-cpu")
    sys.exit(1)

# ---- Helper Functions ----
def load_documents() -> list:
    """Load supported document types from the knowledge‑base directory."""
    if not KB_DIR.exists():
        print(f"Knowledge base directory not found: {KB_DIR}")
        sys.exit(1)
    loader = DirectoryLoader(
        str(KB_DIR),
        glob="**/*.{pdf,txt,md}",
        loader_cls=lambda path: {
            ".pdf": PyPDFLoader,
            ".txt": TextLoader,
            ".md": TextLoader,
        }[Path(path).suffix.lower()],
        show_progress=True,
    )
    docs = loader.load()
    return docs

def split_documents(docs: list) -> list:
    """Split documents into manageable chunks for embedding."""
    splitter = RecursiveCharacterSplitter(chunk_size=1000, chunk_overlap=200)
    return splitter.split_documents(docs)

def create_vectorstore(chunks: list):
    """Create FAISS index from document chunks using the selected embedding model."""
    if EMBEDDING_MODEL.lower().startswith("openai"):
        embedder = OpenAIEmbeddings()
    else:
        embedder = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL)
    vectorstore = FAISS.from_documents(chunks, embedder)
    return vectorstore

def get_llm():
    """Instantiate the language model based on configuration."""
    if LLM_MODEL.lower().startswith("gpt"):
        return OpenAI(model_name=LLM_MODEL, temperature=0)
    else:
        # Fallback to HuggingFace Hub (requires an API token)
        return HuggingFaceHub(repo_id=LLM_MODEL, model_kwargs={"temperature": 0})

def build_qa_chain(vectorstore):
    """Build a RetrievalQA chain that retrieves relevant docs and answers the query."""
    retriever = vectorstore.as_retriever(search_kwargs={"k": TOP_K})
    llm = get_llm()
    qa = RetrievalQA.from_chain_type(llm=llm, chain_type="stuff", retriever=retriever)
    return qa

def answer_query(qa_chain, query: str) -> str:
    """Run the RAG pipeline for a single query and return the answer."""
    return qa_chain.run(query)

def main():
    print("🔎 Setting up RAG chatbot…")
    docs = load_documents()
    chunks = split_documents(docs)
    vectorstore = create_vectorstore(chunks)
    qa_chain = build_qa_chain(vectorstore)
    print("✅ Ready! Type your question (or 'exit' to quit).")
    while True:
        user_input = input("\nYou: ")
        if user_input.strip().lower() in {"exit", "quit"}:
            print("👋 Goodbye!")
            break
        answer = answer_query(qa_chain, user_input)
        print(f"\nBot: {answer}")

if __name__ == "__main__":
    main()

```

### `README.md`
```md
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

```

### `src\App.css`
```css
.counter {
  font-size: 16px;
  padding: 5px 10px;
  border-radius: 5px;
  color: var(--accent);
  background: var(--accent-bg);
  border: 2px solid transparent;
  transition: border-color 0.3s;
  margin-bottom: 24px;

  &:hover {
    border-color: var(--accent-border);
  }
  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
}

.hero {
  position: relative;

  .base,
  .framework,
  .vite {
    inset-inline: 0;
    margin: 0 auto;
  }

  .base {
    width: 170px;
    position: relative;
    z-index: 0;
  }

  .framework,
  .vite {
    position: absolute;
  }

  .framework {
    z-index: 1;
    top: 34px;
    height: 28px;
    transform: perspective(2000px) rotateZ(300deg) rotateX(44deg) rotateY(39deg)
      scale(1.4);
  }

  .vite {
    z-index: 0;
    top: 107px;
    height: 26px;
    width: auto;
    transform: perspective(2000px) rotateZ(300deg) rotateX(40deg) rotateY(39deg)
      scale(0.8);
  }
}

#center {
  display: flex;
  flex-direction: column;
  gap: 25px;
  place-content: center;
  place-items: center;
  flex-grow: 1;

  @media (max-width: 1024px) {
    padding: 32px 20px 24px;
    gap: 18px;
  }
}

#next-steps {
  display: flex;
  border-top: 1px solid var(--border);
  text-align: left;

  & > div {
    flex: 1 1 0;
    padding: 32px;
    @media (max-width: 1024px) {
      padding: 24px 20px;
    }
  }

  .icon {
    margin-bottom: 16px;
    width: 22px;
    height: 22px;
  }

  @media (max-width: 1024px) {
    flex-direction: column;
    text-align: center;
  }
}

#docs {
  border-right: 1px solid var(--border);

  @media (max-width: 1024px) {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }
}

#next-steps ul {
  list-style: none;
  padding: 0;
  display: flex;
  gap: 8px;
  margin: 32px 0 0;

  .logo {
    height: 18px;
  }

  a {
    color: var(--text-h);
    font-size: 16px;
    border-radius: 6px;
    background: var(--social-bg);
    display: flex;
    padding: 6px 12px;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    transition: box-shadow 0.3s;

    &:hover {
      box-shadow: var(--shadow);
    }
    .button-icon {
      height: 18px;
      width: 18px;
    }
  }

  @media (max-width: 1024px) {
    margin-top: 20px;
    flex-wrap: wrap;
    justify-content: center;

    li {
      flex: 1 1 calc(50% - 8px);
    }

    a {
      width: 100%;
      justify-content: center;
      box-sizing: border-box;
    }
  }
}

#spacer {
  height: 88px;
  border-top: 1px solid var(--border);
  @media (max-width: 1024px) {
    height: 48px;
  }
}

.ticks {
  position: relative;
  width: 100%;

  &::before,
  &::after {
    content: '';
    position: absolute;
    top: -4.5px;
    border: 5px solid transparent;
  }

  &::before {
    left: 0;
    border-left-color: var(--border);
  }
  &::after {
    right: 0;
    border-right-color: var(--border);
  }
}

```

### `src\App.jsx`
```jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Verification from './pages/Verification';
import Transparency from './pages/Transparency';
import TrackProduct from './pages/TrackProduct';
import History from './pages/History';
import Profile from './pages/Profile';
import About from './pages/About';
import HowItWorks from './pages/HowItWorks';
import GenerateQR from './pages/GenerateQR';
import Admin from './pages/Admin';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              {/* Protected Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/verify" element={<ProtectedRoute><Verification /></ProtectedRoute>} />
              <Route path="/transparency" element={<ProtectedRoute><Transparency /></ProtectedRoute>} />
              <Route path="/track" element={<ProtectedRoute><TrackProduct /></ProtectedRoute>} />
              <Route path="/generate-qr" element={<ProtectedRoute><GenerateQR /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
              
              {/* Public/Unprotected Routes */}
              <Route path="/about" element={<About />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

```

### `src\components\Footer.css`
```css
.footer {
  background: var(--bg-dark);
  border-top: 1px solid var(--glass-border);
  padding: 4rem 2rem 1rem;
  margin-top: 4rem;
}

.footer-container {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 3rem;
  margin-bottom: 3rem;
}

.footer-brand {
  flex: 1;
  min-width: 300px;
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--gold-primary);
  text-decoration: none;
  margin-bottom: 1rem;
}

.footer-desc {
  color: var(--text-muted);
  margin-bottom: 1.5rem;
  max-width: 400px;
}

.social-links {
  display: flex;
  gap: 1rem;
}

.social-icon {
  color: var(--text-muted);
  transition: color 0.3s ease;
}

.social-icon:hover {
  color: var(--gold-primary);
}

.footer-links {
  display: flex;
  gap: 4rem;
  flex-wrap: wrap;
}

.link-group h3 {
  font-size: 1.1rem;
  color: var(--text-main);
  margin-bottom: 1rem;
}

.link-group a {
  display: block;
  color: var(--text-muted);
  margin-bottom: 0.5rem;
  transition: color 0.3s ease;
}

.link-group a:hover {
  color: var(--gold-primary);
  padding-left: 5px;
}

.footer-bottom {
  max-width: 1400px;
  margin: 0 auto;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 1rem;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.9rem;
}

```

### `src\components\Footer.jsx`
```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <Shield className="logo-icon" size={24} />
            <span>PureMark</span>
          </Link>
          <p className="footer-desc">
            Blockchain-based authentication and supply chain transparency for luxury handbags.
          </p>
        </div>
        
        <div className="footer-links">
          <div className="link-group">
            <h3>Platform</h3>
            <Link to="/verify">Verify Product</Link>
            <Link to="/track">Track Origins</Link>
            <Link to="/transparency">Transparency</Link>
          </div>
          <div className="link-group">
            <h3>Company</h3>
            <Link to="/about">About Us</Link>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div className="link-group">
            <h3>Legal</h3>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} PureMark. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;

```

### `src\components\Navbar.css`
```css
.navbar {
  background: var(--glass-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--glass-border);
  padding: 1rem 2rem;
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.navbar-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--gold-primary);
  text-decoration: none;
}

.logo-icon {
  color: var(--gold-primary);
}

.nav-menu {
  display: flex;
  gap: 2rem;
}

.nav-link {
  color: var(--text-main);
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
  position: relative;
}

.nav-link:hover, .nav-link.active {
  color: var(--gold-primary);
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: -5px;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: var(--gold-primary);
}

.nav-actions {
  display: flex;
  gap: 1rem;
}

```

### `src\components\Navbar.jsx`
```jsx
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Bell, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const connectWallet = () => {
    alert("Wallet integration (e.g. MetaMask) would connect here.");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <Shield className="logo-icon" />
          <span>PureMark</span>
        </Link>
        <div className="nav-menu" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div className="search-bar" style={{ position: 'relative', marginRight: '1rem' }}>
            <input type="text" placeholder="Search product ID..." style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '0.4rem 1rem', borderRadius: '20px', color: '#fff', fontSize: '0.85rem', width: '200px' }} />
          </div>
          <Link to="/verify" className={`nav-link ${location.pathname === '/verify' ? 'active' : ''}`}>Verify</Link>
          <Link to="/track" className={`nav-link ${location.pathname === '/track' ? 'active' : ''}`}>Track</Link>
          <Link to="/transparency" className={`nav-link ${location.pathname === '/transparency' ? 'active' : ''}`}>Transparency</Link>
          <Link to="/how-it-works" className={`nav-link ${location.pathname === '/how-it-works' ? 'active' : ''}`}>How It Works</Link>
        </div>
        <div className="nav-actions">
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              {(user.role === 'Manufacturer' || user.role === 'Admin') && (
                <Link to="/generate-qr" className="nav-link" style={{ fontSize: '0.9rem', color: 'var(--gold-primary)' }}>Generate QR</Link>
              )}
              <div style={{ position: 'relative' }}>
                <Bell size={20} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setShowNotifications(!showNotifications)} />
                <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', width: '8px', height: '8px', borderRadius: '50%' }}></span>
                {showNotifications && (
                  <div className="glass-panel" style={{ position: 'absolute', top: '30px', right: '-50px', width: '250px', padding: '1rem', zIndex: 100 }}>
                    <p style={{ fontSize: '0.85rem', margin: '0 0 0.5rem', color: 'var(--gold-primary)' }}>Notifications</p>
                    <p style={{ fontSize: '0.85rem', margin: 0, color: 'var(--text-main)', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>New scan detected for PRD-8X9B...</p>
                    <p style={{ fontSize: '0.85rem', margin: '0.5rem 0 0', color: 'var(--text-main)' }}>Ownership transfer complete.</p>
                  </div>
                )}
              </div>
              <button onClick={connectWallet} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
                <Wallet size={16} /> Wallet
              </button>
              <Link to="/dashboard" className="btn btn-outline">Dashboard</Link>
              <button onClick={handleLogout} className="btn btn-primary">Log Out</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">Sign In</Link>
              <Link to="/signup" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

```

### `src\components\ProtectedRoute.jsx`
```jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/signup" replace />;
  }

  return children;
}

export default ProtectedRoute;

```

### `src\context\AuthContext.jsx`
```jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    setUser(authService.getCurrentUser());
  }, []);

  const login = async (email, password) => {
    const loggedInUser = await authService.login(email, password);
    if (loggedInUser) {
      setUser(loggedInUser);
      return true;
    }
    return false;
  };

  const signup = async (userData) => {
    const newUser = await authService.signup(userData);
    if (newUser) {
      setUser(newUser);
      return true;
    }
    return false;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateUser = (updatedData) => {
    const merged = { ...user, ...updatedData };
    localStorage.setItem('puremark_user', JSON.stringify(merged));
    setUser(merged);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

```

### `src\index.css`
```css
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Inter:wght@300;400;500;600&display=swap');

:root {
  --bg-dark: #080808;
  --bg-card: rgba(20, 20, 20, 0.6);
  --gold-primary: #D4AF37;
  --gold-light: #F3E5AB;
  --gold-dark: #AA8222;
  --text-main: #F5F5F5;
  --text-muted: #A0A0A0;
  --glass-border: rgba(212, 175, 55, 0.2);
  --glass-bg: rgba(15, 15, 15, 0.7);
  --glass-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  --font-heading: 'Cinzel', serif;
  --font-body: 'Inter', sans-serif;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--bg-dark);
  color: var(--text-main);
  font-family: var(--font-body);
  line-height: 1.6;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading);
  font-weight: 600;
  color: var(--gold-primary);
  margin-bottom: 1rem;
}

a {
  color: var(--text-main);
  text-decoration: none;
  transition: color 0.3s ease;
}

a:hover {
  color: var(--gold-primary);
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

main {
  flex: 1;
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

/* Glassmorphism Utilities */
.glass-panel {
  background: var(--glass-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow);
  border-radius: 12px;
  padding: 2rem;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.glass-panel:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 40px 0 rgba(212, 175, 55, 0.15);
  border-color: rgba(212, 175, 55, 0.4);
}

/* Buttons */
.btn {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  font-family: var(--font-body);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  font-size: 0.9rem;
}

.btn-primary {
  background: linear-gradient(135deg, var(--gold-primary), var(--gold-dark));
  color: #000;
  box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
}

.btn-primary:hover {
  background: linear-gradient(135deg, var(--gold-light), var(--gold-primary));
  box-shadow: 0 6px 20px rgba(212, 175, 55, 0.5);
  transform: translateY(-2px);
}

.btn-outline {
  background: transparent;
  color: var(--gold-primary);
  border: 1px solid var(--gold-primary);
}

.btn-outline:hover {
  background: rgba(212, 175, 55, 0.1);
  transform: translateY(-2px);
}

/* Forms */
.form-group {
  margin-bottom: 1.5rem;
}

.form-label {
  display: block;
  margin-bottom: 0.5rem;
  color: var(--text-muted);
  font-size: 0.9rem;
}

.form-input {
  width: 100%;
  padding: 0.8rem 1rem;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  color: var(--text-main);
  font-family: var(--font-body);
  transition: border-color 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: var(--gold-primary);
}

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.8s ease forwards;
}

/* Page Layout */
.page-header {
  text-align: center;
  margin-bottom: 3rem;
}

.page-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.page-header p {
  color: var(--text-muted);
  max-width: 600px;
  margin: 0 auto;
}

```

### `src\main.jsx`
```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

```

### `src\pages\About.css`
```css
.about-wrapper {
  padding-top: 2rem;
  padding-bottom: 4rem;
  max-width: 1200px;
  margin: 0 auto;
}

.text-center {
  text-align: center;
}

.mb-3 {
  margin-bottom: 1rem;
}

/* Hero / Vision */
.about-hero {
  margin-bottom: 5rem;
  padding: 3rem 1rem;
  background: radial-gradient(circle at center, rgba(212,175,55,0.1) 0%, transparent 70%);
}

.about-hero h1 {
  font-size: 3.5rem;
  margin-bottom: 1.5rem;
  color: var(--gold-primary);
}

.vision-text {
  font-size: 1.25rem;
  color: var(--text-main);
  max-width: 800px;
  margin: 0 auto;
  line-height: 1.8;
}

/* Problem & Solution */
.problem-solution-section {
  display: flex;
  gap: 2rem;
  margin-bottom: 5rem;
}

.ps-card {
  flex: 1;
  padding: 3rem;
  position: relative;
}

.ps-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 1.5rem;
}

.ps-icon.red {
  background: rgba(239, 68, 68, 0.1);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.ps-icon.green {
  background: rgba(34, 197, 94, 0.1);
  color: #4ade80;
  border: 1px solid rgba(34, 197, 94, 0.3);
}

.ps-card h2 {
  font-size: 1.8rem;
  margin-bottom: 1rem;
}

.ps-card p {
  color: var(--text-muted);
  line-height: 1.7;
  font-size: 1.05rem;
}

/* Section Titles */
.section-title {
  font-size: 2.2rem;
  margin-bottom: 3rem;
  position: relative;
  display: inline-block;
  left: 50%;
  transform: translateX(-50%);
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 2px;
  background: var(--gold-primary);
}

/* Benefits */
.benefits-section {
  margin-bottom: 5rem;
}

.benefits-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.benefit-card {
  padding: 3rem 2rem;
  text-align: center;
  transition: transform 0.3s ease;
}

.benefit-card:hover {
  transform: translateY(-5px);
}

.benefit-card h3 {
  font-size: 1.4rem;
  margin-bottom: 1rem;
}

.benefit-card p {
  color: var(--text-muted);
  line-height: 1.6;
}

/* Tech Stack */
.tech-stack-section {
  padding: 4rem 3rem;
  background: linear-gradient(135deg, rgba(15,15,15,0.9), rgba(0,0,0,1));
}

.tech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 3rem;
  text-align: center;
}

.tech-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.tech-item .gold-icon {
  margin-bottom: 1.5rem;
}

.tech-item h4 {
  font-size: 1.2rem;
  margin-bottom: 0.8rem;
  color: var(--text-main);
  font-family: var(--font-body);
}

.tech-item p {
  color: var(--text-muted);
  font-size: 0.95rem;
  line-height: 1.5;
}

/* Animations */
@keyframes slideUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-up {
  opacity: 0;
  animation: slideUp 0.6s ease forwards;
}

/* Responsive */
@media (max-width: 900px) {
  .problem-solution-section {
    flex-direction: column;
  }
}

```

### `src\pages\About.jsx`
```jsx
import React from 'react';
import { AlertTriangle, Link as ChainLink, Shield, Eye, Lock, Code, Server, Cpu } from 'lucide-react';
import './About.css';

function About() {
  return (
    <div className="about-wrapper animate-fade-in">
      
      {/* Vision Section */}
      <section className="about-hero text-center">
        <h1>Pioneering Trust in Luxury</h1>
        <p className="vision-text">
          Our vision at PureMark is to create a world where authenticity is absolute. 
          We bridge the gap between physical artisanship and digital provenance, 
          ensuring that every luxury asset carries its legacy securely into the future.
        </p>
      </section>

      {/* Problem & Solution */}
      <section className="problem-solution-section">
        <div className="ps-card glass-panel animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="ps-icon red">
            <AlertTriangle size={32} />
          </div>
          <h2>The Problem</h2>
          <p>
            The global luxury market loses over $30 billion annually to counterfeit goods. 
            Traditional paper certificates and serial numbers are easily forged, leaving consumers 
            vulnerable and damaging brand reputation. The secondary market operates on blind trust, 
            with no reliable way to verify the history of an item.
          </p>
        </div>

        <div className="ps-card glass-panel animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="ps-icon green">
            <ChainLink size={32} />
          </div>
          <h2>The Solution</h2>
          <p>
            PureMark utilizes decentralized blockchain technology coupled with secure NFC tags. 
            By minting a "Digital Twin" for every physical product, we create a mathematical proof 
            of authenticity that cannot be duplicated or destroyed. Verifying a product takes seconds 
            and guarantees 100% certainty.
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section className="benefits-section">
        <h2 className="section-title text-center">Core Benefits</h2>
        <div className="benefits-grid">
          <div className="benefit-card glass-panel animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <Shield size={40} className="gold-icon mb-3" />
            <h3>Trust</h3>
            <p>Eradicate doubt. Whether buying directly from a boutique or the secondary market, mathematical certainty replaces blind trust.</p>
          </div>
          <div className="benefit-card glass-panel animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <Eye size={40} className="gold-icon mb-3" />
            <h3>Transparency</h3>
            <p>Access the complete, unalterable history of your asset. Track its journey from raw material sourcing to artisan assembly.</p>
          </div>
          <div className="benefit-card glass-panel animate-slide-up" style={{ animationDelay: '0.5s' }}>
            <Lock size={40} className="gold-icon mb-3" />
            <h3>Security</h3>
            <p>Smart contracts secure the ownership title. Transferring a bag transfers its digital certificate, making stolen goods impossible to resell.</p>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="tech-stack-section glass-panel animate-slide-up" style={{ animationDelay: '0.6s' }}>
        <h2 className="section-title text-center">The Technology Stack</h2>
        <div className="tech-grid">
          <div className="tech-item">
            <Code size={32} className="gold-icon" />
            <h4>React Frontend</h4>
            <p>A lightning-fast, modern web interface ensuring a seamless user experience.</p>
          </div>
          <div className="tech-item">
            <Server size={32} className="gold-icon" />
            <h4>Web3 Integration</h4>
            <p>Direct interaction with decentralized networks via Ethers.js and Web3 protocols.</p>
          </div>
          <div className="tech-item">
            <Cpu size={32} className="gold-icon" />
            <h4>Smart Contracts</h4>
            <p>Immutable logic deployed on Ethereum/Polygon to handle ownership and provenance.</p>
          </div>
        </div>
      </section>

    </div>
  );
}

export default About;

```

### `src\pages\Admin.jsx`
```jsx
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Users, Activity, Settings, AlertTriangle } from 'lucide-react';

function Admin() {
  const { user } = useAuth();

  if (!user || user.role !== 'Admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="page-container animate-fade-in" style={{ padding: '2rem 1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1>Admin Control Center</h1>
        <p>Platform management and ecosystem analytics.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', padding: '1rem', borderRadius: '12px' }}>
            <Users size={32} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.2rem', color: 'var(--text-muted)' }}>Active Users</h4>
            <h2 style={{ margin: 0 }}>1,248</h2>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(212, 175, 55, 0.15)', color: 'var(--gold-primary)', padding: '1rem', borderRadius: '12px' }}>
            <Activity size={32} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.2rem', color: 'var(--text-muted)' }}>Daily Scans</h4>
            <h2 style={{ margin: 0 }}>4,892</h2>
          </div>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', padding: '1rem', borderRadius: '12px' }}>
            <AlertTriangle size={32} />
          </div>
          <div>
            <h4 style={{ margin: '0 0 0.2rem', color: 'var(--text-muted)' }}>Flags/Counterfeits</h4>
            <h2 style={{ margin: 0 }}>34</h2>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
          <h3>System Settings</h3>
          <Settings size={20} className="gold-icon" />
        </div>
        <p style={{ color: 'var(--text-muted)' }}>Advanced configuration and user role management will appear here.</p>
      </div>
    </div>
  );
}

export default Admin;

```

### `src\pages\Auth.css`
```css
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
  padding: 2rem;
}

.auth-card {
  width: 100%;
  max-width: 500px;
  padding: 3rem;
}

.auth-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.auth-header h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.auth-header p {
  color: var(--text-muted);
}

.w-100 {
  width: 100%;
}

.mt-4 {
  margin-top: 1rem;
}

.auth-footer {
  margin-top: 2rem;
  text-align: center;
  color: var(--text-muted);
}

.toggle-link {
  color: var(--gold-primary);
  font-family: var(--font-body);
  font-weight: 600;
  text-decoration: none;
}

.toggle-link:hover {
  text-decoration: underline;
}

.error-message {
  background: rgba(255, 0, 0, 0.1);
  color: #ff6b6b;
  padding: 0.8rem;
  border-radius: 4px;
  border: 1px solid rgba(255, 0, 0, 0.3);
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
  text-align: center;
}

```

### `src\pages\Dashboard.css`
```css
.dashboard-wrapper {
  padding-top: 1rem;
  padding-bottom: 4rem;
}

.dashboard-header {
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.dashboard-header p {
  color: var(--text-muted);
}

/* Grid Layout */
.dashboard-grid {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 2rem;
}

/* Utilities */
.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
}

.w-100 {
  width: 100%;
}

.mt-3 {
  margin-top: 1rem;
}

.flex-center-gap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

/* Profile Card */
.profile-card {
  text-align: center;
  padding: 2.5rem 1.5rem;
  margin-bottom: 2rem;
}

.profile-avatar {
  width: 80px;
  height: 80px;
  background: rgba(212, 175, 55, 0.1);
  border: 2px solid var(--gold-primary);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 1.5rem;
}

.profile-info h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.profile-role, .profile-email {
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 0.3rem;
  font-size: 0.9rem;
}

.profile-role {
  color: var(--gold-primary);
  font-weight: 500;
}

/* Quick Actions */
.quick-actions h3 {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid var(--glass-border);
  padding-bottom: 0.5rem;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  color: var(--text-main);
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: rgba(212, 175, 55, 0.08);
  border-color: var(--gold-primary);
  transform: translateX(5px);
}

/* Stats Section */
.stats-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-box {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1.5rem;
}

.stat-icon-wrapper {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.stat-icon-wrapper.blue { background: rgba(59, 130, 246, 0.15); color: #60a5fa; }
.stat-icon-wrapper.green { background: rgba(34, 197, 94, 0.15); color: #4ade80; }
.stat-icon-wrapper.red { background: rgba(239, 68, 68, 0.15); color: #f87171; }

.stat-details h4 {
  font-family: var(--font-body);
  font-size: 0.9rem;
  color: var(--text-muted);
  margin-bottom: 0.2rem;
  font-weight: 500;
}

.stat-details h2 {
  font-size: 2rem;
  margin: 0;
  color: var(--text-main);
  font-family: var(--font-body);
}

/* Activity Section */
.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid var(--glass-border);
  padding-bottom: 1rem;
}

.activity-header h3 {
  margin: 0;
  font-size: 1.3rem;
}

.view-all-link {
  color: var(--gold-primary);
  font-size: 0.9rem;
}

.view-all-link:hover {
  text-decoration: underline;
}

.table-responsive {
  overflow-x: auto;
}

.activity-table {
  width: 100%;
  border-collapse: collapse;
}

.activity-table th, .activity-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.activity-table th {
  color: var(--text-muted);
  font-weight: 500;
  font-size: 0.9rem;
}

.activity-table tr:hover td {
  background: rgba(255, 255, 255, 0.02);
}

.font-mono {
  font-family: monospace;
  color: var(--gold-light);
  letter-spacing: 0.5px;
}

.text-muted {
  color: var(--text-muted);
  font-size: 0.9rem;
}

/* Status Badges */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-badge.authentic {
  background: rgba(34, 197, 94, 0.1);
  color: #4ade80;
  border: 1px solid rgba(34, 197, 94, 0.2);
}

.status-badge.fake {
  background: rgba(239, 68, 68, 0.1);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.2);
}

/* Animations */
@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-up {
  opacity: 0;
  animation: slideUp 0.6s ease forwards;
}

/* Responsive */
@media (max-width: 900px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

```

### `src\pages\Dashboard.jsx`
```jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { historyService } from '../services/historyService';
import { User, Mail, Shield, CheckCircle, XCircle, Search, MapPin, Clock, Edit2 } from 'lucide-react';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();
  const [recentActivities, setRecentActivities] = useState([]);
  const [stats, setStats] = useState({ total: 0, authentic: 0, fake: 0 });

  useEffect(() => {
    const fetchData = async () => {
      const history = await historyService.getHistory();
      setRecentActivities(history.slice(0, 4));
      
      const statsData = await historyService.getStats();
      setStats(statsData);
    };
    fetchData();
  }, []);

  return (
    <div className="dashboard-wrapper animate-fade-in">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Manage your account and view verification insights.</p>
      </div>

      <div className="dashboard-grid">
        {/* Left Column: Profile & Actions */}
        <div className="dashboard-sidebar">
          {/* User Profile Card */}
          <div className="profile-card glass-panel animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="profile-avatar">
              <User size={40} className="gold-icon" />
            </div>
            <div className="profile-info">
              <h3>{user?.name || 'Guest User'}</h3>
              <p className="profile-role"><Shield size={14} /> {user?.role || 'Customer'}</p>
              <p className="profile-email"><Mail size={14} /> {user?.email || 'user@example.com'}</p>
            </div>
            <button className="btn btn-outline btn-sm w-100 mt-3 flex-center-gap">
              <Edit2 size={16} /> Edit Profile
            </button>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions glass-panel animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <Link to="/verify" className="action-btn">
                <Search size={20} className="gold-icon" />
                <span>Verify Product</span>
              </Link>
              <Link to="/track" className="action-btn">
                <MapPin size={20} className="gold-icon" />
                <span>Track Product</span>
              </Link>
              <Link to="/history" className="action-btn">
                <Clock size={20} className="gold-icon" />
                <span>View History</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Stats & Activity */}
        <div className="dashboard-main">
          {/* Stats Section */}
          <div className="stats-container animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="stat-box glass-panel">
              <div className="stat-icon-wrapper blue">
                <Search size={24} />
              </div>
              <div className="stat-details">
                <h4>Total Verifications</h4>
                <h2>{stats.total}</h2>
              </div>
            </div>
            <div className="stat-box glass-panel">
              <div className="stat-icon-wrapper green">
                <CheckCircle size={24} />
              </div>
              <div className="stat-details">
                <h4>Authentic</h4>
                <h2>{stats.authentic}</h2>
              </div>
            </div>
            <div className="stat-box glass-panel">
              <div className="stat-icon-wrapper red">
                <XCircle size={24} />
              </div>
              <div className="stat-details">
                <h4>Non-Authentic</h4>
                <h2>{stats.fake}</h2>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="activity-section glass-panel animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <div className="activity-header">
              <h3>Recent Activity</h3>
              <Link to="/history" className="view-all-link">View All</Link>
            </div>
            
            <div className="table-responsive">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th>Product ID</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivities.map((activity) => (
                    <tr key={activity.id}>
                      <td className="font-mono">{activity.serial || activity.productId}</td>
                      <td>{activity.method}</td>
                      <td>
                        <span className={`status-badge ${(activity.result || activity.status).toLowerCase()}`}>
                          {(activity.result || activity.status) === 'Authentic' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                          {activity.result || activity.status}
                        </span>
                      </td>
                      <td className="text-muted">{activity.time || 'Just now'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {/* Bookmarks Section */}
          <div className="bookmarks-section glass-panel animate-slide-up" style={{ animationDelay: '0.5s', marginTop: '2rem' }}>
            <div className="activity-header">
              <h3>Saved Bookmarks</h3>
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', padding: '1rem', borderRadius: '8px', flex: 1, minWidth: '200px' }}>
                <h4 style={{ margin: '0 0 0.5rem', color: 'var(--gold-primary)' }}>PRD-8X9B-2023</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Classic Noir Flap - Aura Paris</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
                  <Link to="/track" style={{ fontSize: '0.85rem', color: 'var(--text-main)', textDecoration: 'none' }}>Track</Link>
                  <span style={{ fontSize: '0.85rem', color: '#f87171', cursor: 'pointer' }}>Remove</span>
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', padding: '1rem', borderRadius: '8px', flex: 1, minWidth: '200px' }}>
                <h4 style={{ margin: '0 0 0.5rem', color: 'var(--gold-primary)' }}>AUTH123</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Vintage Tote - Verified</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
                  <Link to="/track" style={{ fontSize: '0.85rem', color: 'var(--text-main)', textDecoration: 'none' }}>Track</Link>
                  <span style={{ fontSize: '0.85rem', color: '#f87171', cursor: 'pointer' }}>Remove</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

```

### `src\pages\GenerateQR.jsx`
```jsx
import React, { useState } from 'react';
import { QrCode, Plus, Download, Hash } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

function GenerateQR() {
  const { user } = useAuth();
  const [productDetails, setProductDetails] = useState({
    model: '',
    brand: 'Aura Paris', // Default mock brand
    batch: ''
  });
  const [generatedQR, setGeneratedQR] = useState(null);

  // Role-based access check
  if (!user || (user.role !== 'Manufacturer' && user.role !== 'Admin')) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!productDetails.model || !productDetails.batch) return;
    
    // Simulate generation of a unique ID and QR
    const randomHex = Math.floor(Math.random()*16777215).toString(16);
    setGeneratedQR(`PRD-${randomHex.toUpperCase()}-${new Date().getFullYear()}`);
  };

  return (
    <div className="page-container animate-fade-in" style={{ padding: '2rem 1rem', maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1>Generate QR Codes</h1>
        <p>Mint new product digital twins and generate NFC/QR links.</p>
      </div>

      <div className="glass-panel" style={{ padding: '3rem' }}>
        <form onSubmit={handleGenerate}>
          <div className="form-group">
            <label className="form-label">Brand</label>
            <input type="text" className="form-input" value={productDetails.brand} readOnly />
          </div>
          <div className="form-group">
            <label className="form-label">Product Model</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Classic Noir Flap" 
              value={productDetails.model}
              onChange={(e) => setProductDetails({...productDetails, model: e.target.value})}
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Batch / Production Run</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. BATCH-04-2024" 
              value={productDetails.batch}
              onChange={(e) => setProductDetails({...productDetails, batch: e.target.value})}
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary w-100 mt-4" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={18} /> Generate Digital Twin
          </button>
        </form>

        {generatedQR && (
          <div className="generated-result animate-slide-up" style={{ marginTop: '3rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '2rem' }}>
            <h3 style={{ color: 'var(--gold-primary)', marginBottom: '1rem' }}>Successfully Minted!</h3>
            <div style={{ background: '#fff', padding: '1.5rem', display: 'inline-block', borderRadius: '12px', marginBottom: '1.5rem' }}>
              <QrCode size={150} color="#000" />
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Product ID: </span>
              <span style={{ fontFamily: 'monospace', color: 'var(--text-main)', fontSize: '1.2rem', marginLeft: '0.5rem' }}>{generatedQR}</span>
            </div>
            <button className="btn btn-outline mt-4" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Download size={16} /> Download QR Assets
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default GenerateQR;

```

### `src\pages\History.css`
```css
.history-wrapper {
  padding-top: 2rem;
  padding-bottom: 4rem;
  max-width: 1200px;
  margin: 0 auto;
}

.history-header {
  text-align: center;
  margin-bottom: 3rem;
}

.history-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.history-container {
  padding: 2rem;
}

/* Filters */
.filters-section {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--glass-border);
  justify-content: space-between;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.filter-group label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-muted);
  font-size: 0.95rem;
}

.filter-buttons {
  display: flex;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  overflow: hidden;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 1rem;
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-family: var(--font-body);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-main);
}

.filter-btn.active {
  background: rgba(212, 175, 55, 0.15);
  color: var(--gold-primary);
  font-weight: 500;
}

/* Table */
.table-responsive {
  overflow-x: auto;
}

.history-table {
  width: 100%;
  border-collapse: collapse;
}

.history-table th {
  text-align: left;
  padding: 1rem;
  color: var(--gold-primary);
  font-weight: 500;
  border-bottom: 1px solid var(--glass-border);
  text-transform: uppercase;
  font-size: 0.85rem;
  letter-spacing: 1px;
}

.history-table td {
  padding: 1.2rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  vertical-align: middle;
}

.history-table tr:last-child td {
  border-bottom: none;
}

.history-table tr:hover td {
  background: rgba(255, 255, 255, 0.02);
}

.serial-cell {
  color: var(--gold-light);
  letter-spacing: 1px;
  font-size: 1.05rem;
}

.method-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-main);
  background: rgba(255, 255, 255, 0.05);
  padding: 0.3rem 0.8rem;
  border-radius: 4px;
  font-size: 0.9rem;
}

/* Status Badges reused from Dashboard */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-badge.authentic {
  background: rgba(34, 197, 94, 0.1);
  color: #4ade80;
  border: 1px solid rgba(34, 197, 94, 0.2);
}

.status-badge.fake {
  background: rgba(239, 68, 68, 0.1);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.datetime-cell {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.date-text {
  display: block;
  color: var(--text-main);
  margin-bottom: 0.2rem;
}

.time-text {
  font-size: 0.85rem;
}

.empty-state {
  text-align: center;
  padding: 4rem 1rem !important;
  color: var(--text-muted);
  font-style: italic;
}

.history-footer {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  text-align: right;
  font-size: 0.9rem;
}

/* Responsive */
@media (max-width: 768px) {
  .filters-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 1.5rem;
  }
  
  .filter-group {
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
  }
  
  .filter-buttons {
    width: 100%;
    display: flex;
  }
  
  .filter-btn {
    flex: 1;
    justify-content: center;
  }
}

```

### `src\pages\History.jsx`
```jsx
import React, { useState, useEffect } from 'react';
import { Filter, CheckCircle, XCircle, Search, QrCode, Calendar, Download } from 'lucide-react';
import { historyService } from '../services/historyService';
import './History.css';

function History() {
  const [historyData, setHistoryData] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      const data = await historyService.getHistory();
      setHistoryData(data);
    };
    fetchHistory();
  }, []);

  const [methodFilter, setMethodFilter] = useState('All'); // 'All', 'QR Scan', 'Manual Entry'
  const [resultFilter, setResultFilter] = useState('All'); // 'All', 'Authentic', 'Fake'

  // Apply filters
  const filteredHistory = historyData.filter(item => {
    const matchMethod = methodFilter === 'All' || item.method === methodFilter;
    const matchResult = resultFilter === 'All' || item.result === resultFilter;
    return matchMethod && matchResult;
  });

  const exportToCSV = () => {
    const headers = ['ID,Product Serial ID,Method,Result,Date,Time'];
    const csvRows = filteredHistory.map(row => 
      `${row.id},${row.serial},${row.method},${row.result},"${row.date}","${row.time}"`
    );
    const csvContent = headers.concat(csvRows).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'puremark_history.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="history-wrapper animate-fade-in">
      <div className="history-header">
        <h1>Transaction History</h1>
        <p>A complete log of your verifications and interactions.</p>
      </div>

      <div className="history-container glass-panel">
        
        {/* Filters Section */}
        <div className="filters-section">
          <div className="filters-left" style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div className="filter-group">
              <label><Filter size={16} /> Filter by Method:</label>
              <div className="filter-buttons">
                <button 
                  className={`filter-btn ${methodFilter === 'All' ? 'active' : ''}`}
                  onClick={() => setMethodFilter('All')}
                >All</button>
                <button 
                  className={`filter-btn ${methodFilter === 'QR Scan' ? 'active' : ''}`}
                  onClick={() => setMethodFilter('QR Scan')}
                ><QrCode size={14} /> QR</button>
                <button 
                  className={`filter-btn ${methodFilter === 'Manual Entry' ? 'active' : ''}`}
                  onClick={() => setMethodFilter('Manual Entry')}
                ><Search size={14} /> Manual</button>
              </div>
            </div>

            <div className="filter-group">
              <label><Filter size={16} /> Filter by Result:</label>
              <div className="filter-buttons">
                <button 
                  className={`filter-btn ${resultFilter === 'All' ? 'active' : ''}`}
                  onClick={() => setResultFilter('All')}
                >All</button>
                <button 
                  className={`filter-btn ${resultFilter === 'Authentic' ? 'active' : ''}`}
                  onClick={() => setResultFilter('Authentic')}
                ><CheckCircle size={14} /> Authentic</button>
                <button 
                  className={`filter-btn ${resultFilter === 'Fake' ? 'active' : ''}`}
                  onClick={() => setResultFilter('Fake')}
                ><XCircle size={14} /> Fake</button>
              </div>
            </div>
          </div>
          
          <div className="filters-right">
            <button className="btn btn-outline flex-center-gap" onClick={exportToCSV}>
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>

        {/* History Table */}
        <div className="table-responsive">
          <table className="history-table">
            <thead>
              <tr>
                <th>Product Serial ID</th>
                <th>Method</th>
                <th>Result</th>
                <th>Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length > 0 ? (
                filteredHistory.map((record) => (
                  <tr key={record.id} className="animate-slide-up" style={{ animationDuration: '0.4s' }}>
                    <td className="font-mono serial-cell">{record.serial}</td>
                    <td>
                      <span className="method-badge">
                        {record.method === 'QR Scan' ? <QrCode size={14} /> : <Search size={14} />}
                        {record.method}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${record.result.toLowerCase()}`}>
                        {record.result === 'Authentic' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                        {record.result}
                      </span>
                    </td>
                    <td className="datetime-cell">
                      <Calendar size={14} className="text-muted" />
                      <div>
                        <span className="date-text">{record.date}</span>
                        <span className="time-text text-muted">{record.time}</span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="empty-state">
                    No verification records found matching the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination summary (visual only) */}
        <div className="history-footer">
          <span className="text-muted">Showing {filteredHistory.length} of {historyData.length} records</span>
        </div>

      </div>
    </div>
  );
}

export default History;

```

### `src\pages\Home.css`
```css
/* Base spacing adjustments to avoid excessive gaps */
.home-container {
  padding-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 3rem; /* Tighter gap between major sections */
}

/* Hero Section */
.hero-section {
  text-align: center;
  padding: 4rem 1rem;
  background: radial-gradient(circle at center, rgba(212,175,55,0.1) 0%, transparent 70%);
  border-radius: 12px;
  border: 1px solid rgba(212,175,55,0.05);
}

.hero-content h1 {
  font-size: 3.5rem;
  line-height: 1.1;
  margin-bottom: 0.5rem;
  color: var(--text-main);
}

.hero-content .subtitle {
  font-size: 1.2rem;
  color: var(--gold-primary);
  margin-bottom: 2rem;
  font-weight: 500;
  letter-spacing: 1px;
}

.hero-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

/* Common icon styling */
.gold-icon {
  color: var(--gold-primary);
}

.flex-center {
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

/* Alternating Sections */
.alternating-sections {
  display: flex;
  flex-direction: column;
  gap: 2rem; /* Minimal gap between rows */
}

.alt-row {
  display: flex;
  align-items: center;
  gap: 3rem; /* Close alignment */
}

.alt-row.reverse {
  flex-direction: row-reverse;
}

.alt-image {
  flex: 1;
  min-height: 300px;
  background: linear-gradient(135deg, rgba(20,20,20,0.8), rgba(0,0,0,0.9));
  border: 1px solid var(--glass-border);
  position: relative;
  overflow: hidden;
}

.floating-badge {
  position: absolute;
  bottom: 2rem;
  right: 2rem;
  background: rgba(0,0,0,0.8);
  border: 1px solid var(--gold-primary);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: var(--gold-primary);
  backdrop-filter: blur(4px);
  animation: float 4s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.alt-text {
  flex: 1;
}

.alt-text h2 {
  font-size: 2rem;
  margin-bottom: 1rem;
}

.alt-text p {
  color: var(--text-muted);
  font-size: 1.05rem;
  line-height: 1.6;
}

/* QR Code Section */
.qr-section {
  display: flex;
  align-items: center;
  gap: 3rem;
  padding: 3rem;
}

.qr-content {
  flex: 3;
}

.qr-content h2 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.qr-content > p {
  color: var(--text-muted);
  margin-bottom: 2rem;
}

.qr-steps {
  display: flex;
  gap: 1.5rem;
}

.qr-step {
  flex: 1;
}

.qr-step h4 {
  margin: 1rem 0 0.5rem;
  color: var(--text-main);
  font-family: var(--font-body);
}

.qr-step p {
  font-size: 0.9rem;
  color: var(--text-muted);
}

.qr-visual {
  flex: 2;
  min-height: 250px;
}

.qr-mockup {
  position: relative;
  padding: 2rem;
  background: rgba(255,255,255,0.02);
  border: 1px solid rgba(212,175,55,0.3);
  border-radius: 12px;
}

.scan-line {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--gold-primary);
  box-shadow: 0 0 10px var(--gold-primary);
  animation: scan 2s linear infinite;
}

@keyframes scan {
  0% { top: 10%; opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { top: 90%; opacity: 0; }
}

/* Video Section */
.video-section {
  text-align: center;
}

.video-header h2 {
  font-size: 2rem;
  margin-bottom: 1.5rem;
}

.video-wrapper {
  padding: 0.5rem;
  overflow: hidden;
  max-width: 900px;
  margin: 0 auto;
}

.promo-video {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 8px;
  filter: grayscale(80%) sepia(20%) hue-rotate(10deg);
  transition: filter 0.5s ease;
}

.promo-video:hover {
  filter: grayscale(40%) sepia(10%);
}

/* Features Section */
.grid-features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
}

.grid-feature-card {
  padding: 2rem 1.5rem;
  text-align: left;
}

.grid-feature-card .feature-icon {
  color: var(--gold-primary);
  margin-bottom: 1rem;
}

.grid-feature-card h3 {
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
}

.grid-feature-card p {
  color: var(--text-muted);
  font-size: 0.9rem;
  line-height: 1.5;
}

/* Responsive design adjustments */
@media (max-width: 900px) {
  .alt-row, .alt-row.reverse {
    flex-direction: column;
    text-align: center;
    gap: 1.5rem;
  }
  
  .qr-section {
    flex-direction: column;
    text-align: center;
    padding: 2rem;
  }

  .qr-steps {
    flex-direction: column;
  }
  
  .qr-step {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}

```

### `src\pages\Home.jsx`
```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Search, Link as LinkIcon, QrCode, Smartphone, CheckCircle, Lock, Database, Clock } from 'lucide-react';
import './Home.css';

function Home() {
  return (
    <div className="home-container animate-fade-in">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>PureMark – Trust the Authentic</h1>
          <p className="subtitle">Blockchain-powered luxury handbag authentication</p>
          <div className="hero-actions">
            <Link to="/login" className="btn btn-primary">Get Started</Link>
            <Link to="/login" className="btn btn-outline">Sign Up</Link>
          </div>
        </div>
      </section>

      {/* Alternating Image + Description Sections */}
      <section className="alternating-sections">
        {/* Section 1 */}
        <div className="alt-row">
          <div className="alt-image glass-panel flex-center">
            <Smartphone size={80} className="gold-icon" />
            <div className="floating-badge"><CheckCircle size={20} /> Verified</div>
          </div>
          <div className="alt-text">
            <h2>Authenticity Verification</h2>
            <p>Instantly confirm the legitimacy of your luxury handbag with a simple tap. Our NFC-enabled digital twins are cryptographically secured on the blockchain, ensuring your investment is 100% genuine and protected against fraud.</p>
          </div>
        </div>

        {/* Section 2 */}
        <div className="alt-row reverse">
          <div className="alt-image glass-panel flex-center">
            <Search size={80} className="gold-icon" />
            <div className="floating-badge"><LinkIcon size={20} /> Provenance</div>
          </div>
          <div className="alt-text">
            <h2>Supply Chain Transparency</h2>
            <p>Trace the entire lifecycle of your asset. From artisan craftsmanship and ethical sourcing of materials to distribution and retail, every step is immutably recorded. Total transparency, woven into the fabric of luxury.</p>
          </div>
        </div>

        {/* Section 3 */}
        <div className="alt-row">
          <div className="alt-image glass-panel flex-center">
            <Lock size={80} className="gold-icon" />
            <div className="floating-badge"><ShieldCheck size={20} /> Secure</div>
          </div>
          <div className="alt-text">
            <h2>Anti-Counterfeit Protection</h2>
            <p>Counterfeiters cannot replicate a cryptographic signature. Our multi-layered security protocol binds the physical item to its digital certificate, rendering forgery mathematically impossible and securing the secondary market.</p>
          </div>
        </div>
      </section>

      {/* QR Code Feature Section */}
      <section className="qr-section glass-panel">
        <div className="qr-content">
          <h2>Seamless Verification via QR & NFC</h2>
          <p>Verifying authenticity has never been easier. No specialized hardware required.</p>
          <div className="qr-steps">
            <div className="qr-step">
              <Smartphone className="gold-icon" size={32} />
              <h4>1. Scan</h4>
              <p>Tap your smartphone to the hidden NFC chip or scan the unique QR code.</p>
            </div>
            <div className="qr-step">
              <Database className="gold-icon" size={32} />
              <h4>2. Query</h4>
              <p>The app instantly queries the decentralized blockchain network.</p>
            </div>
            <div className="qr-step">
              <CheckCircle className="gold-icon" size={32} />
              <h4>3. Confirm</h4>
              <p>View the verifiable digital certificate and ownership history.</p>
            </div>
          </div>
        </div>
        <div className="qr-visual flex-center">
          <div className="qr-mockup">
            <QrCode size={120} className="gold-icon" />
            <div className="scan-line"></div>
          </div>
        </div>
      </section>

      {/* Looping Video Section */}
      <section className="video-section">
        <div className="video-header">
          <h2>Experience the Future of Authentication</h2>
        </div>
        <div className="video-wrapper glass-panel">
          <video autoPlay loop muted playsInline className="promo-video">
            {/* Using a placeholder video URL. In production, this would be the actual product video. */}
            <source src="https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </section>

      {/* Features Section */}
      <section className="grid-features-section">
        <div className="grid-features">
          <div className="grid-feature-card glass-panel">
            <Database className="feature-icon" size={32} />
            <h3>Immutable Records</h3>
            <p>Data stored on the blockchain cannot be altered or deleted.</p>
          </div>
          <div className="grid-feature-card glass-panel">
            <Clock className="feature-icon" size={32} />
            <h3>Real-time Verification</h3>
            <p>Instant cryptographic proof of authenticity anywhere, anytime.</p>
          </div>
          <div className="grid-feature-card glass-panel">
            <Search className="feature-icon" size={32} />
            <h3>Supply Chain Transparency</h3>
            <p>Auditable trail from raw materials to the final consumer.</p>
          </div>
          <div className="grid-feature-card glass-panel">
            <ShieldCheck className="feature-icon" size={32} />
            <h3>Luxury Authentication</h3>
            <p>The ultimate standard for high-end fashion and accessories.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;

```

### `src\pages\HowItWorks.css`
```css
.how-wrapper {
  padding-top: 2rem;
  padding-bottom: 4rem;
  max-width: 1200px;
  margin: 0 auto;
}

.how-header {
  text-align: center;
  margin-bottom: 4rem;
}

.how-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.how-header p {
  color: var(--text-muted);
  font-size: 1.1rem;
  max-width: 600px;
  margin: 0 auto;
}

/* Steps Layout */
.steps-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 4rem;
}

.step-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 3rem 2rem;
  position: relative;
  min-height: 320px;
}

.step-number {
  position: absolute;
  top: -15px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 40px;
  background: var(--bg-dark);
  border: 2px solid var(--gold-primary);
  color: var(--gold-primary);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 1.2rem;
  box-shadow: 0 0 15px rgba(212, 175, 55, 0.3);
  z-index: 2;
}

.step-icon-wrapper {
  margin-top: 1rem;
  margin-bottom: 1.5rem;
  width: 80px;
  height: 80px;
  background: rgba(212, 175, 55, 0.05);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: transform 0.3s ease, background 0.3s ease;
}

.step-card:hover .step-icon-wrapper {
  transform: scale(1.1);
  background: rgba(212, 175, 55, 0.15);
}

.step-icon {
  color: var(--gold-primary);
}

.step-card h3 {
  font-size: 1.2rem;
  margin-bottom: 1rem;
  color: var(--text-main);
}

.step-card p {
  color: var(--text-muted);
  font-size: 0.9rem;
  line-height: 1.6;
}

.step-arrow {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}

.ecosystem-note {
  text-align: center;
  max-width: 800px;
  margin: 0 auto;
  padding: 2.5rem;
  background: linear-gradient(135deg, rgba(20,20,20,0.8), rgba(0,0,0,0.9));
  border-color: rgba(212, 175, 55, 0.2);
}

.ecosystem-note h3 {
  color: var(--gold-primary);
  margin-bottom: 1rem;
}

.ecosystem-note p {
  color: var(--text-muted);
  font-size: 1.05rem;
  line-height: 1.6;
}

/* Animations */
@keyframes slideUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-up {
  opacity: 0;
  animation: slideUp 0.6s ease forwards;
}

/* Responsive */
@media (max-width: 1024px) {
  .steps-container {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .step-card {
    flex: 0 0 calc(50% - 2rem);
    min-height: auto;
  }
  
  .step-arrow {
    display: none; /* Hide arrows on smaller screens */
  }
}

@media (max-width: 768px) {
  .step-card {
    flex: 0 0 100%;
  }
}

```

### `src\pages\HowItWorks.jsx`
```jsx
import React from 'react';
import { Factory, Database, Truck, Smartphone, ArrowRight } from 'lucide-react';
import './HowItWorks.css';

function HowItWorks() {
  const steps = [
    {
      id: 1,
      title: 'Manufacturing',
      icon: <Factory size={40} className="step-icon" />,
      description: 'Luxury brands embed a secure, tamper-proof NFC chip into the physical product during the artisanal creation process.'
    },
    {
      id: 2,
      title: 'Blockchain Registration',
      icon: <Database size={40} className="step-icon" />,
      description: 'A digital twin of the product is minted on the blockchain, generating an immutable cryptographic signature tied to the NFC chip.'
    },
    {
      id: 3,
      title: 'Supply Chain Tracking',
      icon: <Truck size={40} className="step-icon" />,
      description: 'As the product moves globally from distributors to retail boutiques, every scan updates its verifiable location history on the decentralized ledger.'
    },
    {
      id: 4,
      title: 'Customer Verification',
      icon: <Smartphone size={40} className="step-icon" />,
      description: 'Upon purchase, the consumer simply taps the product with their smartphone to instantly verify authenticity and claim digital ownership.'
    }
  ];

  return (
    <div className="how-wrapper animate-fade-in">
      <div className="how-header">
        <h1>How PureMark Works</h1>
        <p>Bridging the gap between physical artisanship and digital provenance in four seamless steps.</p>
      </div>

      <div className="steps-container">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div 
              className="step-card glass-panel animate-slide-up" 
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              <div className="step-number">{step.id}</div>
              <div className="step-icon-wrapper">
                {step.icon}
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
            
            {/* Arrow connecting steps (hidden on mobile, visible on desktop) */}
            {index < steps.length - 1 && (
              <div className="step-arrow animate-fade-in" style={{ animationDelay: `${(index * 0.2) + 0.1}s` }}>
                <ArrowRight size={32} color="var(--gold-primary)" opacity={0.5} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="ecosystem-note glass-panel animate-slide-up" style={{ animationDelay: '0.8s' }}>
        <h3>A Trustless Ecosystem</h3>
        <p>
          By removing the need for a centralized authority, PureMark mathematically eliminates counterfeiting. 
          The blockchain guarantees that once a record is created, it can never be altered, forged, or destroyed.
        </p>
      </div>
    </div>
  );
}

export default HowItWorks;

```

### `src\pages\Login.jsx`
```jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const success = await login(email, password);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Invalid email or password.');
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className="auth-card glass-panel">
        <div className="auth-header">
          <h2>Welcome Back</h2>
          <p>Sign in to access your digital vault.</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="Enter your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="Enter your password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>
          
          <button type="submit" className="btn btn-primary w-100 mt-4">
            Sign In
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account? <Link to="/signup" className="toggle-link">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;

```

### `src\pages\Profile.css`
```css
/* ── Profile Page ─────────────────────────────────────────────── */
.profile-wrapper {
  padding: 2rem 1.5rem 5rem;
  max-width: 1000px;
  margin: 0 auto;
}

.profile-page-header {
  text-align: center;
  margin-bottom: 2.5rem;
}
.profile-page-header h1 { font-size: 2.4rem; margin-bottom: 0.4rem; }
.profile-page-header p  { color: var(--text-muted); }

/* ── Two-column grid ── */
.profile-grid {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 1.5rem;
  align-items: start;
}

/* ── Sidebar card ── */
.profile-sidebar-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2.5rem 1.5rem;
  text-align: center;
}

.avatar-ring {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  border: 2px solid var(--gold-primary);
  background: rgba(212, 175, 55, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.2rem;
  box-shadow: 0 0 24px rgba(212, 175, 55, 0.2);
  transition: box-shadow 0.3s;
}
.avatar-ring:hover { box-shadow: 0 0 36px rgba(212, 175, 55, 0.35); }

.sidebar-name {
  font-size: 1.3rem;
  margin-bottom: 0.6rem;
  word-break: break-word;
}

.role-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  background: rgba(212, 175, 55, 0.12);
  color: var(--gold-primary);
  border: 1px solid rgba(212, 175, 55, 0.3);
  border-radius: 20px;
  padding: 0.3rem 0.9rem;
  font-size: 0.82rem;
  font-weight: 500;
}

.last-updated {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--text-muted);
  font-size: 0.78rem;
  margin-top: 0.8rem;
}

/* ── Main panel ── */
.profile-main {
  padding: 2.5rem;
}

.profile-main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.8rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.profile-main-header h2 { margin: 0; font-size: 1.4rem; }

/* ── Cancel button (header) ── */
.cancel-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.88rem;
  transition: color 0.2s;
}
.cancel-btn:hover:not(:disabled) { color: #f87171; }
.cancel-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* ── Feedback messages ── */
.feedback-box {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.85rem 1.1rem;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 500;
  margin-bottom: 1.5rem;
}
.feedback-box.success {
  background: rgba(74, 222, 128, 0.1);
  color: #4ade80;
  border: 1px solid rgba(74, 222, 128, 0.25);
}
.feedback-box.error {
  background: rgba(248, 113, 113, 0.1);
  color: #f87171;
  border: 1px solid rgba(248, 113, 113, 0.25);
}

/* ── Fieldsets ── */
.profile-fieldset {
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 12px;
  padding: 1.6rem 1.5rem 1.2rem;
  margin-bottom: 1.5rem;
}
.profile-fieldset legend {
  padding: 0 0.5rem;
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.security-fieldset { border-color: rgba(212, 175, 55, 0.15); }
.security-fieldset legend { color: var(--gold-primary); }

.fieldset-hint {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-bottom: 1.2rem;
}

/* ── Form rows ── */
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.2rem;
}
.form-group { display: flex; flex-direction: column; gap: 0.5rem; }
.form-label {
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

/* Editable inputs get gold border on focus */
.form-input.editable:focus {
  border-color: var(--gold-primary);
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.12);
}

/* Read-only inputs look like plain text */
.form-input:disabled {
  background: transparent;
  border-color: rgba(255,255,255,0.06);
  color: var(--text-main);
  opacity: 1;
  cursor: default;
}

/* Input error state */
.form-input.input-error {
  border-color: #f87171 !important;
}
.field-error {
  font-size: 0.78rem;
  color: #f87171;
  margin-top: 0.25rem;
}

/* ── Password input wrapper ── */
.pwd-group { position: relative; }
.pwd-input-wrap { position: relative; }
.pwd-input-wrap .form-input { padding-right: 2.8rem; }
.pwd-toggle {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  transition: color 0.2s;
}
.pwd-toggle:hover { color: var(--gold-primary); }

/* ── Strength bar ── */
.strength-bar {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
}
.strength-segment {
  flex: 1;
  height: 4px;
  border-radius: 4px;
  transition: background 0.35s;
}
.strength-label {
  font-size: 0.72rem;
  font-weight: 600;
  margin-left: 6px;
  min-width: 40px;
  transition: color 0.35s;
}

/* ── Form actions ── */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255,255,255,0.06);
}

/* ── Shared utils ── */
.w-100  { width: 100%; }
.mt-4   { margin-top: 1.5rem; }
.flex-center-gap { display: flex; align-items: center; gap: 0.4rem; }

.spinner {
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Responsive ── */
@media (max-width: 768px) {
  .profile-grid { grid-template-columns: 1fr; }
  .profile-main { padding: 1.8rem 1.2rem; }
  .form-row { grid-template-columns: 1fr; }
  .form-actions { flex-direction: column-reverse; }
  .form-actions .btn { width: 100%; justify-content: center; }
}

```

### `src\pages\Profile.jsx`
```jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import {
  User, Mail, Shield, Lock, Save, Edit3, X,
  Loader, CheckCircle, AlertCircle, Eye, EyeOff, Clock
} from 'lucide-react';
import './Profile.css';

/* ── Password-strength helper ──────────────────────────────────── */
function getStrength(pwd) {
  if (!pwd) return null;
  if (pwd.length < 6) return { label: 'Weak', level: 1, color: '#f87171' };
  if (pwd.length < 10 || !/[A-Z]/.test(pwd) || !/\d/.test(pwd))
    return { label: 'Fair', level: 2, color: '#facc15' };
  return { label: 'Strong', level: 3, color: '#4ade80' };
}

function Profile() {
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg]     = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Initialise form from auth context
  useEffect(() => {
    if (user) {
      setFormData(prev => ({ ...prev, name: user.name || '', email: user.email || '' }));
    }
  }, [user]);

  const strength = getStrength(formData.newPassword);

  const handleChange = e =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const startEdit = () => {
    setIsEditing(true);
    setSuccessMsg('');
    setErrorMsg('');
    setFormData(prev => ({ ...prev, newPassword: '', confirmPassword: '' }));
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setErrorMsg('');
    setFormData(prev => ({
      ...prev,
      name: user?.name || '',
      email: user?.email || '',
      newPassword: '',
      confirmPassword: ''
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Frontend validation (same as before)
    if (!formData.name || !formData.email) {
      setErrorMsg('Name and Email cannot be empty.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setErrorMsg('Invalid email format.');
      return;
    }
    if ((formData.newPassword || formData.confirmPassword) && formData.newPassword !== formData.confirmPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }
    if (formData.newPassword && formData.newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim()
      };
      if (formData.newPassword) payload.password = formData.newPassword;

      const { user: updatedUser, message } = await userService.updateProfile(payload);

      // Update auth context and local storage
      if (updateUser) updateUser(updatedUser);

      setSuccessMsg(message || 'Profile updated successfully!');
      setLastUpdated(new Date());
      setIsEditing(false);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile. Please try again.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-wrapper animate-fade-in">
      <div className="profile-page-header">
        <h1>Account Profile</h1>
        <p>Manage your digital identity and security settings.</p>
      </div>

      <div className="profile-grid">

        {/* ── Sidebar ── */}
        <aside className="profile-sidebar-card glass-panel animate-slide-up">
          <div className="avatar-ring">
            <User size={52} className="gold-icon" />
          </div>
          <h3 className="sidebar-name">{formData.name || 'Guest User'}</h3>
          <span className="role-pill"><Shield size={13} /> {user?.role || 'Customer'}</span>

          {lastUpdated && (
            <p className="last-updated">
              <Clock size={13} />
              Updated {lastUpdated.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          )}

          {!isEditing && (
            <button type="button" className="btn btn-outline w-100 mt-4 flex-center-gap" onClick={startEdit}>
              <Edit3 size={16} /> Edit Profile
            </button>
          )}
        </aside>

        {/* ── Main Content ── */}
        <div className="profile-main glass-panel animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="profile-main-header">
            <h2>{isEditing ? 'Edit Profile Details' : 'Personal Information'}</h2>
            {isEditing && (
              <button className="cancel-btn" onClick={cancelEdit} disabled={loading}>
                <X size={18} /> Cancel
              </button>
            )}
          </div>

          {/* Feedback Messages */}
          {successMsg && (
            <div className="feedback-box success animate-fade-in">
              <CheckCircle size={18} /> {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="feedback-box error animate-fade-in">
              <AlertCircle size={18} /> {errorMsg}
            </div>
          )}

          <form onSubmit={handleSave} noValidate>

            {/* ── Personal Info ── */}
            <fieldset className="profile-fieldset">
              <legend>Personal Details</legend>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label"><User size={13} /> Full Name</label>
                  <input
                    type="text"
                    name="name"
                    className={`form-input ${isEditing ? 'editable' : ''}`}
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditing || loading}
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label"><Mail size={13} /> Email Address</label>
                  <input
                    type="email"
                    name="email"
                    className={`form-input ${isEditing ? 'editable' : ''}`}
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing || loading}
                    placeholder="your@email.com"
                    autoComplete="email"
                  />
                </div>
              </div>
            </fieldset>

            {/* ── Password Section (edit mode only) ── */}
            {isEditing && (
              <fieldset className="profile-fieldset security-fieldset animate-slide-up">
                <legend><Lock size={14} className="gold-icon" /> Security &amp; Password</legend>
                <p className="fieldset-hint">Leave blank to keep your current password.</p>

                <div className="form-row">
                  <div className="form-group pwd-group">
                    <label className="form-label">New Password</label>
                    <div className="pwd-input-wrap">
                      <input
                        type={showNewPwd ? 'text' : 'password'}
                        name="newPassword"
                        className="form-input editable"
                        value={formData.newPassword}
                        onChange={handleChange}
                        placeholder="Min. 6 characters"
                        disabled={loading}
                        autoComplete="new-password"
                      />
                      <button type="button" className="pwd-toggle" onClick={() => setShowNewPwd(v => !v)} tabIndex={-1}>
                        {showNewPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {/* Strength indicator */}
                    {formData.newPassword && strength && (
                      <div className="strength-bar">
                        {[1, 2, 3].map(i => (
                          <span key={i} className="strength-segment"
                            style={{ background: i <= strength.level ? strength.color : 'rgba(255,255,255,0.1)' }} />
                        ))}
                        <span className="strength-label" style={{ color: strength.color }}>{strength.label}</span>
                      </div>
                    )}
                  </div>

                  <div className="form-group pwd-group">
                    <label className="form-label">Confirm New Password</label>
                    <div className="pwd-input-wrap">
                      <input
                        type={showConfirmPwd ? 'text' : 'password'}
                        name="confirmPassword"
                        className={`form-input editable ${formData.confirmPassword && formData.confirmPassword !== formData.newPassword ? 'input-error' : ''}`}
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Must match new password"
                        disabled={loading}
                        autoComplete="new-password"
                      />
                      <button type="button" className="pwd-toggle" onClick={() => setShowConfirmPwd(v => !v)} tabIndex={-1}>
                        {showConfirmPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {formData.confirmPassword && formData.confirmPassword !== formData.newPassword && (
                      <p className="field-error">Passwords do not match</p>
                    )}
                  </div>
                </div>
              </fieldset>
            )}

            {/* ── Actions ── */}
            {isEditing && (
              <div className="form-actions">
                <button type="button" className="btn btn-outline flex-center-gap" onClick={cancelEdit} disabled={loading}>
                  <X size={16} /> Cancel
                </button>
                <button type="submit" className="btn btn-primary flex-center-gap" disabled={loading}>
                  {loading
                    ? <><Loader size={16} className="spinner" /> Saving...</>
                    : <><Save size={16} /> Save Changes</>}
                </button>
              </div>
            )}
          </form>
        </div>

      </div>
    </div>
  );
}

export default Profile;

```

### `src\pages\Signup.jsx`
```jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Customer'
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { signup } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Form Validation
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const success = await signup(formData);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Failed to create account. Email may already be in use.');
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className="auth-card glass-panel">
        <div className="auth-header">
          <h2>Create Account</h2>
          <p>Join the new standard of luxury ownership.</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input 
              type="text" 
              className="form-input" 
              name="name"
              placeholder="Enter your full name" 
              value={formData.name}
              onChange={handleChange}
              required 
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-input" 
              name="email"
              placeholder="Enter your email" 
              value={formData.email}
              onChange={handleChange}
              required 
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Role</label>
            <select 
              className="form-input" 
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="Customer">Customer</option>
              <option value="Retailer">Retailer</option>
              <option value="Manufacturer">Manufacturer</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-input" 
              name="password"
              placeholder="Create a password" 
              value={formData.password}
              onChange={handleChange}
              required 
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input 
              type="password" 
              className="form-input" 
              name="confirmPassword"
              placeholder="Confirm your password" 
              value={formData.confirmPassword}
              onChange={handleChange}
              required 
            />
          </div>
          
          <button type="submit" className="btn btn-primary w-100 mt-4">
            Sign Up
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login" className="toggle-link">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;

```

### `src\pages\TrackProduct.css`
```css
.track-wrapper {
  padding-top: 2rem;
  padding-bottom: 4rem;
  max-width: 1000px;
  margin: 0 auto;
}

.track-header {
  text-align: center;
  margin-bottom: 3rem;
}

.track-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.track-search-section {
  padding: 2rem;
  margin-bottom: 3rem;
}

.search-input-wrapper {
  display: flex;
  position: relative;
  gap: 1rem;
}

.search-icon {
  position: absolute;
  left: 1.2rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.search-input {
  flex: 1;
  padding-left: 3.5rem;
  font-size: 1.1rem;
}

.track-btn {
  padding: 0 2rem;
  min-width: 120px;
}

.search-history {
  margin-top: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.search-history > span {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.history-tags {
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
}

.history-tag {
  background: rgba(212, 175, 55, 0.1);
  border: 1px solid rgba(212, 175, 55, 0.3);
  color: var(--gold-primary);
  padding: 0.4rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-family: monospace;
  cursor: pointer;
  transition: all 0.3s ease;
}

.history-tag:hover {
  background: var(--gold-primary);
  color: #000;
}

/* KPIs */
.tracking-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.kpi-card {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1.5rem;
}

.kpi-icon-wrapper {
  width: 50px;
  height: 50px;
  background: rgba(212, 175, 55, 0.1);
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.kpi-details {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.kpi-label {
  color: var(--text-muted);
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.kpi-value {
  font-size: 1.1rem;
  font-weight: 500;
  color: var(--text-main);
}

.success-text {
  color: #4ade80;
}

.font-mono {
  font-family: monospace;
  color: var(--gold-light);
}

/* Timeline Updates */
.tracking-updates {
  padding: 2rem;
}

.updates-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--glass-border);
}

.updates-header h3 {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin: 0;
}

.product-id-badge {
  background: rgba(255, 255, 255, 0.05);
  padding: 0.4rem 1rem;
  border-radius: 6px;
  font-family: monospace;
  color: var(--text-muted);
}

.updates-list {
  display: flex;
  flex-direction: column;
}

.update-item {
  display: flex;
  gap: 1.5rem;
  min-height: 80px;
}

.update-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 24px;
}

.update-line {
  flex: 1;
  width: 2px;
  background: rgba(255, 255, 255, 0.1);
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
}

.pulse-dot {
  width: 16px;
  height: 16px;
  background: var(--gold-primary);
  border-radius: 50%;
  box-shadow: 0 0 0 0 rgba(212, 175, 55, 0.7);
  animation: pulseGold 2s infinite;
  margin-top: 4px;
}

@keyframes pulseGold {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(212, 175, 55, 0.7); }
  70% { transform: scale(1); box-shadow: 0 0 0 10px rgba(212, 175, 55, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(212, 175, 55, 0); }
}

.update-content {
  flex: 1;
  padding-bottom: 2rem;
}

.update-item:last-child .update-content {
  padding-bottom: 0;
}

.update-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.update-time {
  font-weight: 500;
  color: var(--text-main);
}

.update-location {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--text-muted);
  font-size: 0.9rem;
}

.update-event {
  color: var(--text-muted);
  margin: 0;
}

/* Loading */
.tracking-loading {
  padding: 4rem 0;
}

.spinner {
  animation: spin 2s linear infinite;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-up {
  opacity: 0;
  animation: slideUp 0.6s ease forwards;
}

/* Responsive */
@media (max-width: 768px) {
  .search-input-wrapper {
    flex-direction: column;
  }
  
  .update-meta {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .update-location {
    justify-content: flex-start;
  }
}

```

### `src\pages\TrackProduct.jsx`
```jsx
import React, { useState } from 'react';
import { Search, MapPin, User, Activity, Package, ArrowRight, CheckCircle, Navigation } from 'lucide-react';
import './TrackProduct.css';

function TrackProduct() {
  const [productId, setProductId] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [trackedData, setTrackedData] = useState(null);

  const historyItems = ['PRD-8X9B-2023', 'PRD-3K7M-2023', 'AUTH123'];

  const handleTrack = (e, idToTrack = productId) => {
    if (e) e.preventDefault();
    if (!idToTrack) return;

    setProductId(idToTrack);
    setIsTracking(true);
    setTrackedData(null);

    // Simulate API fetch delay
    setTimeout(() => {
      setIsTracking(false);
      // Mock tracking data
      setTrackedData({
        id: idToTrack.toUpperCase(),
        owner: '0xAb3...9C1',
        lastLocation: 'Aura Paris Boutique, New York',
        status: 'In Transit to Buyer',
        updates: [
          { time: 'Today, 09:30 AM', location: 'New York Logistics Center', event: 'Out for delivery to final owner.', completed: true },
          { time: 'Yesterday, 14:15 PM', location: 'Aura Paris Boutique, New York', event: 'Purchased and transferred to local courier.', completed: true },
          { time: 'Oct 18, 2023', location: 'JFK Airport Customs', event: 'Cleared international customs.', completed: true },
          { time: 'Oct 16, 2023', location: 'Paris Roissy Hub', event: 'Departed manufacturing facility.', completed: true }
        ]
      });
    }, 1500);
  };

  return (
    <div className="track-wrapper animate-fade-in">
      <div className="track-header">
        <h1>Track Product</h1>
        <p>Monitor real-time location and ownership transfer status.</p>
      </div>

      <div className="track-search-section glass-panel">
        <form onSubmit={handleTrack} className="track-form">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={20} />
            <input 
              type="text" 
              className="form-input search-input" 
              placeholder="Enter Product ID (e.g. PRD-8X9B-2023)"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            />
            <button type="submit" className="btn btn-primary track-btn">
              Track
            </button>
          </div>
        </form>

        <div className="search-history">
          <span>Recent:</span>
          <div className="history-tags">
            {historyItems.map((item, idx) => (
              <button 
                key={idx} 
                className="history-tag"
                onClick={() => handleTrack(null, item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isTracking && (
        <div className="tracking-loading text-center animate-fade-in">
          <Navigation className="spinner gold-icon mb-3" size={40} style={{ margin: '0 auto 1rem' }} />
          <h3>Locating Asset...</h3>
          <p className="text-muted">Querying decentralized logistics network.</p>
        </div>
      )}

      {trackedData && !isTracking && (
        <div className="tracking-dashboard animate-slide-up">
          {/* Top KPI Cards */}
          <div className="tracking-kpis">
            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper">
                <User size={24} className="gold-icon" />
              </div>
              <div className="kpi-details">
                <span className="kpi-label">Current Owner</span>
                <span className="kpi-value font-mono">{trackedData.owner}</span>
              </div>
            </div>
            
            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper">
                <MapPin size={24} className="gold-icon" />
              </div>
              <div className="kpi-details">
                <span className="kpi-label">Last Location</span>
                <span className="kpi-value">{trackedData.lastLocation}</span>
              </div>
            </div>
            
            <div className="kpi-card glass-panel">
              <div className="kpi-icon-wrapper">
                <Activity size={24} className="gold-icon" />
              </div>
              <div className="kpi-details">
                <span className="kpi-label">Status</span>
                <span className="kpi-value success-text">{trackedData.status}</span>
              </div>
            </div>
          </div>

          {/* Timeline Updates */}
          <div className="tracking-updates glass-panel">
            <div className="updates-header">
              <h3><Package size={20} className="gold-icon" /> Live Tracking Timeline</h3>
              <span className="product-id-badge">{trackedData.id}</span>
            </div>

            <div className="updates-list">
              {trackedData.updates.map((update, index) => (
                <div className="update-item" key={index}>
                  <div className="update-indicator">
                    {index === 0 ? (
                      <div className="pulse-dot"></div>
                    ) : (
                      <CheckCircle size={20} className="gold-icon" />
                    )}
                    {index !== trackedData.updates.length - 1 && <div className="update-line"></div>}
                  </div>
                  
                  <div className="update-content">
                    <div className="update-meta">
                      <span className="update-time">{update.time}</span>
                      <span className="update-location"><MapPin size={14} /> {update.location}</span>
                    </div>
                    <p className="update-event">{update.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TrackProduct;

```

### `src\pages\Transparency.css`
```css
.transparency-wrapper {
  padding-top: 2rem;
  padding-bottom: 4rem;
  max-width: 1000px;
  margin: 0 auto;
}

.back-nav {
  margin-bottom: 2rem;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--gold-primary);
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
}

.back-link:hover {
  color: var(--gold-light);
  text-decoration: underline;
}

.transparency-header {
  text-align: center;
  margin-bottom: 3rem;
}

.transparency-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.transparency-header p {
  color: var(--text-muted);
}

/* Product Info Card */
.product-info-card {
  margin-bottom: 3rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-label {
  color: var(--text-muted);
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 0.5rem;
}

.info-value {
  color: var(--text-main);
  font-size: 1.1rem;
  font-weight: 500;
}

.gold-text {
  color: var(--gold-primary);
}

.font-mono {
  font-family: monospace;
  color: var(--gold-light);
  letter-spacing: 1px;
}

/* Horizontal Timeline */
.timeline-container {
  padding: 3rem;
  overflow-x: auto;
}

.timeline-container h2 {
  font-size: 1.8rem;
  margin-bottom: 2.5rem;
  text-align: center;
  border-bottom: 1px solid var(--glass-border);
  padding-bottom: 1rem;
}

.timeline {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  min-width: 800px; /* Ensure horizontal scroll on small screens */
  padding-top: 2rem;
}

.timeline-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  flex: 1;
  text-align: center;
}

.timeline-marker {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  width: 100%;
  position: relative;
  z-index: 2;
}

.marker-icon {
  width: 50px;
  height: 50px;
  background: var(--bg-dark);
  border: 2px solid var(--gold-primary);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: var(--gold-primary);
  box-shadow: 0 0 15px rgba(212, 175, 55, 0.2);
  transition: transform 0.3s ease;
  position: relative;
  z-index: 3;
}

.timeline-item:hover .marker-icon {
  transform: scale(1.1);
  box-shadow: 0 0 20px rgba(212, 175, 55, 0.4);
}

.timeline-line {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 2px;
  background: rgba(212, 175, 55, 0.3);
  z-index: 1;
}

.timeline-content {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  padding: 1.5rem;
  margin-top: 2rem;
  transition: transform 0.3s ease, border-color 0.3s ease;
  width: 90%;
}

.timeline-item:hover .timeline-content {
  transform: translateY(-5px);
  border-color: rgba(212, 175, 55, 0.3);
}

.timeline-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 0.8rem;
  gap: 0.5rem;
}

.timeline-header h3 {
  font-size: 1.2rem;
  margin: 0;
  color: var(--gold-light);
}

.timeline-date {
  font-size: 0.85rem;
  color: var(--text-muted);
  background: rgba(255, 255, 255, 0.05);
  padding: 0.3rem 0.6rem;
  border-radius: 4px;
}

.timeline-event {
  color: var(--text-main);
  margin-bottom: 0.8rem;
  line-height: 1.5;
}

.timeline-location, .timeline-hash {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-bottom: 0.3rem;
}

.timeline-location strong, .timeline-hash strong {
  color: var(--text-main);
}

/* Animations */
@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-up {
  opacity: 0;
  animation: slideUp 0.6s ease forwards;
}

/* Responsive */
@media (max-width: 768px) {
  .timeline-header {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .timeline-item {
    gap: 1rem;
  }
  
  .marker-icon {
    width: 40px;
    height: 40px;
  }
  
  .timeline-container {
    padding: 1.5rem;
  }
}

```

### `src\pages\Transparency.jsx`
```jsx
import React from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import { Package, ShieldCheck, Factory, Truck, Store, UserCheck, ArrowLeft } from 'lucide-react';
import './Transparency.css';

function Transparency() {
  const location = useLocation();
  const { verified, product } = location.state || {};

  // If not accessed via successful verification, redirect back to verify page
  if (!verified) {
    return <Navigate to="/verify" replace />;
  }

  // Mock timeline data
  const timelineEvents = [
    {
      id: 1,
      icon: <Factory size={24} />,
      title: 'Manufacturing',
      event: 'Final assembly and quality control completed. NFC chip embedded.',
      location: 'Florence, Italy',
      date: 'Oct 12, 2023 - 10:45 AM',
      status: 'completed'
    },
    {
      id: 2,
      icon: <ShieldCheck size={24} />,
      title: 'Blockchain Registration',
      event: 'Digital twin minted on Ethereum network. Cryptographic signature generated.',
      location: 'Milan Node Server',
      date: 'Oct 13, 2023 - 09:15 AM',
      status: 'completed',
      hash: '0x8f2a...4e21'
    },
    {
      id: 3,
      icon: <Truck size={24} />,
      title: 'Shipping & Distribution',
      event: 'Transferred to secure logistics partner. In transit to retail hub.',
      location: 'Global Distribution Center, Paris',
      date: 'Oct 15, 2023 - 14:30 PM',
      status: 'completed'
    },
    {
      id: 4,
      icon: <Store size={24} />,
      title: 'Retail Entry',
      event: 'Received and verified at flagship boutique.',
      location: 'Aura Paris Boutique, New York',
      date: 'Oct 18, 2023 - 11:00 AM',
      status: 'completed'
    },
    {
      id: 5,
      icon: <UserCheck size={24} />,
      title: 'Purchase & Ownership',
      event: 'Product purchased. Digital certificate transferred to owner wallet.',
      location: 'New York, USA',
      date: 'Oct 20, 2023 - 16:20 PM',
      status: 'completed'
    }
  ];

  return (
    <div className="transparency-wrapper animate-fade-in">
      <div className="back-nav">
        <Link to="/verify" className="back-link"><ArrowLeft size={16} /> Back to Verification</Link>
      </div>

      <div className="transparency-header">
        <h1>Supply Chain Transparency</h1>
        <p>Immutable lifecycle record of your authentic luxury asset.</p>
      </div>

      {/* Product Details Card */}
      <div className="product-info-card glass-panel animate-slide-up">
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Product Name</span>
            <span className="info-value">{product.model}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Brand</span>
            <span className="info-value gold-text">{product.brand}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Manufacturer</span>
            <span className="info-value">Aura Ateliers</span>
          </div>
          <div className="info-item">
            <span className="info-label">Current Owner</span>
            <span className="info-value">Wallet: 0xAb3...9C1</span>
          </div>
          <div className="info-item">
            <span className="info-label">Product ID</span>
            <span className="info-value font-mono">{product.id}</span>
          </div>
        </div>
      </div>

      {/* Vertical Timeline */}
      <div className="timeline-container glass-panel animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <h2>Provenance Lifecycle</h2>
        <div className="timeline">
          {timelineEvents.map((item, index) => (
            <div className={`timeline-item ${item.status}`} key={item.id}>
              <div className="timeline-marker">
                <div className="marker-icon">{item.icon}</div>
                {index !== timelineEvents.length - 1 && <div className="timeline-line"></div>}
              </div>
              
              <div className="timeline-content">
                <div className="timeline-header">
                  <h3>{item.title}</h3>
                  <span className="timeline-date">{item.date}</span>
                </div>
                <p className="timeline-event">{item.event}</p>
                <p className="timeline-location"><strong>Location:</strong> {item.location}</p>
                {item.hash && (
                  <p className="timeline-hash">
                    <strong>Tx Hash:</strong> <span className="font-mono">{item.hash}</span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Transparency;

```

### `src\pages\Verification.css`
```css
.verification-wrapper {
  padding-top: 2rem;
  padding-bottom: 4rem;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.verification-header {
  text-align: center;
  margin-bottom: 3rem;
}

.verification-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.verification-header p {
  color: var(--text-muted);
}

.verification-container {
  width: 100%;
  max-width: 600px;
}

/* Common Card Styles */
.verify-card, .loading-card, .result-card {
  padding: 3rem;
  text-align: center;
}

/* QR Scan Option */
.qr-scan-option {
  cursor: pointer;
  padding: 2rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px dashed rgba(212, 175, 55, 0.4);
  transition: all 0.3s ease;
}

.qr-scan-option:hover {
  background: rgba(212, 175, 55, 0.05);
  border-color: var(--gold-primary);
  transform: translateY(-2px);
}

.qr-icon-wrapper {
  width: 80px;
  height: 80px;
  margin: 0 auto 1rem;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(212, 175, 55, 0.1);
  border-radius: 20px;
}

.qr-scan-option h3 {
  margin-bottom: 0.5rem;
}

.qr-scan-option p {
  color: var(--text-muted);
  font-size: 0.9rem;
}

/* Divider */
.divider {
  display: flex;
  align-items: center;
  text-align: center;
  margin: 2rem 0;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid var(--glass-border);
}

.divider span {
  padding: 0 1rem;
  color: var(--text-muted);
  font-size: 0.9rem;
  font-weight: 500;
}

/* Form Input */
.verify-form {
  text-align: left;
}

.input-group {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 1rem;
  color: var(--text-muted);
}

.form-input.with-icon {
  padding-left: 3rem;
}

.mt-4 { margin-top: 1.5rem; }
.mt-3 { margin-top: 1rem; }
.w-100 { width: 100%; }
.flex-center-gap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

/* Loading Card */
.spinner-wrapper {
  margin-bottom: 2rem;
}

.spinner {
  animation: spin 2s linear infinite;
}

@keyframes spin {
  100% { transform: rotate(360deg); }
}

.progress-bar {
  width: 100%;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  margin-top: 2rem;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--gold-primary);
  width: 0%;
  animation: fillProgress 2s ease-in-out forwards;
}

@keyframes fillProgress {
  0% { width: 0%; }
  100% { width: 100%; }
}

/* Result Cards */
.result-icon {
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: center;
}

.success-text {
  color: #4ade80;
  margin-bottom: 0.5rem;
}

.error-text {
  color: #f87171;
  margin-bottom: 0.5rem;
}

.result-desc {
  color: var(--text-muted);
  margin-bottom: 2rem;
}

/* Authentic Details */
.product-details {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  text-align: left;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 0.8rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  color: var(--text-muted);
}

.detail-value {
  color: var(--text-main);
  font-weight: 500;
}

.font-mono {
  font-family: monospace;
  color: var(--gold-light);
  letter-spacing: 1px;
}

/* Fake Alert */
.fake-alert-box {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  text-align: left;
}

.fake-alert-box strong {
  color: #f87171;
  display: block;
  margin-bottom: 0.5rem;
}

.fake-alert-box p {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin: 0;
}

.error-pulse {
  animation: pulseError 2s infinite;
}

@keyframes pulseError {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-up {
  opacity: 0;
  animation: slideUp 0.6s ease forwards;
}

```

### `src\pages\Verification.jsx`
```jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Search, CheckCircle, XCircle, ShieldAlert, Loader, Package } from 'lucide-react';
import { historyService } from '../services/historyService';
import { productService } from '../services/productService';
import './Verification.css';

function Verification() {
  const [productId, setProductId] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState(null); // null, 'authentic', 'fake'

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!productId) return;

    setResult(null);
    setIsVerifying(true);

    const method = productId === 'PRD-8X9B-2023' ? 'QR Scan' : 'Manual Entry';
    const verifyResult = await productService.verifyProduct(productId, method);

    setIsVerifying(false);
    
    if (verifyResult.result === 'Authentic') {
      setResult('authentic');
    } else {
      setResult('fake');
    }

    // Store result in history
    await historyService.addHistoryRecord({
      serial: productId.toUpperCase(),
      method: method,
      result: verifyResult.result
    });
  };

  const handleQRScan = () => {
    setProductId('PRD-8X9B-2023'); // Auto-fill an authentic ID for demo
  };

  const resetVerification = () => {
    setProductId('');
    setResult(null);
  };

  return (
    <div className="verification-wrapper animate-fade-in">
      <div className="verification-header">
        <h1>Product Verification</h1>
        <p>Ensure the authenticity of your luxury asset.</p>
      </div>

      <div className="verification-container">
        {!isVerifying && !result && (
          <div className="verify-card glass-panel animate-slide-up">
            <div className="qr-scan-option" onClick={handleQRScan}>
              <div className="qr-icon-wrapper">
                <QrCode size={48} className="gold-icon" />
              </div>
              <h3>Scan QR Code</h3>
              <p>Tap to simulate scanning a product tag</p>
            </div>

            <div className="divider">
              <span>OR</span>
            </div>

            <form onSubmit={handleVerify} className="verify-form">
              <label className="form-label">Enter Product Serial Number</label>
              <div className="input-group">
                <Search className="input-icon" size={20} />
                <input 
                  type="text" 
                  className="form-input with-icon" 
                  placeholder="e.g. PRD-8X9B-2023" 
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-100 mt-4">
                Verify Now
              </button>
            </form>
          </div>
        )}

        {isVerifying && (
          <div className="loading-card glass-panel animate-fade-in">
            <div className="spinner-wrapper">
              <Loader size={60} className="spinner gold-icon" />
            </div>
            <h2>Querying Blockchain...</h2>
            <p>Validating cryptographic signatures and supply chain history.</p>
            <div className="progress-bar">
              <div className="progress-fill"></div>
            </div>
          </div>
        )}

        {result === 'authentic' && (
          <div className="result-card authentic glass-panel animate-slide-up">
            <div className="result-icon">
              <CheckCircle size={80} color="#4ade80" />
            </div>
            <h2 className="success-text">Authentic Product</h2>
            <p className="result-desc">Cryptographic signature verified successfully on the blockchain.</p>
            
            <div className="product-details">
              <div className="detail-row">
                <span className="detail-label">Product ID:</span>
                <span className="detail-value font-mono">{productId.toUpperCase()}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Brand:</span>
                <span className="detail-value">Aura Paris</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Model:</span>
                <span className="detail-value">Classic Noir Flap</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Manufactured:</span>
                <span className="detail-value">Oct 12, 2023</span>
              </div>
            </div>

            <div className="result-actions">
              <Link 
                to="/transparency" 
                state={{ 
                  verified: true, 
                  product: { id: productId.toUpperCase(), brand: 'Aura Paris', model: 'Classic Noir Flap' } 
                }} 
                className="btn btn-primary w-100 flex-center-gap"
              >
                <Package size={20} /> View Transparency
              </Link>
              <button onClick={resetVerification} className="btn btn-outline w-100 mt-3">
                Verify Another Product
              </button>
            </div>
          </div>
        )}

        {result === 'fake' && (
          <div className="result-card fake glass-panel animate-slide-up">
            <div className="result-icon error-pulse">
              <ShieldAlert size={80} color="#f87171" />
            </div>
            <h2 className="error-text">Verification Failed</h2>
            <p className="result-desc">Warning: This product ID does not exist on the blockchain ledger or the cryptographic signature is invalid.</p>
            
            <div className="fake-alert-box">
              <XCircle size={24} color="#f87171" />
              <div>
                <strong>Counterfeit Detected</strong>
                <p>Further tracking and ownership transfer for this item have been blocked to protect the ecosystem.</p>
              </div>
            </div>

            <div className="result-actions">
              <button onClick={resetVerification} className="btn btn-outline w-100">
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Verification;

```

### `src\services\authService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

export const authService = {
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });
      if (response.data.token) {
        localStorage.setItem('puremark_user', JSON.stringify(response.data.user));
        localStorage.setItem('puremark_token', response.data.token);
        return response.data.user;
      }
      return null;
    } catch (error) {
      console.error("Login error", error.response?.data || error.message);
      return null;
    }
  },

  signup: async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/signup`, userData);
      if (response.data.token) {
        localStorage.setItem('puremark_user', JSON.stringify(response.data.user));
        localStorage.setItem('puremark_token', response.data.token);
        return response.data.user;
      }
      return null;
    } catch (error) {
      console.error("Signup error", error.response?.data || error.message);
      return null;
    }
  },

  logout: () => {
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

```

### `src\services\historyService.js`
```javascript
import axios from 'axios';
import { authService } from './authService';

const API_URL = 'http://localhost:5000/api/history';

const getHeaders = () => {
  const token = authService.getToken();
  return {
    headers: { Authorization: `Bearer ${token}` }
  };
};

export const historyService = {
  getHistory: async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return [];
      
      const response = await axios.get(`${API_URL}/user/${user.id}`, getHeaders());
      // Map MongoDB _id and transform data for UI
      return response.data.map(item => ({
        id: item._id,
        serial: item.productId,
        method: item.method,
        result: item.result,
        date: new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date(item.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
      }));
    } catch (error) {
      console.error("Error fetching history", error);
      return [];
    }
  },
  
  addHistoryRecord: async (record) => {
    try {
      const user = authService.getCurrentUser();
      const payload = {
        userId: user ? user.id : undefined,
        productId: record.serial,
        method: record.method,
        result: record.result
      };
      const response = await axios.post(`${API_URL}/add`, payload, getHeaders());
      return response.data;
    } catch (error) {
      console.error("Error adding history", error);
      return null;
    }
  },

  getStats: async () => {
    try {
      const history = await historyService.getHistory();
      return {
        total: history.length,
        authentic: history.filter(item => item.result === 'Authentic').length,
        fake: history.filter(item => item.result === 'Fake').length
      };
    } catch (error) {
      return { total: 0, authentic: 0, fake: 0 };
    }
  }
};

```

### `src\services\productService.js`
```javascript
import axios from 'axios';
import { authService } from './authService';

const API_URL = 'http://localhost:5000/api/products';

const getHeaders = () => {
  const token = authService.getToken();
  return {
    headers: { Authorization: `Bearer ${token}` }
  };
};

export const productService = {
  verifyProduct: async (productId, method) => {
    try {
      const response = await axios.post(`${API_URL}/verify`, { productId, method }, getHeaders());
      return response.data; // { result: 'Authentic'|'Fake', message, product? }
    } catch (error) {
      console.error("Error verifying product", error);
      return { result: 'Fake', message: 'Verification failed or service unavailable.' };
    }
  },

  trackProduct: async (productId) => {
    try {
      const response = await axios.get(`${API_URL}/track/${productId}`, getHeaders());
      return response.data; // { product, timeline }
    } catch (error) {
      console.error("Error tracking product", error);
      return null;
    }
  }
};

```

### `src\services\userService.js`
```javascript
import axios from 'axios';
import { authService } from './authService';

const API_URL = 'http://localhost:5000/api/users';

const getHeaders = () => ({
  headers: { Authorization: `Bearer ${authService.getToken()}` }
});

export const userService = {
  getProfile: async () => {
    try {
      const response = await axios.get(`${API_URL}/me`, getHeaders());
      return response.data;
    } catch (error) {
      console.error('Error fetching profile', error);
      return null;
    }
  },

  updateProfile: async ({ name, email, password }) => {
    const payload = { name, email };
    if (password) payload.password = password;

    const response = await axios.put(`${API_URL}/update-profile`, payload, getHeaders());
    return response.data; // { message, user }
  }
};

```

### `vite.config.js`
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})

```

