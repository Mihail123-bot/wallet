import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  History as HistoryIcon, 
  Filter, 
  Search, 
  ExternalLink,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useWalletStore } from '../store/walletStore';
import { formatAddress, formatBalance } from '../utils';
import type { Transaction, TransactionType, TransactionStatus } from '../types';

const History: React.FC = () => {
  const navigate = useNavigate();
  const { 
    isUnlocked, 
    activeWallet, 
    currentNetwork, 
    transactions, 
    getTransactions 
  } = useWalletStore();

  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<TransactionStatus | 'all'>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (!isUnlocked || !activeWallet) {
      navigate('/');
      return;
    }

    loadTransactions();
  }, [isUnlocked, activeWallet, navigate]);

  useEffect(() => {
    applyFilters();
  }, [transactions, searchTerm, filterType, filterStatus]);

  const loadTransactions = async () => {
    setIsLoading(true);
    await getTransactions();
    setIsLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...transactions];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(tx => 
        tx.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.to.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.from.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(tx => tx.type === filterType);
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(tx => tx.status === filterStatus);
    }

    setFilteredTransactions(filtered);
  };

  const getTransactionIcon = (type: TransactionType, status: TransactionStatus) => {
    if (status === 'pending') {
      return <Clock className="w-5 h-5 text-yellow-400" />;
    }
    
    if (status === 'failed') {
      return <XCircle className="w-5 h-5 text-red-400" />;
    }

    if (status === 'confirmed') {
      if (type === 'send') {
        return <TrendingUp className="w-5 h-5 text-red-400 rotate-45" />;
      } else {
        return <TrendingDown className="w-5 h-5 text-green-400 -rotate-45" />;
      }
    }

    return <CheckCircle className="w-5 h-5 text-gray-400" />;
  };

  const getTransactionColor = (type: TransactionType, status: TransactionStatus) => {
    if (status === 'pending') return 'text-yellow-400';
    if (status === 'failed') return 'text-red-400';
    return type === 'send' ? 'text-red-400' : 'text-green-400';
  };

  const getStatusBadgeColor = (status: TransactionStatus) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-500/20 text-green-200 border-green-500/30';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-200 border-yellow-500/30';
      case 'failed':
        return 'bg-red-500/20 text-red-200 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-200 border-gray-500/30';
    }
  };

  const openInExplorer = (hash: string) => {
    const explorerUrl = `${currentNetwork.blockExplorerUrl}/tx/${hash}`;
    window.open(explorerUrl, '_blank');
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterType('all');
    setFilterStatus('all');
    setShowFilters(false);
  };

  if (!isUnlocked || !activeWallet) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all duration-200 mr-3"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-bold text-white">Transaction History</h2>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20 mb-6">
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Search by hash, address..."
              />
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-lg text-white transition-all duration-200 ${
                showFilters ? 'bg-purple-500' : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/10">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as TransactionType | 'all')}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">All Types</option>
                  <option value="send">Send</option>
                  <option value="receive">Receive</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as TransactionStatus | 'all')}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">All Status</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="w-full px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white font-medium transition-all duration-200 border border-white/20"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Transaction List */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-300">Loading transactions...</p>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="p-8 text-center">
              <HistoryIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400 mb-2">
                {transactions.length === 0 ? 'No transactions yet' : 'No transactions match your filters'}
              </p>
              <p className="text-gray-500 text-sm">
                {transactions.length === 0 
                  ? 'Your transaction history will appear here' 
                  : 'Try adjusting your search or filter criteria'
                }
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {filteredTransactions.map((tx, index) => (
                <div
                  key={tx.hash}
                  className="p-4 hover:bg-white/5 transition-all duration-200 cursor-pointer"
                  onClick={() => openInExplorer(tx.hash)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-white/10 rounded-lg">
                        {getTransactionIcon(tx.type, tx.status)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-white font-medium capitalize">
                            {tx.type}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full border ${getStatusBadgeColor(tx.status)}`}>
                            {tx.status}
                          </span>
                        </div>
                        
                        <div className="text-gray-400 text-sm">
                          <div className="flex items-center space-x-2 mb-1">
                            <span>{tx.type === 'send' ? 'To:' : 'From:'}</span>
                            <span className="font-mono">
                              {formatAddress(tx.type === 'send' ? tx.to : tx.from)}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-4 text-xs">
                            <span>{new Date(tx.timestamp).toLocaleString()}</span>
                            <span className="font-mono">{formatAddress(tx.hash)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right flex items-center space-x-2">
                      <div>
                        <p className={`font-medium ${getTransactionColor(tx.type, tx.status)}`}>
                          {tx.type === 'send' ? '-' : '+'}{formatBalance(tx.amount)}
                        </p>
                        <p className="text-gray-500 text-xs">
                          {currentNetwork.symbol}
                        </p>
                      </div>
                      
                      <ExternalLink className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Stats */}
        {filteredTransactions.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">
                  {filteredTransactions.length}
                </div>
                <div className="text-gray-300 text-sm">Total Transactions</div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400 mb-1">
                  {filteredTransactions.filter(tx => tx.type === 'receive').length}
                </div>
                <div className="text-gray-300 text-sm">Received</div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-400 mb-1">
                  {filteredTransactions.filter(tx => tx.type === 'send').length}
                </div>
                <div className="text-gray-300 text-sm">Sent</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;