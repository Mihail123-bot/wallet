import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, QrCode, Share2, CheckCircle, ChevronDown } from 'lucide-react';
import QRCode from 'qrcode';
import { useWalletStore } from '../store/walletStore';
import { formatAddress } from '../utils';

// Network configuration with addresses and supported tokens
const NETWORKS = {
  Ethereum: {
    name: 'Ethereum',
    address: '0x756a7F22a6ef4db905cae2Ab4DB77727f1473F99',
    supportedTokens: ['ETH', 'USDT'],
    color: '#627EEA'
  },
  Solana: {
    name: 'Solana',
    address: 'J86YuiDBb1xitfx4ynCXFJBzxpBtAnKz6gXmcrEB4PVJ',
    supportedTokens: ['USDC'],
    color: '#9945FF'
  }
};

const Receive: React.FC = () => {
  const navigate = useNavigate();
  const { isUnlocked, activeWallet, currentNetwork } = useWalletStore();
  
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [amount, setAmount] = useState('');
  const [showQR, setShowQR] = useState(true);
  const [selectedNetwork, setSelectedNetwork] = useState<keyof typeof NETWORKS>('Ethereum');
  const [showNetworkDropdown, setShowNetworkDropdown] = useState(false);

  useEffect(() => {
    if (!isUnlocked || !activeWallet) {
      navigate('/');
      return;
    }

    generateQRCode();
  }, [isUnlocked, activeWallet, navigate, amount, selectedNetwork]);

  const getCurrentAddress = () => {
    return NETWORKS[selectedNetwork].address;
  };

  const generateQRCode = async () => {
    const currentAddress = getCurrentAddress();

    try {
      let qrData = currentAddress;
      
      // If amount is specified, create a payment request URI
      if (amount && parseFloat(amount) > 0) {
        if (selectedNetwork === 'Solana') {
          // For Solana addresses, use a different format
          qrData = `solana:${currentAddress}?amount=${parseFloat(amount)}`;
        } else {
          // For Ethereum addresses
          qrData = `ethereum:${currentAddress}?value=${parseFloat(amount) * 1e18}`;
        }
      }

      const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      
      setQrCodeUrl(qrCodeDataUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const handleCopyAddress = async () => {
    const currentAddress = getCurrentAddress();
    if (currentAddress) {
      await navigator.clipboard.writeText(currentAddress);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    }
  };

  const handleShare = async () => {
    const currentAddress = getCurrentAddress();
    if (!currentAddress) return;

    const shareData = {
      title: `My ${NETWORKS[selectedNetwork].name} Address`,
      text: `Send crypto to this ${NETWORKS[selectedNetwork].name} address:`,
      url: currentAddress
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        // Fallback to copying
        handleCopyAddress();
      }
    } else {
      // Fallback to copying
      handleCopyAddress();
    }
  };

  if (!isUnlocked || !activeWallet) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <div className="flex items-center mb-6">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all duration-200 mr-3"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-white">Receive Crypto</h2>
          </div>

          <div className="space-y-6">
            {/* Network Selector */}
            <div>
              <label className="block text-sm font-medium text-white mb-3">
                Select Network
              </label>
              <div className="relative">
                <button
                  onClick={() => setShowNetworkDropdown(!showNetworkDropdown)}
                  className="w-full px-4 py-4 bg-white/15 border-2 border-white/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 hover:bg-white/20 transition-all duration-200 flex items-center justify-between shadow-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: NETWORKS[selectedNetwork].color }}></div>
                    <div className="text-left">
                      <div className="font-semibold text-lg">{NETWORKS[selectedNetwork].name}</div>
                      <div className="text-sm text-gray-300">Supports: {NETWORKS[selectedNetwork].supportedTokens.join(', ')}</div>
                    </div>
                  </div>
                  <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${showNetworkDropdown ? 'rotate-180' : ''}`} />
                </button>
                
                {showNetworkDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white/20 backdrop-blur-xl border-2 border-white/30 rounded-xl overflow-hidden z-20 shadow-2xl">
                    {Object.entries(NETWORKS).map(([key, network]) => (
                      <button
                        key={key}
                        onClick={() => {
                          setSelectedNetwork(key as keyof typeof NETWORKS);
                          setShowNetworkDropdown(false);
                        }}
                        className={`w-full px-4 py-4 text-left hover:bg-white/20 transition-all duration-200 flex items-center justify-between text-white border-b border-white/10 last:border-b-0 ${
                          selectedNetwork === key ? 'bg-white/15' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: network.color }}></div>
                          <div>
                            <div className="font-semibold text-base">{network.name}</div>
                            <div className="text-sm text-gray-300">Supports: {network.supportedTokens.join(', ')}</div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Network Info */}
            <div className="text-center">
              <div className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full text-white text-sm font-medium mb-4">
                {NETWORKS[selectedNetwork].name} Network
              </div>
            </div>

            {/* Amount Input (Optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Request Amount (Optional)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 pr-20"
                  placeholder="0.0"
                  step="0.000001"
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                  {NETWORKS[selectedNetwork].supportedTokens[0]}
                </span>
              </div>
              <p className="text-gray-400 text-xs mt-1">
                Adding an amount will create a payment request QR code
              </p>
            </div>

            {/* Toggle QR/Address View */}
            <div className="flex bg-white/10 rounded-lg p-1">
              <button
                onClick={() => setShowQR(true)}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                  showQR
                    ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                QR Code
              </button>
              <button
                onClick={() => setShowQR(false)}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                  !showQR
                    ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                Address
              </button>
            </div>

            {showQR ? (
              /* QR Code View */
              <div className="text-center">
                <div className="bg-white p-4 rounded-2xl inline-block mb-4">
                  {qrCodeUrl ? (
                    <img src={qrCodeUrl} alt="QR Code" className="w-64 h-64" />
                  ) : (
                    <div className="w-64 h-64 flex items-center justify-center">
                      <QrCode className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                </div>
                <p className="text-gray-300 text-sm">
                  Scan this QR code to send crypto to your {NETWORKS[selectedNetwork].name} wallet
                </p>
              </div>
            ) : (
              /* Address View */
              <div className="text-center">
                <div className="bg-white/5 rounded-2xl p-6 mb-4">
                  <div className="text-gray-300 text-sm mb-2">Your {NETWORKS[selectedNetwork].name} Address</div>
                  <div className="text-white font-mono text-lg break-all leading-relaxed">
                    {getCurrentAddress()}
                  </div>
                </div>
              </div>
            )}

            {/* Address Display (Always visible) */}
            <div className="bg-white/5 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-gray-300 text-xs mb-1">{NETWORKS[selectedNetwork].name} Address</div>
                  <div className="text-white font-mono text-sm">
                    {formatAddress(getCurrentAddress())}
                  </div>
                </div>
                <button
                  onClick={handleCopyAddress}
                  className="ml-3 p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all duration-200"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>

            {copiedAddress && (
              <div className="p-3 bg-green-500/20 border border-green-500/30 rounded-xl flex items-center">
                <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
                <span className="text-green-200 text-sm">Address copied to clipboard!</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleCopyAddress}
                className="flex items-center justify-center px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all duration-200 border border-white/20"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy Address
              </button>

              <button
                onClick={handleShare}
                className="flex items-center justify-center px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl text-white font-medium transition-all duration-200"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </button>
            </div>

            {/* Security Warning */}
            <div className="p-4 bg-blue-500/20 rounded-xl border border-blue-500/30">
              <div className="text-sm text-blue-100">
                <p className="font-medium mb-1">Security Tips:</p>
                <ul className="text-xs space-y-1 text-blue-200">
                  <li>• Only share this address with trusted senders</li>
                  <li>• Verify the network matches the sender's network</li>
                  <li>• Double-check the address before sharing</li>
                  <li>• This address only works for {NETWORKS[selectedNetwork].name} network</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Receive;