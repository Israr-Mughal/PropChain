import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, ExternalLink, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { useWallet } from '../../contexts/WalletContext';
import { checkMetaMaskInstallation, getMetaMaskInstallUrl, formatWalletAddress } from '../../utils/wallet';
import { WalletOption } from '../../types/wallet';

interface WalletConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WalletConnectModal: React.FC<WalletConnectModalProps> = ({ isOpen, onClose }) => {
  const { walletState, connectWallet, clearError } = useWallet();
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);

  const handleClose = useCallback(() => {
    clearError();
    setSelectedWallet(null);
    onClose();
  }, [clearError, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          handleClose();
        }
      };
      
      document.addEventListener('keydown', handleKeyDown);
      
      return () => {
        document.body.style.overflow = 'unset';
        document.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleClose]);

  const walletOptions: WalletOption[] = [
    {
      id: 'metamask',
      name: 'MetaMask',
      icon: '🦊',
      description: 'Connect using MetaMask browser extension',
      isInstalled: checkMetaMaskInstallation().isInstalled,
      installUrl: getMetaMaskInstallUrl(),
    },
  ];

  const handleWalletSelect = async (walletId: string) => {
    setSelectedWallet(walletId);
    clearError();

    try {
      if (walletId === 'metamask') {
        await connectWallet();
        setTimeout(() => {
          onClose();
        }, 1000);
      }
    } catch (error) {
      console.error('Wallet connection failed:', error);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      e.preventDefault();
      e.stopPropagation();
      handleClose();
    }
  };

  const handleModalContentClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleInstallMetaMask = () => {
    try {
      const installUrl = getMetaMaskInstallUrl();
      console.log('Opening MetaMask install URL:', installUrl);
      
      const newWindow = window.open(installUrl, '_blank', 'noopener,noreferrer');
      
      if (!newWindow) {
        console.warn('Popup blocked, falling back to direct navigation');
        window.location.href = installUrl;
      }
    } catch (error) {
      console.error('Error opening MetaMask install URL:', error);
      window.location.href = getMetaMaskInstallUrl();
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300"
      onClick={handleOverlayClick}
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0,
        zIndex: 9999
      }}
    >
      <div 
        className="bg-white/95 backdrop-blur-sm rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-hidden transform transition-all duration-300 ease-out animate-in zoom-in-95 duration-300 border border-white/20"
        style={{ 
          position: 'relative',
          margin: 'auto',
          maxWidth: '28rem',
          width: '100%'
        }}
        onClick={handleModalContentClick}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">
            {walletState.isConnected ? 'Wallet Connected' : 'Connect Wallet'}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {walletState.isConnected && walletState.account ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Successfully Connected!
              </h3>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="text-sm text-gray-600 mb-1">Connected Address:</div>
                <div className="font-mono text-sm text-gray-900 break-all">
                  {walletState.account.address}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Formatted: {formatWalletAddress(walletState.account.address)}
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <div className="text-sm text-gray-600 mb-1">Chain ID:</div>
                <div className="font-mono text-sm text-gray-900">
                  {walletState.account.chainId}
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              >
                Continue
              </button>
            </div>
          ) : (
            <div>
              <p className="text-gray-600 mb-6 text-center">
                Choose a wallet to connect to your account
              </p>

              <div className="space-y-3 mb-6">
                {walletOptions.map((wallet) => (
                  <button
                    key={wallet.id}
                    onClick={() => handleWalletSelect(wallet.id)}
                    disabled={walletState.isConnecting || !wallet.isInstalled}
                    className={`w-full p-4 border-2 rounded-xl transition-all duration-300 ${
                      walletState.isConnecting && selectedWallet === wallet.id
                        ? 'border-blue-500 bg-blue-50'
                        : wallet.isInstalled
                        ? 'border-gray-200 hover:border-blue-500 hover:bg-blue-50'
                        : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="text-2xl">{wallet.icon}</div>
                      <div className="flex-1 text-left">
                        <div className="font-semibold text-gray-900">{wallet.name}</div>
                        <div className="text-sm font-medium text-gray-600">{wallet.description}</div>
                        {!wallet.isInstalled && (
                          <div className="text-xs font-medium text-red-600 mt-1">
                            Not installed
                          </div>
                        )}
                      </div>
                      <div className="flex items-center">
                        {walletState.isConnecting && selectedWallet === wallet.id ? (
                          <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                        ) : wallet.isInstalled ? (
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                        ) : (
                          <ExternalLink className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {walletState.error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-red-800">Connection Failed</div>
                      <div className="text-sm text-red-700 mt-1">{walletState.error}</div>
                    </div>
                  </div>
                </div>
              )}

              {!walletOptions[0].isInstalled && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <div className="text-2xl">🦊</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-blue-800 mb-2">
                        Install MetaMask
                      </div>
                      <div className="text-sm text-blue-700 mb-3">
                        MetaMask is not installed. Click below to install it and continue.
                      </div>
                      <button
                        onClick={handleInstallMetaMask}
                        className="inline-flex items-center space-x-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-all duration-300 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-xl border border-blue-200 hover:border-blue-300 transform hover:scale-105"
                      >
                        <span>Install MetaMask</span>
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500 text-center">
                  By connecting a wallet, you agree to our{' '}
                  <a href="#" className="text-blue-600 hover:text-blue-700">
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a href="#" className="text-blue-600 hover:text-blue-700">
                    Privacy Policy
                  </a>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
