import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Wallet, 
  Send, 
  Download, 
  History, 
  Settings, 
  Eye, 
  EyeOff, 
  Copy, 
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Clock
} from 'lucide-react';
import { useWalletStore } from '../store/walletStore';
import { formatAddress, formatBalance } from '../utils';
import { calculateTotalPortfolioValue } from '../utils/portfolioCalculator';
import { SUPPORTED_NETWORKS } from '../utils/constants';
import type { Transaction } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { 
    isLocked, 
    currentWallet, 
    currentNetwork, 
    balance, 
    transactions, 
    getBalance, 
    getTransactions,
    switchNetwork,
    lockWallet
  } = useWalletStore();
  
  const isUnlocked = !isLocked;
  const activeWallet = currentWallet;

  const [showBalance, setShowBalance] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  useEffect(() => {
    if (!isUnlocked || !activeWallet) {
      navigate('/');
      return;
    }

    // Fetch initial data
    getBalance();
    getTransactions();
  }, [isUnlocked, activeWallet, currentNetwork, navigate, getBalance, getTransactions]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([getBalance(), getTransactions()]);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleCopyAddress = async () => {
    if (activeWallet?.address) {
      await navigator.clipboard.writeText(activeWallet.address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    }
  };

  const handleNetworkSwitch = (networkName: string) => {
    const network = SUPPORTED_NETWORKS.find(n => n.name.toLowerCase() === networkName.toLowerCase());
    if (network) {
      switchNetwork(network);
    }
  };

  const getTransactionIcon = (type: string, status: string) => {
    if (status === 'pending') {
      return <Clock className="w-4 h-4 text-yellow-400" />;
    }
    
    if (type === 'send') {
      return <TrendingUp className="w-4 h-4 text-red-400 rotate-45" />;
    } else {
      return <TrendingDown className="w-4 h-4 text-green-400 -rotate-45" />;
    }
  };

  const getTransactionColor = (type: string, status: string) => {
    if (status === 'pending') return 'text-yellow-400';
    return type === 'send' ? 'text-red-400' : 'text-green-400';
  };

  if (!isUnlocked || !activeWallet) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                <Wallet className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">Crypto Wallet</h1>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all duration-200"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
              
              <button
                onClick={() => navigate('/settings')}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all duration-200"
              >
                <Settings className="w-4 h-4" />
              </button>
              
              <button
                onClick={lockWallet}
                className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-200 text-sm font-medium transition-all duration-200 border border-red-500/30"
              >
                Lock
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Network Selector */}
        <div className="mb-6">
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {['ethereum', 'polygon', 'bsc'].map((network) => (
              <button
                key={network}
                onClick={() => handleNetworkSwitch(network)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  currentNetwork.name.toLowerCase() === network
                    ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                {network.charAt(0).toUpperCase() + network.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Wallet Info Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-6">
          <div className="text-center">
            <div className="mb-4">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <h2 className="text-2xl font-bold text-white">
                  {showBalance ? `$${calculateTotalPortfolioValue(balance)}` : '••••••'}
                </h2>
                <button
                  onClick={() => setShowBalance(!showBalance)}
                  className="p-1 text-gray-400 hover:text-white transition-colors"
                >
                  {showBalance ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-gray-300 text-sm">Total Portfolio Value</p>
            </div>

            {/* Token Balances */}
            {balance && balance.tokens && balance.tokens.length > 0 && (
              <div className="mb-6">
                <div className="grid grid-cols-1 gap-3">
                  {/* ETH Balance */}
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">ETH</span>
                      </div>
                      <div>
                        <p className="text-white font-medium">Ethereum</p>
                        <p className="text-gray-400 text-sm">{currentNetwork.symbol}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-medium">
                        {showBalance ? formatBalance(balance.balance) : '••••••'}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {showBalance ? `$${balance.balanceUSD}` : '••••••'}
                      </p>
                    </div>
                  </div>

                  {/* Token Balances */}
                  {balance.tokens.map((token, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">{token.symbol}</span>
                        </div>
                        <div>
                          <p className="text-white font-medium">{token.symbol}</p>
                          <p className="text-gray-400 text-sm">Token</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-medium">
                          {showBalance ? formatBalance(token.balance, token.symbol === 'USDT' || token.symbol === 'USDC' ? 6 : 18) : '••••••'}
                        </p>
                        <p className="text-gray-400 text-sm">
                          {showBalance ? `$${token.balanceUSD}` : '••••••'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-center space-x-2 mb-6">
              <span className="text-gray-300 text-sm font-mono">
                {formatAddress(activeWallet.address)}
              </span>
              <button
                onClick={handleCopyAddress}
                className="p-1 text-gray-400 hover:text-white transition-colors"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>

            {copiedAddress && (
              <div className="mb-4 p-2 bg-green-500/20 border border-green-500/30 rounded-lg text-green-200 text-sm">
                Address copied to clipboard!
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => navigate('/send')}
                className="flex flex-col items-center p-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white transition-all duration-200 transform hover:scale-105"
              >
                <Send className="w-6 h-6 mb-2" />
                <span className="text-sm font-medium">Send</span>
              </button>

              <button
                onClick={() => navigate('/receive')}
                className="flex flex-col items-center p-4 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all duration-200 border border-white/20"
              >
                <Download className="w-6 h-6 mb-2" />
                <span className="text-sm font-medium">Receive</span>
              </button>

              <button
                onClick={() => navigate('/history')}
                className="flex flex-col items-center p-4 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all duration-200 border border-white/20"
              >
                <History className="w-6 h-6 mb-2" />
                <span className="text-sm font-medium">History</span>
              </button>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Recent Transactions</h3>
            <button
              onClick={() => navigate('/history')}
              className="text-purple-400 hover:text-purple-300 text-sm font-medium"
            >
              View All
            </button>
          </div>

          {transactions.length === 0 ? (
            <div className="text-center py-8">
              <History className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-400 mb-2">No transactions yet</p>
              <p className="text-gray-500 text-sm">Your transaction history will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.slice(0, 5).map((tx) => (
                <div
                  key={tx.hash}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white/10 rounded-lg">
                      {getTransactionIcon(tx.type, tx.status)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-white font-medium capitalize">
                          {tx.type}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          tx.status === 'confirmed' 
                            ? 'bg-green-500/20 text-green-200' 
                            : tx.status === 'pending'
                            ? 'bg-yellow-500/20 text-yellow-200'
                            : 'bg-red-500/20 text-red-200'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm">
                        {tx.type === 'send' ? 'To: ' : 'From: '}
                        {formatAddress(tx.type === 'send' ? tx.to : tx.from)}
                      </p>
                      <p className="text-gray-500 text-xs">
                        {new Date(tx.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className={`font-medium ${getTransactionColor(tx.type, tx.status)}`}>
                      {tx.type === 'send' ? '-' : '+'}{formatBalance(tx.value)}
                    </p>
                    <p className="text-gray-500 text-xs">
                      {currentNetwork.symbol}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;