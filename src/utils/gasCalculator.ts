import { GAS_FEE_REQUIREMENTS, NETWORK_GAS_PRICES } from './constants';
import type { GetBalanceResponse, TokenBalance } from '../types/wallet';

export interface GasCalculation {
  requiredGasUSD: number;
  requiredGasCurrency: string;
  requiredGasAmount: number;
  requiredGasAmountFormatted: string; // Formatted gas amount for display
  hasEnoughGas: boolean;
  currentGasBalance: number;
  currentGasBalanceUSD: number;
  network: string;
}

export function calculateGasRequirement(
  tokenSymbol: string,
  balance: GetBalanceResponse | null
): GasCalculation {
  // Get gas requirements for the token
  const gasReq = GAS_FEE_REQUIREMENTS[tokenSymbol as keyof typeof GAS_FEE_REQUIREMENTS];
  
  if (!gasReq || !balance) {
    return {
      requiredGasUSD: 0,
      requiredGasCurrency: 'ETH',
      requiredGasAmount: 0,
      requiredGasAmountFormatted: '0',
      hasEnoughGas: false,
      currentGasBalance: 0,
      currentGasBalanceUSD: 0,
      network: 'Ethereum Mainnet'
    };
  }

  // Find the gas currency balance in user's wallet
  let gasToken: TokenBalance | undefined;
  let currentGasBalance = 0;
  let currentGasBalanceUSD = 0;
  
  if (gasReq.currency === 'ETH') {
    // For ETH, check the main balance first, then tokens
    currentGasBalance = parseFloat(balance.balance) / 1e18; // Convert from wei to ETH
    currentGasBalanceUSD = parseFloat(balance.balanceUSD);
    
    // Also check if ETH is in tokens array
    gasToken = balance.tokens.find(token => token.symbol === 'ETH');
    if (gasToken) {
      currentGasBalance = parseFloat(gasToken.balance) / 1e18;
      currentGasBalanceUSD = parseFloat(gasToken.balanceUSD);
    }
  } else if (gasReq.currency === 'SOL') {
    gasToken = balance.tokens.find(token => token.symbol === 'SOL');
    currentGasBalance = gasToken ? parseFloat(gasToken.balance) : 0;
    currentGasBalanceUSD = gasToken ? parseFloat(gasToken.balanceUSD) : 0;
  } else if (gasReq.currency === 'MATIC') {
    gasToken = balance.tokens.find(token => token.symbol === 'MATIC');
    currentGasBalance = gasToken ? parseFloat(gasToken.balance) : 0;
    currentGasBalanceUSD = gasToken ? parseFloat(gasToken.balanceUSD) : 0;
  } else if (gasReq.currency === 'BNB') {
    gasToken = balance.tokens.find(token => token.symbol === 'BNB');
    currentGasBalance = gasToken ? parseFloat(gasToken.balance) : 0;
    currentGasBalanceUSD = gasToken ? parseFloat(gasToken.balanceUSD) : 0;
  }

  // Calculate required gas amount based on current prices
  const gasPrice = getGasPrice(gasReq.currency);
  const requiredGasAmount = gasReq.amount / gasPrice;
  
  // Format the gas amount for display
  const requiredGasAmountFormatted = requiredGasAmount < 0.001 
    ? requiredGasAmount.toFixed(6).replace(/\.?0+$/, '')
    : requiredGasAmount.toFixed(4).replace(/\.?0+$/, '');

  return {
    requiredGasUSD: gasReq.amount,
    requiredGasCurrency: gasReq.currency,
    requiredGasAmount,
    requiredGasAmountFormatted,
    hasEnoughGas: currentGasBalanceUSD >= gasReq.amount,
    currentGasBalance,
    currentGasBalanceUSD,
    network: gasReq.network
  };
}

function getGasPrice(currency: string): number {
  // Mock gas prices in USD (in a real app, these would come from an API)
  const prices: Record<string, number> = {
    'ETH': 2500,
    'SOL': 100,
    'MATIC': 0.8,
    'BNB': 300
  };
  
  return prices[currency] || 1;
}

export function getNetworkGasPrice(networkName: string, isToken: boolean = false): number {
  const networkPrices = NETWORK_GAS_PRICES[networkName as keyof typeof NETWORK_GAS_PRICES];
  
  if (!networkPrices) {
    return 25; // Default gas price
  }
  
  return isToken ? networkPrices.tokenGas : networkPrices.baseGas;
}

export function formatGasError(gasCalc: GasCalculation): string {
  return `Insufficient gas. You need $${gasCalc.requiredGasUSD.toFixed(2)} (${gasCalc.requiredGasAmountFormatted} ${gasCalc.requiredGasCurrency}) but only have $${gasCalc.currentGasBalanceUSD.toFixed(2)} (${gasCalc.currentGasBalance.toFixed(6)} ${gasCalc.requiredGasCurrency})`;
}