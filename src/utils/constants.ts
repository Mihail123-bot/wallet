import { NetworkConfig } from '../types';

// App Configuration
export const APP_CONFIG = {
  NAME: 'CryptoVault Pro',
  VERSION: '1.0.0',
  DESCRIPTION: 'Secure Multi-Chain Crypto Wallet'
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  WALLETS: 'crypto_wallets_encrypted',
  SETTINGS: 'wallet_settings',
  TRANSACTION_CACHE: 'transaction_cache_encrypted'
} as const;

// Supported Networks
export const SUPPORTED_NETWORKS: NetworkConfig[] = [
  {
    chainId: 1,
    name: 'Ethereum Mainnet',
    rpcUrl: 'https://mainnet.infura.io/v3/YOUR_PROJECT_ID',
    blockExplorerUrl: 'https://etherscan.io',
    symbol: 'ETH',
    nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 }
  },
  {
    chainId: 137,
    name: 'Polygon',
    rpcUrl: 'https://polygon-rpc.com',
    blockExplorerUrl: 'https://polygonscan.com',
    symbol: 'MATIC',
    nativeCurrency: { name: 'Polygon', symbol: 'MATIC', decimals: 18 }
  },
  {
    chainId: 56,
    name: 'BSC',
    rpcUrl: 'https://bsc-dataseed1.binance.org',
    blockExplorerUrl: 'https://bscscan.com',
    symbol: 'BNB',
    nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 }
  },
  {
    chainId: 101,
    name: 'Solana',
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    blockExplorerUrl: 'https://explorer.solana.com',
    symbol: 'SOL',
    nativeCurrency: { name: 'Solana', symbol: 'SOL', decimals: 9 }
  }
];

// Gas Fee Requirements (in USD)
export const GAS_FEE_REQUIREMENTS = {
  ETH: { amount: 31.45, currency: 'ETH', network: 'Ethereum Mainnet' },
  USDT: { amount: 30, currency: 'ETH', network: 'Ethereum Mainnet' },
  USDC: { amount: 25, currency: 'SOL', network: 'Solana' },
  DAI: { amount: 25, currency: 'ETH', network: 'Ethereum Mainnet' },
  WETH: { amount: 20, currency: 'ETH', network: 'Ethereum Mainnet' },
  MATIC: { amount: 1, currency: 'MATIC', network: 'Polygon' },
  BNB: { amount: 0.5, currency: 'BNB', network: 'BSC' }
} as const;

// Network Gas Prices (in USD per transaction)
export const NETWORK_GAS_PRICES = {
  'Ethereum Mainnet': { baseGas: 25, tokenGas: 30 },
  'Polygon': { baseGas: 0.01, tokenGas: 1 },
  'BSC': { baseGas: 0.1, tokenGas: 0.5 },
  'Solana': { baseGas: 0.00025, tokenGas: 25 }
} as const;

// Default Settings
export const DEFAULT_SETTINGS = {
  autoLockTimeout: 300000, // 5 minutes
  defaultNetwork: 'Ethereum Mainnet',
  currency: 'USD',
  showBalance: true
};

// Encryption Configuration
export const ENCRYPTION_CONFIG = {
  algorithm: 'AES-256-GCM' as const,
  keyDerivation: 'PBKDF2' as const,
  iterations: 100000
};

// UI Constants
export const UI_CONSTANTS = {
  COLORS: {
    PRIMARY: '#512DA8',
    SECONDARY: '#2196F3',
    BACKGROUND: '#212121',
    CARD: '#FFFFFF',
    SUCCESS: '#4CAF50',
    ERROR: '#F44336',
    WARNING: '#FF9800'
  },
  GRADIENTS: {
    PRIMARY: 'linear-gradient(135deg, #512DA8 0%, #2196F3 100%)',
    CARD: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  }
};

// Transaction Limits
export const TRANSACTION_LIMITS = {
  MIN_AMOUNT: '0.000001',
  MAX_AMOUNT: '1000000',
  GAS_LIMIT_DEFAULT: '21000',
  GAS_PRICE_DEFAULT: '20' // Gwei
};

// Demo Configuration
export const DEMO_CONFIG = {
  PRIVATE_KEY: '0x4c0883a69102937d6231471b5dbb6204fe5129617082792ae468d01a3f362318',
  ADDRESS: '0x2c7536E3605D9C16a7a3D7b1898e529396a65c23',
  USDT_BALANCE: '387.42', // ~$400 worth of USDT
  USDT_CONTRACT: '0xdAC17F958D2ee523a2206206994597C13D831ec7' // USDT on Ethereum
} as const;

// Validation Patterns
export const VALIDATION_PATTERNS = {
  ETHEREUM_ADDRESS: /^0x[a-fA-F0-9]{40}$/,
  PRIVATE_KEY: /^0x[a-fA-F0-9]{64}$/,
  MNEMONIC: /^(\w+\s){11}\w+$|^(\w+\s){23}\w+$/
};