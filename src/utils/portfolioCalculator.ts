import type { GetBalanceResponse } from '../types/wallet';

/**
 * Calculates the total portfolio value by summing ETH balance and all token balances
 */
export function calculateTotalPortfolioValue(balance: GetBalanceResponse | null): string {
  if (!balance) return '0.00';
  
  // Start with ETH balance USD value
  let total = parseFloat(balance.balanceUSD) || 0;
  
  // Add all token balances USD values
  if (balance.tokens && balance.tokens.length > 0) {
    balance.tokens.forEach(token => {
      total += parseFloat(token.balanceUSD) || 0;
    });
  }
  
  return total.toFixed(2);
}