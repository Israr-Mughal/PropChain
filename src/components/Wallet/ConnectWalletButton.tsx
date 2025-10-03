import React, { useState } from 'react';
import { Wallet, CheckCircle, AlertCircle, Loader2, ChevronDown } from 'lucide-react';
import { useWallet } from '../../contexts/WalletContext';
import { WalletConnectModal } from './WalletConnectModal';
import { formatWalletAddress } from '../../utils/wallet';

interface ConnectWalletButtonProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'outline';
  showDropdown?: boolean;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export const ConnectWalletButton: React.FC<ConnectWalletButtonProps> = ({
  className = '',
  size = 'md',
  variant = 'primary',
  showDropdown = false,
  onConnect,
  onDisconnect,
}) => {
  const { walletState, disconnectWallet } = useWallet();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm font-medium',
    md: 'px-4 py-2 text-sm font-medium',
    lg: 'px-8 py-4 text-lg font-semibold',
  };

  const variantClasses = {
    primary: walletState.isConnected
      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
      : 'bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white shadow-xl hover:shadow-2xl',
    secondary: walletState.isConnected
      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      : 'bg-gray-600 text-white hover:bg-gray-700',
    outline: walletState.isConnected
      ? 'border-2 border-emerald-500 text-emerald-600 hover:bg-emerald-50'
      : 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50',
  };

  const handleClick = () => {
    if (walletState.isConnected) {
      if (showDropdown) {
        setIsDropdownOpen(!isDropdownOpen);
      } else {
        disconnectWallet();
        onDisconnect?.();
      }
    } else {
      setIsModalOpen(true);
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    setIsDropdownOpen(false);
    onDisconnect?.();
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    if (walletState.isConnected) {
      onConnect?.();
    }
  };

  const getButtonContent = () => {
    if (walletState.isConnecting) {
      return (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="hidden sm:block">Connecting...</span>
        </>
      );
    }

    if (walletState.isConnected && walletState.account) {
      return (
        <>
          <CheckCircle className="w-4 h-4" />
          <span className="hidden sm:block">
            {formatWalletAddress(walletState.account.address)}
          </span>
          {showDropdown && (
            <ChevronDown 
              className={`w-4 h-4 transition-transform ${
                isDropdownOpen ? 'rotate-180' : ''
              }`} 
            />
          )}
        </>
      );
    }

    return (
      <>
        <Wallet className="w-4 h-4" />
        <span className="hidden sm:block">Connect Wallet</span>
      </>
    );
  };

  return (
    <div className="relative">
      <button
        onClick={handleClick}
        disabled={walletState.isConnecting}
        className={`
          flex items-center space-x-2 rounded-lg transition-all duration-300 
          transform hover:scale-105 disabled:transform-none disabled:opacity-70
          ${sizeClasses[size]}
          ${variantClasses[variant]}
          ${className}
        `}
      >
        {getButtonContent()}
      </button>

      {walletState.error && (
        <div className="absolute -top-1 -right-1">
          <AlertCircle className="w-4 h-4 text-red-500" />
        </div>
      )}

      {showDropdown && isDropdownOpen && walletState.isConnected && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-white/95 backdrop-blur-sm rounded-xl shadow-xl border border-white/20 py-2 z-10">
          {/* Account Info */}
          {walletState.account && (
            <div className="px-4 py-3 border-b border-gray-100">
              <div className="text-sm font-medium text-gray-900 mb-1">
                Connected Account
              </div>
              <div className="text-xs text-gray-600 font-mono break-all">
                {walletState.account.address}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Chain ID: {walletState.account.chainId}
              </div>
            </div>
          )}

          <div className="py-2">
            <button
              onClick={() => {
                setIsDropdownOpen(false);
                setIsModalOpen(true);
              }}
              className="w-full px-4 py-2 text-left text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center space-x-2 transition-colors duration-200"
            >
              <Wallet className="w-4 h-4" />
              <span>Switch Wallet</span>
            </button>
            
            <button
              onClick={handleDisconnect}
              className="w-full px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 flex items-center space-x-2 transition-colors duration-200"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Disconnect</span>
            </button>
          </div>
        </div>
      )}

      <WalletConnectModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
      />

      {isDropdownOpen && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setIsDropdownOpen(false)}
        />
      )}
    </div>
  );
};

export const ConnectWalletButtonPrimary: React.FC<Omit<ConnectWalletButtonProps, 'variant'>> = (props) => (
  <ConnectWalletButton {...props} variant="primary" />
);

export const ConnectWalletButtonSecondary: React.FC<Omit<ConnectWalletButtonProps, 'variant'>> = (props) => (
  <ConnectWalletButton {...props} variant="secondary" />
);

export const ConnectWalletButtonOutline: React.FC<Omit<ConnectWalletButtonProps, 'variant'>> = (props) => (
  <ConnectWalletButton {...props} variant="outline" />
);

export const ConnectWalletButtonWithDropdown: React.FC<Omit<ConnectWalletButtonProps, 'showDropdown'>> = (props) => (
  <ConnectWalletButton {...props} showDropdown={true} />
);
