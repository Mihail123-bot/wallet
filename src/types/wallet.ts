// Wallet and Transaction Types based on Technical Architecture Document

export interface CreateWalletRequest {
  password?: string;
}

export interface CreateWalletResponse {
  address: string;
  mnemonic: string;
  success: boolean;
}

export interface ImportWalletRequest {
  mnemonic?: string;
  privateKey?: string;
  password?: string;
}

export interface ImportWalletResponse {
  address: string;
  success: boolean;
  error?: string;
}

export interface SendTransactionRequest {
  to: string;
  amount: string;
  gasPrice?: string;
  gasLimit?: string | number;
}

export interface TransactionRequest {
  to: string;
  amount: string;
  gasPrice?: string;
  gasLimit?: string | number;
}

export interface SendTransactionResponse {
  txHash: string;
  success: boolean;
  error?: string;
}

export interface TokenBalance {
  symbol: string;
  balance: string;
  balanceUSD: string;
  contractAddress: string;
}

export interface GetBalanceResponse {
  balance: string;
  balanceUSD: string;
  tokens: TokenBalance[];
}

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  amount: string;
  timestamp: number;
  status: 'pending' | 'confirmed' | 'failed';
  gasUsed: string;
  gasPrice: string;
  type?: 'send' | 'receive';
}

export interface GetTransactionsRequest {
  address: string;
  page?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
}

export interface GetTransactionsResponse {
  transactions: Transaction[];
  totalCount: number;
  hasMore: boolean;
}

// Local Storage Types
export interface StoredWallet {
  address: string;
  encryptedPrivateKey: string;
  name: string;
  createdAt: string;
  networks: string[];
}

export interface WalletSettings {
  autoLockTimeout: number;
  defaultNetwork: string;
  currency: string;
  showBalance: boolean;
}

export interface WalletStorage {
  wallets: StoredWallet[];
  activeWallet: string;
  settings: WalletSettings;
}

export interface CachedTransaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  timestamp: number;
  status: string;
  network: string;
}

export interface TransactionCache {
  [walletAddress: string]: {
    transactions: CachedTransaction[];
    lastFetch: string;
  };
}

// Network Configuration
export interface NetworkConfig {
  chainId: number;
  name: string;
  rpcUrl: string;
  blockExplorerUrl: string;
  symbol: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
}

// Encryption Configuration
export interface EncryptionConfig {
  algorithm: 'AES-256-GCM';
  keyDerivation: 'PBKDF2';
  iterations: 100000;
}

// Wallet State for Zustand Store
export interface WalletState {
  currentWallet: StoredWallet | null;
  wallets: StoredWallet[];
  isLocked: boolean;
  balance: GetBalanceResponse | null;
  transactions: Transaction[];
  settings: WalletSettings;
  currentNetwork: NetworkConfig;
  
  // Compatibility properties
  isUnlocked: boolean;
  activeWallet: StoredWallet | null;
  
  // Actions
  createWallet: (password?: string) => Promise<CreateWalletResponse>;
  importWallet: (request: ImportWalletRequest) => Promise<ImportWalletResponse>;
  unlockWallet: (address: string, password: string) => Promise<boolean>;
  lockWallet: () => void;
  sendTransaction: (request: SendTransactionRequest) => Promise<SendTransactionResponse>;
  getBalance: () => Promise<void>;
  getTransactions: () => Promise<void>;
  switchNetwork: (network: NetworkConfig) => void;
  updateSettings: (settings: Partial<WalletSettings>) => void;
  removeWallet: (address: string) => void;
}