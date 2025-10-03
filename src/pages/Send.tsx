import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send as SendIcon, AlertTriangle, CheckCircle, Loader, Fuel } from 'lucide-react';
import { useWalletStore } from '../store/walletStore';
import { formatBalance, parseAmount, isValidAddress } from '../utils';
import { calculateGasRequirement, formatGasError, type GasCalculation } from '../utils/gasCalculator';
import type { TransactionRequest } from '../types';

const Send: React.FC = () => {
  const navigate = useNavigate();
  const { 
    isUnlocked, 
    activeWallet, 
    currentNetwork, 
    balance, 
    sendTransaction, 
    getBalance 
  } = useWalletStore();

  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedToken, setSelectedToken] = useState('ETH');
  const [gasPrice, setGasPrice] = useState('20');
  const [gasLimit, setGasLimit] = useState('21000');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [transactionHash, setTransactionHash] = useState('');
  const [step, setStep] = useState<'form' | 'confirmation' | 'success'>('form');
  const [gasCalculation, setGasCalculation] = useState<GasCalculation | null>(null);

  useEffect(() => {
    console.log('Send page useEffect - isUnlocked:', isUnlocked, 'activeWallet:', activeWallet);
    console.log('Send page useEffect - isLocked:', useWalletStore.getState().isLocked, 'currentWallet:', useWalletStore.getState().currentWallet);
    
    if (!isUnlocked || !activeWallet) {
      console.log('Send page redirecting to / because wallet not unlocked or no active wallet');
      navigate('/');
      return;
    }
    getBalance();
  }, [isUnlocked, activeWallet, navigate]);

  useEffect(() => {
    if (balance && selectedToken) {
      const gasCalc = calculateGasRequirement(selectedToken, balance);
      setGasCalculation(gasCalc);
    }
  }, [balance, selectedToken]);

  const validateForm = (): boolean => {
    setError('');

    if (!recipient.trim()) {
      setError('Please enter a recipient address');
      return false;
    }

    if (!isValidAddress(recipient)) {
      setError('Please enter a valid address');
      return false;
    }

    if (!amount.trim()) {
      setError('Please enter an amount');
      return false;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Please enter a valid amount');
      return false;
    }

    // Check token balance
    if (balance && selectedToken !== 'ETH') {
      const token = balance.tokens.find(t => t.symbol === selectedToken);
      if (!token || parseFloat(formatBalance(token.balance, token.symbol === 'USDT' || token.symbol === 'USDC' ? 6 : 18)) < amountNum) {
        setError(`Insufficient ${selectedToken} balance`);
        return false;
      }
    } else if (selectedToken === 'ETH') {
      if (!balance || parseFloat(formatBalance(balance.balance)) < amountNum) {
        setError('Insufficient ETH balance');
        return false;
      }
    }

    // Check gas requirements
    if (gasCalculation && !gasCalculation.hasEnoughGas) {
      setError(formatGasError(gasCalculation));
      return false;
    }

    const gasPriceNum = parseFloat(gasPrice);
    if (isNaN(gasPriceNum) || gasPriceNum <= 0) {
      setError('Please enter a valid gas price');
      return false;
    }

    const gasLimitNum = parseInt(gasLimit);
    if (isNaN(gasLimitNum) || gasLimitNum <= 0) {
      setError('Please enter a valid gas limit');
      return false;
    }

    return true;
  };

  const handleContinue = () => {
    if (validateForm()) {
      setStep('confirmation');
    }
  };

  const handleConfirmTransaction = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setError('');

    try {
      const transactionRequest: TransactionRequest = {
        to: recipient,
        amount: parseAmount(amount),
        gasPrice: parseAmount(gasPrice, 9),
        gasLimit: parseInt(gasLimit)
      };

      const result = await sendTransaction(transactionRequest);
      
      if (result.success && result.txHash) {
        setTransactionHash(result.txHash);
        setStep('success');
      } else {
        setError(result.error || 'Transaction failed');
      }
    } catch (err) {
      setError('Transaction failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateTotalCost = () => {
    const amountNum = parseFloat(amount) || 0;
    const gasCost = (parseFloat(gasPrice) * parseInt(gasLimit)) / 1e9; // Convert gwei to ETH
    
    // For ETH transfers, add amount + gas fee (both in ETH)
    if (selectedToken === 'ETH') {
      return amountNum + gasCost;
    }
    
    // For token transfers, return just the gas cost in ETH
    // The token amount will be displayed separately
    return gasCost;
  };

  const renderForm = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Recipient Address
        </label>
        <input
          type="text"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="0x..."
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-300">
            Token
          </label>
        </div>
        <select
          value={selectedToken}
          onChange={(e) => setSelectedToken(e.target.value)}
          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500 mb-4"
        >
          <option value="ETH" className="bg-gray-800">
            ETH - {balance ? formatBalance(balance.balance) : '0'} (${balance?.balanceUSD || '0.00'})
          </option>
          {balance?.tokens.map((token) => (
            <option key={token.symbol} value={token.symbol} className="bg-gray-800">
              {token.symbol} - {formatBalance(token.balance, token.symbol === 'USDT' || token.symbol === 'USDC' ? 6 : 18)} (${token.balanceUSD})
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-300">
            Amount
          </label>
          <span className="text-sm text-gray-400">
            Balance: {selectedToken === 'ETH' 
              ? (balance ? formatBalance(balance.balance) : '0') 
              : (balance?.tokens.find(t => t.symbol === selectedToken) 
                ? formatBalance(balance.tokens.find(t => t.symbol === selectedToken)!.balance, selectedToken === 'USDT' || selectedToken === 'USDC' ? 6 : 18) 
                : '0')
            } {selectedToken}
          </span>
        </div>
        <div className="relative">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 pr-20"
            placeholder="0.0"
            step="0.000001"
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
            <button
              onClick={() => {
                if (selectedToken === 'ETH' && balance) {
                  setAmount(formatBalance(balance.balance));
                } else {
                  const token = balance?.tokens.find(t => t.symbol === selectedToken);
                  if (token) {
                    setAmount(formatBalance(token.balance, token.symbol === 'USDT' || token.symbol === 'USDC' ? 6 : 18));
                  }
                }
              }}
              className="text-purple-400 hover:text-purple-300 text-sm font-medium"
            >
              MAX
            </button>
            <span className="text-gray-400 text-sm">{selectedToken}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Gas Price (Gwei)
          </label>
          <input
            type="number"
            value={gasPrice}
            onChange={(e) => setGasPrice(e.target.value)}
            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Gas Limit
          </label>
          <input
            type="number"
            value={gasLimit}
            onChange={(e) => setGasLimit(e.target.value)}
            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="21000"
          />
        </div>
      </div>

      {/* Gas Balance Display */}
      {gasCalculation && (
        <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700">
          <div className="flex items-center mb-3">
            <Fuel className="w-4 h-4 text-gray-400 mr-2" />
            <span className="text-sm font-medium text-gray-300">Gas Information</span>
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Current {gasCalculation.requiredGasCurrency} Balance:</span>
              <span className="text-white">
                {gasCalculation.currentGasBalance.toFixed(6)} {gasCalculation.requiredGasCurrency} 
                <span className="text-gray-400 ml-1">(${gasCalculation.currentGasBalanceUSD.toFixed(2)})</span>
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Required for {selectedToken} transfer:</span>
              <span className="text-white">
                ${gasCalculation.requiredGasUSD.toFixed(2)} ({gasCalculation.requiredGasAmountFormatted} {gasCalculation.requiredGasCurrency})
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Network:</span>
              <span className="text-white">{gasCalculation.network}</span>
            </div>
          </div>
          
          {!gasCalculation.hasEnoughGas && (
            <div className="mt-3 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
              <div className="flex items-start">
                <AlertTriangle className="w-4 h-4 text-red-400 mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-red-200 text-sm">
                  Insufficient gas! You need ${(gasCalculation.requiredGasUSD - gasCalculation.currentGasBalanceUSD).toFixed(2)} ({((gasCalculation.requiredGasAmount - gasCalculation.currentGasBalance).toFixed(6))} {gasCalculation.requiredGasCurrency}) more.
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="p-4 bg-blue-500/20 rounded-xl border border-blue-500/30">
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-200">Estimated Gas Fee:</span>
          <span className="text-blue-100 font-medium">
            {((parseFloat(gasPrice) * parseInt(gasLimit)) / 1e9).toFixed(6)} {currentNetwork.symbol}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm mt-1">
          <span className="text-blue-200">
            {selectedToken === 'ETH' ? 'Total Cost:' : 'Gas Cost:'}
          </span>
          <span className="text-blue-100 font-medium">
            {selectedToken === 'ETH' 
              ? `${calculateTotalCost().toFixed(6)} ${currentNetwork.symbol}`
              : `${amount} ${selectedToken} + ${calculateTotalCost().toFixed(6)} ${currentNetwork.symbol}`
            }
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex items-start">
          <AlertTriangle className="w-5 h-5 text-red-400 mr-3 mt-0.5 flex-shrink-0" />
          <span className="text-red-200 text-sm">{error}</span>
        </div>
      )}

      <button
        onClick={handleContinue}
        disabled={!recipient || !amount || isLoading}
        className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Continue
      </button>
    </div>
  );

  const renderConfirmation = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <SendIcon className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">Confirm Transaction</h3>
        <p className="text-gray-300">Please review the transaction details</p>
      </div>

      <div className="bg-white/5 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-gray-300">To:</span>
          <span className="text-white font-mono text-sm">{recipient}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-gray-300">Amount:</span>
          <span className="text-white font-medium">{amount} {selectedToken}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-gray-300">Gas Fee:</span>
          <span className="text-white">
            {((parseFloat(gasPrice) * parseInt(gasLimit)) / 1e9).toFixed(6)} {currentNetwork.symbol}
          </span>
        </div>
        
        <div className="border-t border-white/10 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-300 font-medium">
              {selectedToken === 'ETH' ? 'Total:' : 'Total Cost:'}
            </span>
            <span className="text-white font-semibold">
              {selectedToken === 'ETH' 
                ? `${calculateTotalCost().toFixed(6)} ${currentNetwork.symbol}`
                : `${amount} ${selectedToken} + ${calculateTotalCost().toFixed(6)} ${currentNetwork.symbol}`
              }
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 bg-yellow-500/20 rounded-xl border border-yellow-500/30">
        <div className="flex items-start">
          <AlertTriangle className="w-5 h-5 text-yellow-400 mr-3 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-yellow-100">
            <p className="font-medium mb-1">Important</p>
            <p>This transaction cannot be reversed. Please verify all details before confirming.</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex items-start">
          <AlertTriangle className="w-5 h-5 text-red-400 mr-3 mt-0.5 flex-shrink-0" />
          <span className="text-red-200 text-sm">{error}</span>
        </div>
      )}

      <div className="flex space-x-3">
        <button
          onClick={() => setStep('form')}
          disabled={isLoading}
          className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all duration-200 border border-white/20 disabled:opacity-50"
        >
          Back
        </button>
        <button
          onClick={handleConfirmTransaction}
          disabled={isLoading}
          className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white font-medium transition-all duration-200 disabled:opacity-50 flex items-center justify-center"
        >
          {isLoading ? (
            <>
              <Loader className="w-4 h-4 mr-2 animate-spin" />
              Sending...
            </>
          ) : (
            'Confirm & Send'
          )}
        </button>
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="space-y-6 text-center">
      <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto">
        <CheckCircle className="w-8 h-8 text-white" />
      </div>
      
      <div>
        <h3 className="text-xl font-semibold text-white mb-2">Transaction Sent!</h3>
        <p className="text-gray-300">Your transaction has been submitted to the network</p>
      </div>

      <div className="bg-white/5 rounded-xl p-4">
        <div className="text-sm text-gray-300 mb-2">Transaction Hash:</div>
        <div className="text-white font-mono text-sm break-all">{transactionHash}</div>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white font-medium transition-all duration-200"
        >
          Back to Dashboard
        </button>
        
        <button
          onClick={() => {
            setStep('form');
            setRecipient('');
            setAmount('');
            setError('');
            setTransactionHash('');
          }}
          className="w-full px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all duration-200 border border-white/20"
        >
          Send Another Transaction
        </button>
      </div>
    </div>
  );

  if (!isUnlocked || !activeWallet) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <div className="flex items-center mb-6">
            <button
              onClick={() => step === 'form' ? navigate('/dashboard') : setStep('form')}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all duration-200 mr-3"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-white">Send {currentNetwork.symbol}</h2>
          </div>

          {step === 'form' && renderForm()}
          {step === 'confirmation' && renderConfirmation()}
          {step === 'success' && renderSuccess()}
        </div>
      </div>
    </div>
  );
};

export default Send;