import { ethers } from 'ethers';
import * as bip39 from 'bip39';
import { encrypt, decrypt } from './encryption';
import { STORAGE_KEYS, SUPPORTED_NETWORKS, DEFAULT_SETTINGS, VALIDATION_PATTERNS, DEMO_CONFIG } from './constants';
import type { 
  StoredWallet, 
  WalletStorage, 
  CreateWalletResponse, 
  ImportWalletRequest, 
  ImportWalletResponse,
  NetworkConfig,
  WalletSettings
} from '../types';

/**
 * Generates a new wallet with mnemonic phrase
 */
export async function createWallet(password?: string): Promise<CreateWalletResponse> {
  try {
    // Generate mnemonic
    const mnemonic = bip39.generateMnemonic();
    
    // Create wallet from mnemonic
    const wallet = ethers.Wallet.fromPhrase(mnemonic);
    
    const response: CreateWalletResponse = {
      address: wallet.address,
      mnemonic,
      success: true
    };
    
    // Store wallet if password provided
    if (password) {
      await storeWallet(wallet as unknown as ethers.Wallet, mnemonic, password);
    }
    
    return response;
  } catch (error) {
    return {
      address: '',
      mnemonic: '',
      success: false
    };
  }
}

/**
 * Imports a wallet from mnemonic or private key
 */
export async function importWallet(request: ImportWalletRequest): Promise<ImportWalletResponse> {
  try {
    let wallet: ethers.Wallet;
    let mnemonic: string | undefined;
    
    if (request.mnemonic) {
      // Validate mnemonic
      if (!bip39.validateMnemonic(request.mnemonic)) {
        return {
          address: '',
          success: false,
          error: 'Invalid mnemonic phrase'
        };
      }
      
      wallet = ethers.Wallet.fromPhrase(request.mnemonic) as unknown as ethers.Wallet;
      mnemonic = request.mnemonic;
    } else if (request.privateKey) {
      // Validate private key format
      if (!VALIDATION_PATTERNS.PRIVATE_KEY.test(request.privateKey)) {
        return {
          address: '',
          success: false,
          error: 'Invalid private key format'
        };
      }
      
      wallet = new ethers.Wallet(request.privateKey);
      
      // Special handling for demo private key - verify it matches expected address
      if (request.privateKey === DEMO_CONFIG.PRIVATE_KEY) {
        if (wallet.address !== DEMO_CONFIG.ADDRESS) {
          return {
            address: '',
            success: false,
            error: 'Demo private key validation failed'
          };
        }
      }
    } else {
      return {
        address: '',
        success: false,
        error: 'Either mnemonic or private key is required'
      };
    }
    
    const response: ImportWalletResponse = {
      address: wallet.address,
      success: true
    };
    
    // Store wallet if password provided
    if (request.password) {
      await storeWallet(wallet, mnemonic, request.password);
    }
    
    return response;
  } catch (error) {
    return {
      address: '',
      success: false,
      error: (error as Error).message
    };
  }
}

/**
 * Stores wallet in encrypted local storage
 */
export async function storeWallet(
  wallet: ethers.Wallet, 
  mnemonic: string | undefined, 
  password: string,
  name?: string
): Promise<void> {
  try {
    const storage = getWalletStorage();
    
    // Check if wallet already exists
    const existingWallet = storage.wallets.find(w => w.address === wallet.address);
    if (existingWallet) {
      throw new Error('Wallet already exists');
    }
    
    // Encrypt private key
    const encryptedPrivateKey = encrypt(wallet.privateKey, password);
    
    const storedWallet: StoredWallet = {
      address: wallet.address,
      encryptedPrivateKey,
      name: name || `Wallet ${storage.wallets.length + 1}`,
      createdAt: new Date().toISOString(),
      networks: ['Ethereum Mainnet']
    };
    
    storage.wallets.push(storedWallet);
    storage.activeWallet = wallet.address;
    
    localStorage.setItem(STORAGE_KEYS.WALLETS, JSON.stringify(storage));
  } catch (error) {
    throw new Error('Failed to store wallet: ' + (error as Error).message);
  }
}

