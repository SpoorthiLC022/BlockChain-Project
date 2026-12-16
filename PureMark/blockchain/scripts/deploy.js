import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { ethers } from 'ethers';

const require = createRequire(import.meta.url);
const solc = require('solc');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log('Compiling Smart Contract...');
  
  const contractPath = path.resolve(__dirname, '../contracts/ProductRegistry.sol');
  const source = fs.readFileSync(contractPath, 'utf8');

  const input = {
    language: 'Solidity',
    sources: {
      'ProductRegistry.sol': {
        content: source,
      },
    },
    settings: {
      outputSelection: {
        '*': {
          '*': ['abi', 'evm.bytecode.object'],
        },
      },
    },
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));

  if (output.errors) {
    let hasError = false;
    for (const error of output.errors) {
      console.error(error.formattedMessage);
      if (error.severity === 'error') {
        hasError = true;
      }
    }
    if (hasError) {
      throw new Error('Solidity compilation failed.');
    }
  }

  const contractFile = output.contracts['ProductRegistry.sol'];
  const contractKey = Object.keys(contractFile)[0];
  const compiledContract = contractFile[contractKey];
  
  const abi = compiledContract.abi;
  const bytecode = compiledContract.evm.bytecode.object;

  console.log('Smart Contract compiled successfully!');

  // Define local RPC endpoints and optional L2 network configurations
  const endpoints = [];
  const envRpc = process.env.RPC_URL || process.env.L2_RPC_URL;
  const envKey = process.env.PRIVATE_KEY || process.env.L2_PRIVATE_KEY;

  if (envRpc) {
    console.log(`Custom L2 / Testnet RPC detected: ${envRpc}`);
    endpoints.push(envRpc);
  }

  // Fallback to local RPC endpoints
  endpoints.push('http://127.0.0.1:8545'); // Ganache CLI / Hardhat
  endpoints.push('http://127.0.0.1:7545'); // Ganache GUI

  let provider;
  let signer;
  let endpointUsed = '';

  for (const url of endpoints) {
    try {
      console.log(`Connecting to blockchain node at ${url}...`);
      const tempProvider = new ethers.providers.JsonRpcProvider(url);
      // Verify connection by getting network
      await tempProvider.getNetwork();
      provider = tempProvider;
      endpointUsed = url;
      console.log(`Connected to blockchain at ${url}`);
      break;
    } catch (e) {
      console.log(`Could not connect to ${url}: ${e.message}`);
    }
  }

  if (!provider) {
    throw new Error('Failed to connect to any local or L2 blockchain RPC node. Please make sure Ganache or your testnet endpoint is configured correctly.');
  }

  if (envRpc && envKey) {
    try {
      console.log('Instantiating Layer-2 Wallet signer using private key...');
      signer = new ethers.Wallet(envKey, provider);
    } catch (err) {
      console.error('Failed to initialize L2 signer from PRIVATE_KEY:', err.message);
      throw err;
    }
  } else {
    try {
      signer = provider.getSigner(0);
    } catch (err) {
      console.log('Error getting default signer from provider. Trying alternate signers...', err.message);
      try {
        signer = provider.getSigner();
      } catch (e) {
        throw new Error('Failed to get signer from blockchain provider. Make sure your local node has unlocked accounts.');
      }
    }
  }

  const address = await signer.getAddress();
  console.log(`Deploying contract using account: ${address}`);

  console.log('Deploying ProductRegistry contract...');
  const factory = new ethers.ContractFactory(abi, bytecode, signer);
  const contract = await factory.deploy();
  
  console.log('Waiting for contract deployment...');
  await contract.deployed();
  
  const contractAddress = contract.address;
  console.log(`Contract successfully deployed at: ${contractAddress}`);

  let deployedBlock = 0;
  try {
    const deployTx = contract.deployTransaction;
    if (deployTx) {
      const receipt = await deployTx.wait();
      deployedBlock = receipt.blockNumber;
      console.log(`Contract deployed in block number: ${deployedBlock}`);
    }
  } catch (err) {
    console.warn('Could not retrieve deployment block height, defaulting to 0:', err.message);
  }

  // Details to save
  const contractDetails = {
    address: contractAddress,
    abi: abi,
    networkUrl: endpointUsed,
    deployedAt: new Date().toISOString(),
    deployedBlock: deployedBlock
  };

  // Write to frontend services directory
  const frontendDetailsPath = path.resolve(__dirname, '../../src/services/contractDetails.json');
  fs.writeFileSync(frontendDetailsPath, JSON.stringify(contractDetails, null, 2));
  console.log(`Saved contract details to Frontend: ${frontendDetailsPath}`);

  // Write to backend directory as well (optional but checks if directory exists to avoid crash)
  const backendDir = path.resolve(__dirname, '../../backend');
  if (fs.existsSync(backendDir)) {
    const backendDetailsPath = path.join(backendDir, 'contractDetails.json');
    fs.writeFileSync(backendDetailsPath, JSON.stringify(contractDetails, null, 2));
    console.log(`Saved contract details to Backend: ${backendDetailsPath}`);
  }
  
  console.log('\nDeployment Complete!');
}

main().catch((error) => {
  console.error('Error during deployment:', error);
  process.exit(1);
});
