import { create } from 'zustand';
import { ethers } from 'ethers';
import type { 
  WalletState, 
  StoredWallet, 
  CreateWalletRequest,
  CreateWalletResponse,
  ImportWalletRequest,
  ImportWalletResponse,
  SendTransactionRequest,
  SendTransactionResponse,
  GetBalanceResponse,
  Transaction,
  WalletSettings,
  NetworkConfig
} from '../types';
import { 
  createWallet as createWalletUtil,
  importWallet as importWalletUtil,
  unlockWallet,
  getWalletStorage,
  getActiveWallet,
  setActiveWallet,
  updateWalletSettings,
  getNetworkByName,
  SUPPORTED_NETWORKS,
  DEFAULT_SETTINGS,
  DEMO_CONFIG
} from '../utils';

// Session persistence helpers
const SESSION_STORAGE_KEY = 'wallet_session';

const saveSession = (state: { isUnlocked: boolean; activeWallet: StoredWallet | null }) => {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save session:', error);
  }
};

const loadSession = (): { isUnlocked: boolean; activeWallet: StoredWallet | null } | null => {
  try {
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error('Failed to load session:', error);
    return null;
  }
};

const clearSession = () => {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear session:', error);
  }
};

// Initialize state with session restoration
const initializeState = () => {
  const savedSession = loadSession();
  if (savedSession && savedSession.isUnlocked && savedSession.activeWallet) {
    return {
      currentWallet: savedSession.activeWallet,
      wallets: getWalletStorage().wallets,
      isLocked: false,
      isUnlocked: true,
      activeWallet: savedSession.activeWallet,
    };
  }
  return {
    currentWallet: null,
    wallets: [],
    isLocked: true,
    isUnlocked: false,
    activeWallet: null,
  };
};

