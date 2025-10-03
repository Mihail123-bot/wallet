// Export all types from wallet module
export * from './wallet';

// Additional common types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginationResponse<T> {
  items: T[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
}

export type TransactionType = 'send' | 'receive';
export type TransactionStatus = 'pending' | 'confirmed' | 'failed';
export type WalletImportMethod = 'mnemonic' | 'privateKey';