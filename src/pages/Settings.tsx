import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Settings as SettingsIcon, 
  Shield, 
  Key, 
  Trash2, 
  Download, 
  Eye, 
  EyeOff,
  AlertTriangle,
  CheckCircle,
  Lock
} from 'lucide-react';
import { useWalletStore } from '../store/walletStore';
import { formatAddress } from '../utils';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { 
    isUnlocked, 
    activeWallet, 
    currentNetwork, 
    lockWallet,
    removeWallet,
    updateSettings,
    settings,
    currentWallet
  } = useWalletStore();

  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [showSeedPhrase, setShowSeedPhrase] = useState(false);
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportType, setExportType] = useState<'privateKey' | 'seedPhrase'>('privateKey');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isUnlocked || !activeWallet) {
      navigate('/');
      return;
    }
  }, [isUnlocked, activeWallet, navigate]);

  const handleExportWallet = async () => {
    if (!password) {
      setError('Please enter your password');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // In a real implementation, you would verify the password and decrypt the wallet
      // For this demo, we'll simulate the process
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (exportType === 'privateKey') {
        setShowPrivateKey(true);
      } else {
        setShowSeedPhrase(true);
      }
      
      setShowExportModal(false);
      setPassword('');
      setSuccess('Wallet exported successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Invalid password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!password || !newPassword || !confirmPassword) {
      setError('Please fill in all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // In a real implementation, you would verify the old password and update it
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setShowChangePassword(false);
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Password changed successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteWallet = async () => {
    if (!password) {
      setError('Please enter your password to confirm deletion');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      if (currentWallet) {
        removeWallet(currentWallet.address);
        navigate('/');
      } else {
        setError('No wallet found to delete');
      }
    } catch (err) {
      setError('Failed to delete wallet');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSettingChange = (key: string, value: any) => {
    updateSettings({ [key]: value });
  };

  if (!isUnlocked || !activeWallet) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all duration-200 mr-3"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-bold text-white">Settings</h2>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-xl flex items-center">
            <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
            <span className="text-green-200">{success}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-400 mr-3" />
            <span className="text-red-200">{error}</span>
          </div>
        )}

        <div className="space-y-6">
          {/* Wallet Information */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              Wallet Information
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Wallet Address
                </label>
                <div className="p-3 bg-white/5 rounded-lg font-mono text-white text-sm break-all">
                  {activeWallet.address}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Current Network
                </label>
                <div className="p-3 bg-white/5 rounded-lg text-white text-sm">
                  {currentNetwork.name} ({currentNetwork.symbol})
                </div>
              </div>
            </div>
          </div>

          {/* Security Settings */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Key className="w-5 h-5 mr-2" />
              Security
            </h3>
            
            <div className="space-y-4">
              <button
                onClick={() => setShowExportModal(true)}
                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-all duration-200"
              >
                <div className="flex items-center">
                  <Download className="w-5 h-5 mr-3" />
                  <span>Export Wallet</span>
                </div>
                <span className="text-gray-400">→</span>
              </button>

              <button
                onClick={() => setShowChangePassword(true)}
                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-all duration-200"
              >
                <div className="flex items-center">
                  <Lock className="w-5 h-5 mr-3" />
                  <span>Change Password</span>
                </div>
                <span className="text-gray-400">→</span>
              </button>

              <button
                onClick={lockWallet}
                className="w-full flex items-center justify-between p-4 bg-yellow-500/20 hover:bg-yellow-500/30 rounded-xl text-yellow-200 transition-all duration-200 border border-yellow-500/30"
              >
                <div className="flex items-center">
                  <Lock className="w-5 h-5 mr-3" />
                  <span>Lock Wallet</span>
                </div>
                <span className="text-yellow-400">→</span>
              </button>
            </div>
          </div>

          {/* App Settings */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <SettingsIcon className="w-5 h-5 mr-2" />
              Preferences
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white font-medium">Auto-lock Timer</div>
                  <div className="text-gray-400 text-sm">Automatically lock wallet after inactivity</div>
                </div>
                <select
                  value={settings.autoLockTimeout}
                  onChange={(e) => handleSettingChange('autoLockTimeout', parseInt(e.target.value))}
                  className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value={5}>5 minutes</option>
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white font-medium">Show Balance</div>
                  <div className="text-gray-400 text-sm">Display balance on dashboard</div>
                </div>
                <button
                  onClick={() => handleSettingChange('showBalance', !settings.showBalance)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.showBalance ? 'bg-purple-500' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.showBalance ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-red-500/10 backdrop-blur-lg rounded-2xl p-6 border border-red-500/30">
            <h3 className="text-lg font-semibold text-red-200 mb-4 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              Danger Zone
            </h3>
            
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full flex items-center justify-center p-4 bg-red-500/20 hover:bg-red-500/30 rounded-xl text-red-200 font-medium transition-all duration-200 border border-red-500/30"
            >
              <Trash2 className="w-5 h-5 mr-2" />
              Delete Wallet
            </button>
          </div>
        </div>

        {/* Export Modal */}
        {showExportModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 rounded-2xl p-6 max-w-md w-full border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4">Export Wallet</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Export Type
                  </label>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setExportType('privateKey')}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        exportType === 'privateKey'
                          ? 'bg-purple-500 text-white'
                          : 'bg-white/10 text-gray-300 hover:bg-white/20'
                      }`}
                    >
                      Private Key
                    </button>
                    <button
                      onClick={() => setExportType('seedPhrase')}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        exportType === 'seedPhrase'
                          ? 'bg-purple-500 text-white'
                          : 'bg-white/10 text-gray-300 hover:bg-white/20'
                      }`}
                    >
                      Seed Phrase
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter your password"
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowExportModal(false);
                      setPassword('');
                      setError('');
                    }}
                    className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all duration-200 border border-white/20"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleExportWallet}
                    disabled={isLoading}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    {isLoading ? 'Exporting...' : 'Export'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Change Password Modal */}
        {showChangePassword && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 rounded-2xl p-6 max-w-md w-full border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4">Change Password</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter current password"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter new password"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Confirm new password"
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowChangePassword(false);
                      setPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                      setError('');
                    }}
                    className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all duration-200 border border-white/20"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleChangePassword}
                    disabled={isLoading}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    {isLoading ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 rounded-2xl p-6 max-w-md w-full border border-red-500/30">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Delete Wallet</h3>
                <p className="text-gray-300">This action cannot be undone. Make sure you have backed up your wallet.</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Enter your password to confirm
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="Enter your password"
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setPassword('');
                      setError('');
                    }}
                    className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all duration-200 border border-white/20"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteWallet}
                    disabled={isLoading}
                    className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 rounded-xl text-white font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    {isLoading ? 'Deleting...' : 'Delete Wallet'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;