/**
 * Retrieves wallet storage from localStorage
 */
export function getWalletStorage(): WalletStorage {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.WALLETS);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to parse wallet storage:', error);
  }
  
  // Return default storage structure
  return {
    wallets: [],
    activeWallet: '',
    settings: DEFAULT_SETTINGS
  };
}

/**
 * Unlocks a wallet with password
 */
export async function unlockWallet(address: string, password: string): Promise<ethers.Wallet | null> {
  try {
    const storage = getWalletStorage();
    const storedWallet = storage.wallets.find(w => w.address === address);
    
    if (!storedWallet) {
      throw new Error('Wallet not found');
    }
    
    // Decrypt private key
    const privateKey = decrypt(storedWallet.encryptedPrivateKey, password);
    
    // Create wallet instance
    const wallet = new ethers.Wallet(privateKey);
    
    // Verify address matches
    if (wallet.address !== address) {
      throw new Error('Invalid password or corrupted wallet data');
    }
    
    return wallet;
  } catch (error) {
    console.error('Failed to unlock wallet:', error);
    return null;
  }
}

/**
 * Gets the current active wallet
 */
export function getActiveWallet(): StoredWallet | null {
  const storage = getWalletStorage();
  if (!storage.activeWallet) return null;
  
  return storage.wallets.find(w => w.address === storage.activeWallet) || null;
}

/**
 * Sets the active wallet
 */
export function setActiveWallet(address: string): void {
  const storage = getWalletStorage();
  const wallet = storage.wallets.find(w => w.address === address);
  
  if (wallet) {
    storage.activeWallet = address;
    localStorage.setItem(STORAGE_KEYS.WALLETS, JSON.stringify(storage));
  }
}

/**
 * Removes a wallet from storage
 */
export function removeWallet(address: string): void {
  const storage = getWalletStorage();
  storage.wallets = storage.wallets.filter(w => w.address !== address);
  
  if (storage.activeWallet === address) {
    storage.activeWallet = storage.wallets.length > 0 ? storage.wallets[0].address : '';
  }
  
  localStorage.setItem(STORAGE_KEYS.WALLETS, JSON.stringify(storage));
}

/**
 * Updates wallet settings
 */
export function updateWalletSettings(settings: Partial<WalletSettings>): void {
  const storage = getWalletStorage();
  storage.settings = { ...storage.settings, ...settings };
  localStorage.setItem(STORAGE_KEYS.WALLETS, JSON.stringify(storage));
}

/**
 * Gets network configuration by name
 */
export function getNetworkByName(name: string): NetworkConfig | undefined {
  return SUPPORTED_NETWORKS.find(network => network.name === name);
}

/**
 * Validates Ethereum address
 */
export function isValidAddress(address: string): boolean {
  return VALIDATION_PATTERNS.ETHEREUM_ADDRESS.test(address);
}

/**
 * Formats address for display (shortened)
 */
export function formatAddress(address: string, length: number = 6): string {
  if (!address) return '';
  if (address.length <= length * 2 + 2) return address;
  
  return `${address.slice(0, length + 2)}...${address.slice(-length)}`;
}

/**
 * Formats balance for display
 */
export function formatBalance(balance: string, decimals: number = 18, precision: number = 6): string {
  try {
    const formatted = ethers.formatUnits(balance, decimals);
    const num = parseFloat(formatted);
    
    if (num === 0) return '0';
    
    // For very small amounts (less than 0.001), show 6 decimal places
    if (num < 0.001) {
      return num.toFixed(6).replace(/\.?0+$/, '');
    }
    
    // For amounts between 0.001 and 1, show 4 decimal places
    if (num < 1) {
      return num.toFixed(4).replace(/\.?0+$/, '');
    }
    
    // For larger amounts, use the specified precision
    return num.toFixed(precision).replace(/\.?0+$/, '');
  } catch (error) {
    return '0';
  }
}

/**
 * Converts amount to wei
 */
export function parseAmount(amount: string, decimals: number = 18): string {
  try {
    return ethers.parseUnits(amount, decimals).toString();
  } catch (error) {
    throw new Error('Invalid amount format');
  }
}