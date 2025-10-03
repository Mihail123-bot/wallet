import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, Plus, Download, Shield, Eye, EyeOff } from 'lucide-react';
import { useWalletStore } from '../store/walletStore';
import type { WalletImportMethod } from '../types';

const Welcome: React.FC = () => {
  const navigate = useNavigate();
  const { createWallet, importWallet } = useWalletStore();
  
  const [currentStep, setCurrentStep] = useState<'main' | 'create' | 'import'>('main');
  const [importMethod, setImportMethod] = useState<WalletImportMethod>('mnemonic');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [generatedMnemonic, setGeneratedMnemonic] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [mnemonicConfirmed, setMnemonicConfirmed] = useState(false);

  const handleCreateWallet = async () => {
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const result = await createWallet(password);
      if (result.success) {
        setGeneratedMnemonic(result.mnemonic);
        setMnemonicConfirmed(false);
      } else {
        setError('Failed to create wallet');
      }
    } catch (err) {
      setError('Failed to create wallet');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportWallet = async () => {
    console.log('HandleImportWallet called with method:', importMethod);
    
    // Only require password for mnemonic import, not for private key
    if (importMethod === 'mnemonic') {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      
      if (password.length < 8) {
        setError('Password must be at least 8 characters long');
        return;
      }
    }

    const importData = importMethod === 'mnemonic' ? mnemonic.trim() : privateKey.trim();
    console.log('Import data:', { importData: importData.substring(0, 10) + '...', method: importMethod });
    
    if (!importData) {
      setError(`Please enter your ${importMethod === 'mnemonic' ? 'seed phrase' : 'private key'}`);
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      console.log('Calling importWallet with:', {
        method: importMethod,
        hasPassword: importMethod === 'mnemonic' ? !!password : false
      });
      
      const result = await importWallet({
        [importMethod]: importData,
        password: importMethod === 'mnemonic' ? password : undefined
      });
      
      console.log('ImportWallet result in Welcome:', result);
      
      if (result.success) {
        console.log('Import successful, navigating to dashboard');
        navigate('/dashboard');
      } else {
        console.log('Import failed:', result.error);
        setError(result.error || 'Failed to import wallet');
      }
    } catch (err) {
      console.error('Import wallet error in Welcome:', err);
      setError('Failed to import wallet');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMnemonicConfirmed = () => {
    setMnemonicConfirmed(true);
    navigate('/dashboard');
  };

  const renderMainScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full mb-4">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">CryptoVault Pro</h1>
          <p className="text-gray-300">Secure Multi-Chain Crypto Wallet</p>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <div className="space-y-4">
            <button
              onClick={() => setCurrentStep('create')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white font-medium transition-all duration-200 transform hover:scale-105"
            >
              <div className="flex items-center">
                <Plus className="w-5 h-5 mr-3" />
                <span>Create New Wallet</span>
              </div>
            </button>

            <button
              onClick={() => setCurrentStep('import')}
              className="w-full flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all duration-200 border border-white/20"
            >
              <div className="flex items-center">
                <Download className="w-5 h-5 mr-3" />
                <span>Import Existing Wallet</span>
              </div>
            </button>
          </div>

          <div className="mt-6 p-4 bg-yellow-500/20 rounded-xl border border-yellow-500/30">
            <div className="flex items-start">
              <Shield className="w-5 h-5 text-yellow-400 mr-3 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-100">
                <p className="font-medium mb-1">Security Notice</p>
                <p>Never share your seed phrase or private keys. Store them securely offline.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCreateWallet = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Create New Wallet</h2>
            <p className="text-gray-300">Set up your secure wallet</p>
          </div>

          {!generatedMnemonic ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter a strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Confirm your password"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-200 text-sm">
                  {error}
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => setCurrentStep('main')}
                  className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all duration-200 border border-white/20"
                >
                  Back
                </button>
                <button
                  onClick={handleCreateWallet}
                  disabled={isLoading}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white font-medium transition-all duration-200 disabled:opacity-50"
                >
                  {isLoading ? 'Creating...' : 'Create Wallet'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-yellow-500/20 rounded-xl border border-yellow-500/30">
                <div className="flex items-start">
                  <Shield className="w-5 h-5 text-yellow-400 mr-3 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-yellow-100">
                    <p className="font-medium mb-1">Important!</p>
                    <p>Write down your seed phrase and store it safely. You'll need it to recover your wallet.</p>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Your Seed Phrase
                  </label>
                  <button
                    onClick={() => setShowMnemonic(!showMnemonic)}
                    className="text-purple-400 hover:text-purple-300 text-sm"
                  >
                    {showMnemonic ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="p-4 bg-white/10 border border-white/20 rounded-xl">
                  {showMnemonic ? (
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      {generatedMnemonic.split(' ').map((word, index) => (
                        <div key={index} className="flex items-center">
                          <span className="text-gray-400 mr-2">{index + 1}.</span>
                          <span className="text-white">{word}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Eye className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-400">Click "Show" to reveal your seed phrase</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="confirmed"
                  checked={mnemonicConfirmed}
                  onChange={(e) => setMnemonicConfirmed(e.target.checked)}
                  className="w-4 h-4 text-purple-500 bg-white/10 border-white/20 rounded focus:ring-purple-500"
                />
                <label htmlFor="confirmed" className="text-sm text-gray-300">
                  I have safely stored my seed phrase
                </label>
              </div>

              <button
                onClick={handleMnemonicConfirmed}
                disabled={!mnemonicConfirmed}
                className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white font-medium transition-all duration-200 disabled:opacity-50"
              >
                Continue to Wallet
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderImportWallet = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Import Wallet</h2>
            <p className="text-gray-300">Restore your existing wallet</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Import Method
              </label>
              <div className="flex space-x-2">
                <button
                  onClick={() => setImportMethod('mnemonic')}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    importMethod === 'mnemonic'
                      ? 'bg-purple-500 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  Seed Phrase
                </button>
                <button
                  onClick={() => setImportMethod('privateKey')}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    importMethod === 'privateKey'
                      ? 'bg-purple-500 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  Private Key
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {importMethod === 'mnemonic' ? 'Seed Phrase' : 'Private Key'}
              </label>
              {importMethod === 'mnemonic' ? (
                <textarea
                  value={mnemonic}
                  onChange={(e) => setMnemonic(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  placeholder="Enter your 12 or 24 word seed phrase"
                />
              ) : (
                <input
                  type="password"
                  value={privateKey}
                  onChange={(e) => setPrivateKey(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter your private key"
                />
              )}
            </div>

            {importMethod === 'mnemonic' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Create a password for this wallet"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Confirm your password"
                  />
                </div>
              </>
            )}

            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-200 text-sm">
                {error}
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={() => setCurrentStep('main')}
                className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all duration-200 border border-white/20"
              >
                Back
              </button>
              <button
                onClick={handleImportWallet}
                disabled={isLoading}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white font-medium transition-all duration-200 disabled:opacity-50"
              >
                {isLoading ? 'Importing...' : 'Import Wallet'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  switch (currentStep) {
    case 'create':
      return renderCreateWallet();
    case 'import':
      return renderImportWallet();
    default:
      return renderMainScreen();
  }
};

export default Welcome;