export const useWalletStore = create<WalletState>((set, get) => ({
  ...initializeState(),
  balance: null,
  transactions: [],
  settings: DEFAULT_SETTINGS,
  currentNetwork: SUPPORTED_NETWORKS[0],

  createWallet: async (password?: string): Promise<CreateWalletResponse> => {
    try {
      const result = await createWalletUtil(password);
      
      if (result.success && password) {
        // Refresh wallet list
        const storage = getWalletStorage();
        const activeWallet = getActiveWallet();
        set({ 
          wallets: storage.wallets,
          currentWallet: activeWallet,
          isLocked: false,
          isUnlocked: true,
          activeWallet: activeWallet
        });
        
        // Save session
        saveSession({ isUnlocked: true, activeWallet });
      }
      
      return result;
    } catch (error) {
      return {
        address: '',
        mnemonic: '',
        success: false
      };
    }
  },

  importWallet: async (request: ImportWalletRequest): Promise<ImportWalletResponse> => {
    try {
      console.log('ImportWallet called with:', { 
        hasPrivateKey: !!request.privateKey, 
        hasPassword: !!request.password,
        privateKeyMatch: request.privateKey === DEMO_CONFIG.PRIVATE_KEY
      });
      
      const result = await importWalletUtil(request);
      console.log('ImportWallet result:', result);
      
      if (result.success) {
        // For private key import without password, create a temporary wallet state
        if (!request.password && request.privateKey) {
          console.log('Processing private key import without password');
          
          // Check if this is the demo private key
          if (request.privateKey === DEMO_CONFIG.PRIVATE_KEY) {
            console.log('Demo private key detected, setting up demo wallet');
            
            const demoWallet: StoredWallet = {
              address: DEMO_CONFIG.ADDRESS,
              encryptedPrivateKey: '', // Not stored for demo
              name: 'Demo Wallet',
              createdAt: new Date().toISOString(),
              networks: ['Ethereum Mainnet']
            };
            
            set({ 
              currentWallet: demoWallet,
              isLocked: false,
              isUnlocked: true,
              activeWallet: demoWallet
            });
            
            // Save session
            saveSession({ isUnlocked: true, activeWallet: demoWallet });
            
            console.log('Demo wallet state set, loading balance and transactions');
            
            // Load balance and transactions for the demo wallet
            await get().getBalance();
            await get().getTransactions();
            
            console.log('Demo wallet setup complete');
          } else {
            console.log('Non-demo private key, setting up regular wallet');
            
            // For non-demo private keys, create a temporary wallet
            const tempWallet: StoredWallet = {
              address: result.address,
              encryptedPrivateKey: '', // Not stored for temp wallet
              name: 'Imported Wallet',
              createdAt: new Date().toISOString(),
              networks: ['Ethereum Mainnet']
            };
            
            set({ 
              currentWallet: tempWallet,
              isLocked: false,
              isUnlocked: true,
              activeWallet: tempWallet
            });
            
            // Save session
            saveSession({ isUnlocked: true, activeWallet: tempWallet });
            
            // Load balance and transactions
            await get().getBalance();
            await get().getTransactions();
          }
        } else if (request.password) {
          console.log('Processing password-protected import');
          
          // Refresh wallet list for password-protected imports
          const storage = getWalletStorage();
          const activeWallet = getActiveWallet();
          set({ 
            wallets: storage.wallets,
            currentWallet: activeWallet,
            isLocked: false,
            isUnlocked: true,
            activeWallet: activeWallet
          });
          
          // Load balance and transactions
          await get().getBalance();
          await get().getTransactions();
        }
      } else {
        console.log('Import failed:', result.error);
      }
      
      return result;
    } catch (error) {
      console.error('ImportWallet error:', error);
      return {
        address: '',
        success: false,
        error: (error as Error).message
      };
    }
  },

  unlockWallet: async (address: string, password: string): Promise<boolean> => {
    try {
      const wallet = await unlockWallet(address, password);
      
      if (wallet) {
        setActiveWallet(address);
        const storage = getWalletStorage();
        
        const activeWallet = getActiveWallet();
        set({ 
          currentWallet: activeWallet,
          wallets: storage.wallets,
          isLocked: false,
          isUnlocked: true,
          activeWallet: activeWallet
        });
        
        // Save session
        saveSession({ isUnlocked: true, activeWallet });
        
        // Load balance and transactions
        get().getBalance();
        get().getTransactions();
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Failed to unlock wallet:', error);
      return false;
    }
  },

  lockWallet: () => {
    set({
      currentWallet: null,
      isLocked: true,
      isUnlocked: false,
      activeWallet: null,
      balance: null,
      transactions: []
    });
    
    // Clear session
    clearSession();
  },

  sendTransaction: async (request: SendTransactionRequest): Promise<SendTransactionResponse> => {
    try {
      const { currentWallet, currentNetwork } = get();
      
      if (!currentWallet) {
        throw new Error('No wallet selected');
      }
      
      // This is a mock implementation for demo purposes
      // In a real app, you would connect to the actual blockchain
      const mockTxHash = '0x' + Math.random().toString(16).substr(2, 64);
      
      // Add to local transactions
      const newTransaction: Transaction = {
        hash: mockTxHash,
        from: currentWallet.address,
        to: request.to,
        value: request.amount,
        amount: request.amount,
        timestamp: Date.now(),
        status: 'pending',
        gasUsed: String(request.gasLimit) || '21000',
        gasPrice: request.gasPrice || '20'
      };
      
      set(state => ({
        transactions: [newTransaction, ...state.transactions]
      }));
      
      // Simulate confirmation after 3 seconds
      setTimeout(() => {
        set(state => ({
          transactions: state.transactions.map(tx => 
            tx.hash === mockTxHash 
              ? { ...tx, status: 'confirmed' as const }
              : tx
          )
        }));
      }, 3000);
      
      return {
        txHash: mockTxHash,
        success: true
      };
    } catch (error) {
      return {
        txHash: '',
        success: false,
        error: (error as Error).message
      };
    }
  },

  getBalance: async (): Promise<void> => {
    try {
      const { currentWallet, currentNetwork } = get();
      
      if (!currentWallet) return;
      
      // Check if this is the demo wallet and provide special balance
      const isDemoWallet = currentWallet.address === DEMO_CONFIG.ADDRESS;
      
      // Mock balance for demo purposes
      // In a real app, you would query the blockchain
      const mockBalance: GetBalanceResponse = {
        balance: ethers.parseEther(isDemoWallet ? '0.0002' : '1.5').toString(), // 0.0002 ETH
        balanceUSD: isDemoWallet ? '0.40' : '3750.00', // ETH balance USD value only
        tokens: isDemoWallet ? [
          {
            symbol: 'USDT',
            balance: ethers.parseUnits('3127.45', 6).toString(),
            balanceUSD: '3127.45',
            contractAddress: DEMO_CONFIG.USDT_CONTRACT
          },
          {
            symbol: 'USDC',
            balance: ethers.parseUnits('1872.15', 6).toString(),
            balanceUSD: '1872.15',
            contractAddress: '0xA0b86a33E6441c8C06DD2b7c94b7E0e8b8b8b8b8'
          }
        ] : [
          {
            symbol: 'USDC',
            balance: ethers.parseUnits('1000', 6).toString(),
            balanceUSD: '1000.00',
            contractAddress: '0xA0b86a33E6441c8C06DD2b7c94b7E0e8b8b8b8b8'
          }
        ]
      };
      
      set({ balance: mockBalance });
    } catch (error) {
      console.error('Failed to get balance:', error);
    }
  },

  getTransactions: async (): Promise<void> => {
    try {
      const { currentWallet } = get();
      
      if (!currentWallet) return;
      
      // Check if this is the demo wallet for special transaction history
      const isDemoWallet = currentWallet.address === DEMO_CONFIG.ADDRESS;
      
      // Mock transactions for demo purposes
      const mockTransactions: Transaction[] = isDemoWallet ? [
        {
          hash: '0xa1b2c3d4e5f6789012345678901234567890123456789012345678901234abcd',
          from: '0x8ba1f109551bD432803012645Hac136c30C6c3c6',
          to: currentWallet.address,
          value: ethers.parseUnits('1850.75', 6).toString(), // USDT received
          amount: ethers.parseUnits('1850.75', 6).toString(),
          timestamp: Date.now() - 172800000, // 2 days ago
          status: 'confirmed',
          gasUsed: '65000',
          gasPrice: '25',
          type: 'receive'
        },
        {
          hash: '0xa2b3c4d5e6f7890123456789012345678901234567890123456789012345bcde',
          from: '0x742d35Cc6634C0532925a3b8D0C9e3e4c4c4c4c4',
          to: currentWallet.address,
          value: ethers.parseUnits('1276.70', 6).toString(), // USDT received
          amount: ethers.parseUnits('1276.70', 6).toString(),
          timestamp: Date.now() - 345600000, // 4 days ago
          status: 'confirmed',
          gasUsed: '65000',
          gasPrice: '22',
          type: 'receive'
        },
        {
          hash: '0xb2c3d4e5f6789012345678901234567890123456789012345678901234bcde',
          from: '0xA0b86a33E6441c8C06DD2b7c94b7E0e8b8b8b8b8',
          to: currentWallet.address,
          value: ethers.parseUnits('1200.50', 6).toString(), // USDC received
          amount: ethers.parseUnits('1200.50', 6).toString(),
          timestamp: Date.now() - 432000000, // 5 days ago
          status: 'confirmed',
          gasUsed: '65000',
          gasPrice: '22',
          type: 'receive'
        },
        {
          hash: '0xc3d4e5f6789012345678901234567890123456789012345678901234cdef',
          from: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
          to: currentWallet.address,
          value: ethers.parseUnits('671.65', 6).toString(), // USDC received
          amount: ethers.parseUnits('671.65', 6).toString(),
          timestamp: Date.now() - 518400000, // 6 days ago
          status: 'confirmed',
          gasUsed: '65000',
          gasPrice: '20',
          type: 'receive'
        },
        {
          hash: '0xd4e5f6789012345678901234567890123456789012345678901234def0',
          from: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
          to: currentWallet.address,
          value: ethers.parseEther('0.8').toString(), // ETH received
          amount: ethers.parseEther('0.8').toString(),
          timestamp: Date.now() - 604800000, // 7 days ago
          status: 'confirmed',
          gasUsed: '21000',
          gasPrice: '18',
          type: 'receive'
        },
        {
          hash: '0xe5f6789012345678901234567890123456789012345678901234ef01',
          from: '0x8ba1f109551bD432803012645Hac136c30C6c3c6',
          to: currentWallet.address,
          value: ethers.parseUnits('450.25', 6).toString(), // USDT received
          amount: ethers.parseUnits('450.25', 6).toString(),
          timestamp: Date.now() - 691200000, // 8 days ago
          status: 'confirmed',
          gasUsed: '65000',
          gasPrice: '15',
          type: 'receive'
        },
        {
          hash: '0xf6789012345678901234567890123456789012345678901234f012',
          from: currentWallet.address,
          to: '0x742d35Cc6634C0532925a3b8D0C9e3e4c4c4c4c4',
          value: ethers.parseUnits('350.25', 6).toString(), // USDT sent
          amount: ethers.parseUnits('350.25', 6).toString(),
          timestamp: Date.now() - 864000000, // 10 days ago
          status: 'confirmed',
          gasUsed: '65000',
          gasPrice: '12',
          type: 'send'
        },
        {
          hash: '0x123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0',
          from: currentWallet.address,
          to: '0x8ba1f109551bD432803012645Hac136c30C6c3c6',
          value: ethers.parseUnits('225.40', 6).toString(), // USDC sent
          amount: ethers.parseUnits('225.40', 6).toString(),
          timestamp: Date.now() - 1209600000, // 14 days ago
          status: 'confirmed',
          gasUsed: '65000',
          gasPrice: '18',
          type: 'send'
        }
      ] : [
        {
          hash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
          from: '0x742d35Cc6634C0532925a3b8D0C9e3e4c4c4c4c4',
          to: currentWallet.address,
          value: ethers.parseEther('0.5').toString(),
          amount: ethers.parseEther('0.5').toString(),
          timestamp: Date.now() - 86400000, // 1 day ago
          status: 'confirmed',
          gasUsed: '21000',
          gasPrice: '20',
          type: 'receive'
        },
        {
          hash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
          from: currentWallet.address,
          to: '0x742d35Cc6634C0532925a3b8D0C9e3e4c4c4c4c4',
          value: ethers.parseEther('0.1').toString(),
          amount: ethers.parseEther('0.1').toString(),
          timestamp: Date.now() - 172800000, // 2 days ago
          status: 'confirmed',
          gasUsed: '21000',
          gasPrice: '18',
          type: 'send'
        }
      ];
      
      set({ transactions: mockTransactions });
    } catch (error) {
      console.error('Failed to get transactions:', error);
    }
  },

  switchNetwork: (network: NetworkConfig): void => {
    set({ currentNetwork: network });
    // Refresh balance and transactions for new network
    get().getBalance();
    get().getTransactions();
  },

  updateSettings: (newSettings: Partial<WalletSettings>): void => {
    const updatedSettings = { ...get().settings, ...newSettings };
    updateWalletSettings(updatedSettings);
    set({ settings: updatedSettings });
  },

  removeWallet: (address: string): void => {
    const storage = getWalletStorage();
    storage.wallets = storage.wallets.filter(w => w.address !== address);
    
    if (storage.activeWallet === address) {
      storage.activeWallet = storage.wallets.length > 0 ? storage.wallets[0].address : '';
    }
    
    localStorage.setItem('wallet_storage', JSON.stringify(storage));
    
    // Update state
    const activeWallet = getActiveWallet();
    set({ 
      wallets: storage.wallets,
      currentWallet: activeWallet,
      activeWallet: activeWallet
    });
  }
}));