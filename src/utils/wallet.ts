import { 
  WindowWithEthereum, 
  WalletAccount, 
  WalletError, 
  WalletConnectionError,
  CheckWalletInstallationResult,
  FormatAddressOptions
} from '../types/wallet';

export const checkMetaMaskInstallation = (): CheckWalletInstallationResult => {
  if (typeof window === 'undefined') {
    return { isInstalled: false };
  }

  const ethereum = (window as WindowWithEthereum).ethereum;
  
  if (!ethereum) {
    return { isInstalled: false };
  }

  // Check if it's actually MetaMask (not just any ethereum provider)
  if (!ethereum.isMetaMask) {
    return { isInstalled: false };
  }

  return { 
    isInstalled: true, 
    provider: ethereum 
  };
};

/**
 * Connect to MetaMask and return account information
 */
export const connectMetaMask = async (): Promise<WalletAccount> => {
  const { isInstalled, provider } = checkMetaMaskInstallation();

  if (!isInstalled || !provider) {
    throw createWalletError(WalletError.NOT_INSTALLED, 'MetaMask is not installed');
  }

  try {
    const accounts = await provider.request({ 
      method: 'eth_requestAccounts' 
    });

    if (!accounts || accounts.length === 0) {
      throw createWalletError(WalletError.USER_REJECTED, 'No accounts found');
    }

    const chainId = await provider.request({ 
      method: 'eth_chainId' 
    });

    return {
      address: accounts[0],
      chainId: chainId
    };
  } catch (error: unknown) {
    // Handle specific MetaMask errors
    if (error && typeof error === 'object' && 'code' in error) {
      const errorCode = (error as { code: number }).code;
      if (errorCode === 4001) {
        throw createWalletError(WalletError.USER_REJECTED, 'User rejected the connection request');
      }
      
      if (errorCode === -32002) {
        throw createWalletError(WalletError.ALREADY_PROCESSING, 'Connection request already pending');
      }

      if (errorCode === 'NETWORK_ERROR') {
        throw createWalletError(WalletError.NETWORK_ERROR, 'Network error occurred');
      }
    }

    // Generic error
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    throw createWalletError(WalletError.UNKNOWN_ERROR, errorMessage);
  }
};

export const getCurrentAccount = async (): Promise<WalletAccount | null> => {
  const { isInstalled, provider } = checkMetaMaskInstallation();

  if (!isInstalled || !provider) {
    return null;
  }

  try {
    const accounts = await provider.request({ 
      method: 'eth_accounts' 
    });

    if (!accounts || accounts.length === 0) {
      return null;
    }

    const chainId = await provider.request({ 
      method: 'eth_chainId' 
    });

    return {
      address: accounts[0],
      chainId: chainId
    };
  } catch (error) {
    console.error('Error getting current account:', error);
    return null;
  }
};

export const formatWalletAddress = (
  address: string, 
  options: FormatAddressOptions = {}
): string => {
  const {
    startChars = 6,
    endChars = 4,
    separator = '...'
  } = options;

  if (!address || address.length < startChars + endChars) {
    return address;
  }

  const start = address.slice(0, startChars);
  const end = address.slice(-endChars);
  
  return `${start}${separator}${end}`;
};

export const isValidEthereumAddress = (address: string): boolean => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

export const createWalletError = (
  type: WalletError, 
  message: string
): WalletConnectionError => {
  return { type, message };
};

export const getErrorMessage = (error: WalletConnectionError): string => {
  switch (error.type) {
    case WalletError.NOT_INSTALLED:
      return 'MetaMask is not installed. Please install MetaMask to continue.';
    case WalletError.USER_REJECTED:
      return 'Connection was rejected. Please try again and approve the connection.';
    case WalletError.ALREADY_PROCESSING:
      return 'A connection request is already pending. Please check MetaMask.';
    case WalletError.NETWORK_ERROR:
      return 'Network error occurred. Please check your internet connection.';
    case WalletError.UNKNOWN_ERROR:
    default:
      return error.message || 'An unexpected error occurred.';
  }
};

export const getMetaMaskInstallUrl = (): string => {
  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  
  if (userAgent.includes('Chrome') || userAgent.includes('Edg') || userAgent.includes('OPR')) {
    return 'https://chrome.google.com/webstore/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn';
  }
  
  if (userAgent.includes('Firefox')) {
    return 'https://addons.mozilla.org/en-US/firefox/addon/ether-metamask/';
  }
  
  return 'https://chrome.google.com/webstore/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn';
};

export const onAccountsChanged = (
  callback: (accounts: string[]) => void
): (() => void) => {
  const { isInstalled, provider } = checkMetaMaskInstallation();
  
  if (!isInstalled || !provider) {
    return () => {};
  }

  const handleAccountsChanged = (accounts: string[]) => {
    callback(accounts);
  };

  provider.on('accountsChanged', handleAccountsChanged);

  return () => {
    provider.removeListener('accountsChanged', handleAccountsChanged);
  };
};

export const onChainChanged = (
  callback: (chainId: string) => void
): (() => void) => {
  const { isInstalled, provider } = checkMetaMaskInstallation();
  
  if (!isInstalled || !provider) {
    return () => {};
  }

  const handleChainChanged = (chainId: string) => {
    callback(chainId);
  };

  provider.on('chainChanged', handleChainChanged);

  return () => {
    provider.removeListener('chainChanged', handleChainChanged);
  };
};
