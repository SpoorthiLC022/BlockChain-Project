import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { ethers } from 'ethers';
import dotenv from 'dotenv';

const require = createRequire(import.meta.url);
const solc = require('solc');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '../../.env');
dotenv.config({ path: envPath });

const AMOY_CHAIN_ID = 80002;

export function compileProductRegistry() {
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

  return {
    abi: compiledContract.abi,
    bytecode: compiledContract.evm.bytecode.object,
  };
}

export function validateAmoyEnv(env = process.env) {
  const rpcUrl = (env.RPC_URL || '').trim();
  const privateKey = (env.PRIVATE_KEY || '').trim();

  if (!rpcUrl) {
    throw new Error(`Missing RPC_URL. Create PureMark/.env (gitignored) and set RPC_URL=https://rpc-amoy.polygon.technology`);
  }
  if (!privateKey) {
    throw new Error(`Missing PRIVATE_KEY in PureMark/.env. Add your dedicated test wallet private key before deploying.`);
  }
  return { rpcUrl, privateKey };
}

export function assertChainId(network, expectedChainId = AMOY_CHAIN_ID) {
  if (!network || Number(network.chainId) !== expectedChainId) {
    throw new Error(`Wrong network: expected chainId ${expectedChainId} (Polygon Amoy), got ${network?.chainId ?? 'unknown'}.`);
  }
}

export async function buildAmoyFeeOverrides(provider) {
  const MIN_PRIORITY_FEE = ethers.utils.parseUnits('26', 'gwei');
  const [feeData, latestBlock] = await Promise.all([
    provider.getFeeData(),
    provider.getBlock('latest'),
  ]);

  const providerPriority = feeData?.maxPriorityFeePerGas;
  const maxPriorityFeePerGas =
    providerPriority && providerPriority.gt(MIN_PRIORITY_FEE)
      ? providerPriority
      : MIN_PRIORITY_FEE;

  const baseFee =
    latestBlock?.baseFeePerGas ||
    feeData?.lastBaseFeePerGas ||
    feeData?.gasPrice ||
    ethers.utils.parseUnits('30', 'gwei');

  let maxFeePerGas = baseFee.mul(2).add(maxPriorityFeePerGas);
  if (feeData?.maxFeePerGas && feeData.maxFeePerGas.gt(maxFeePerGas)) {
    maxFeePerGas = feeData.maxFeePerGas;
  }

  return { maxPriorityFeePerGas, maxFeePerGas };
}

async function main() {
  const isAmoy = process.argv.includes('amoy') || process.argv.includes('--network=amoy');
  const isDryRun = process.argv.includes('--dry-run');

  console.log('Compiling Smart Contract...');
  const { abi, bytecode } = compileProductRegistry();
  console.log('Smart Contract compiled successfully!');

  let provider;
  let signer;
  let endpointUsed = '';

  if (isAmoy) {
    const { rpcUrl, privateKey } = validateAmoyEnv();
    console.log(`Connecting to Polygon Amoy RPC: ${rpcUrl}...`);
    provider = new ethers.providers.JsonRpcProvider(rpcUrl);
    const network = await provider.getNetwork();
    assertChainId(network, AMOY_CHAIN_ID);
    endpointUsed = rpcUrl;
    console.log(`Verified Polygon Amoy network (chainId: ${network.chainId}).`);

    signer = new ethers.Wallet(privateKey, provider);
    const address = await signer.getAddress();
    const balance = await provider.getBalance(address);
    const formattedBalance = ethers.utils.formatEther(balance);
    console.log(`Deployer address: ${address} | Balance: ${formattedBalance} POL`);

    if (balance.isZero()) {
      throw new Error(`Deployer wallet (${address}) has 0 POL on Polygon Amoy. Fund it via a Polygon Amoy faucet before deploying.`);
    }

    if (isDryRun) {
      console.log('Dry run complete. Ready to deploy to Polygon Amoy.');
      return;
    }
  } else {
    const endpoints = ['http://127.0.0.1:8545', 'http://127.0.0.1:7545'];
    for (const url of endpoints) {
      try {
        console.log(`Connecting to local blockchain node at ${url}...`);
        const tempProvider = new ethers.providers.JsonRpcProvider(url);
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
      throw new Error('Failed to connect to local Hardhat/Ganache RPC node at 127.0.0.1:8545 or 7545.');
    }

    signer = provider.getSigner(0);
    if (isDryRun) {
      console.log('Dry run complete. Ready for local deployment.');
      return;
    }
  }

  const deployerAddress = await signer.getAddress();
  console.log(`Deploying ProductRegistry from ${deployerAddress}...`);

  const factory = new ethers.ContractFactory(abi, bytecode, signer);
  let contract;
  if (isAmoy) {
    const feeOverrides = await buildAmoyFeeOverrides(provider);
    console.log(
      `EIP-1559 Fees -> maxPriorityFeePerGas: ${ethers.utils.formatUnits(feeOverrides.maxPriorityFeePerGas, 'gwei')} Gwei, ` +
      `maxFeePerGas: ${ethers.utils.formatUnits(feeOverrides.maxFeePerGas, 'gwei')} Gwei`
    );
    contract = await factory.deploy(feeOverrides);
  } else {
    contract = await factory.deploy();
  }
  const txHash = contract.deployTransaction.hash;
  console.log(`Deployment transaction submitted: ${txHash}`);

  console.log('Waiting for transaction confirmation...');
  await contract.deployed();
  const receipt = await contract.deployTransaction.wait();

  const contractAddress = contract.address;
  const networkInfo = await provider.getNetwork();
  console.log(`Contract deployed at: ${contractAddress}`);
  console.log(`Transaction hash: ${txHash}`);
  console.log(`Block number: ${receipt.blockNumber}`);

  const contractDetails = {
    address: contractAddress,
    chainId: Number(networkInfo.chainId),
    abi,
    networkUrl: endpointUsed,
    txHash,
    deployedAt: new Date().toISOString(),
    deployedBlock: receipt.blockNumber,
  };

  const frontendDetailsPath = path.resolve(__dirname, '../../src/services/contractDetails.json');
  fs.writeFileSync(frontendDetailsPath, JSON.stringify(contractDetails, null, 2));
  console.log(`Saved contract details to Frontend: ${frontendDetailsPath}`);
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (invokedDirectly) {
  main().catch((error) => {
    console.error('Deployment Error:', error.message || error);
    process.exit(1);
  });
}
