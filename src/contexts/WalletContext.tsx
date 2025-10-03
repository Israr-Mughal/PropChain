import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { WalletContextType, WalletState, WalletAccount } from '../types/wallet';
import { 
  connectMetaMask, 
  getCurrentAccount, 
  onAccountsChanged, 
  onChainChanged
} from '../utils/wallet';
import { WalletError } from '../types/wallet';

// Get initial state from localStorage
const getInitialState = (): WalletState => {
  const wasManuallyDisconnected = localStorage.getItem('wallet_manually_disconnected') === 'true';
  
  return {
    account: null,
    isConnected: false,
    isConnecting: false,
    error: null,
    wasManuallyDisconnected,
  };
};

const initialState = getInitialState();

type WalletAction =
  | { type: 'SET_CONNECTING'; payload: boolean }
  | { type: 'SET_ACCOUNT'; payload: WalletAccount | null }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' }
  | { type: 'DISCONNECT' }
  | { type: 'SET_MANUAL_DISCONNECT'; payload: boolean };

const walletReducer = (state: WalletState, action: WalletAction): WalletState => {
  switch (action.type) {
    case 'SET_CONNECTING':
      return {
        ...state,
        isConnecting: action.payload,
        error: action.payload ? null : state.error, // Clear error when starting connection
      };
    
    case 'SET_ACCOUNT': {
      const newState = {
        ...state,
        account: action.payload,
        isConnected: !!action.payload,
        isConnecting: false,
        error: null,
        wasManuallyDisconnected: false, 
      };
      
      if (action.payload) {
        localStorage.removeItem('wallet_manually_disconnected');
      }
      
      return newState;
    }
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isConnecting: false,
      };
    
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    
    case 'DISCONNECT':
      localStorage.setItem('wallet_manually_disconnected', 'true');
      
      return {
        ...state,
        account: null,
        isConnected: false,
        isConnecting: false,
        error: null,
        wasManuallyDisconnected: true, 
      };
    
    case 'SET_MANUAL_DISCONNECT':
      return {
        ...state,
        wasManuallyDisconnected: action.payload,
      };
    
    default:
      return state;
  }
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

interface WalletProviderProps {
  children: ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [walletState, dispatch] = useReducer(walletReducer, initialState);

  useEffect(() => {
    const checkExistingConnection = async () => {
      if (walletState.wasManuallyDisconnected) {
        return;
      }

      try {
        const account = await getCurrentAccount();
        if (account) {
          dispatch({ type: 'SET_ACCOUNT', payload: account });
        }
      } catch (error) {
        console.error('Error checking existing connection:', error);
      }
    };

    checkExistingConnection();
  }, [walletState.wasManuallyDisconnected]);

  useEffect(() => {
    const cleanupAccounts = onAccountsChanged((accounts) => {
      if (accounts.length === 0) {
        dispatch({ type: 'DISCONNECT' });
      } else {
        getCurrentAccount().then((account) => {
          dispatch({ type: 'SET_ACCOUNT', payload: account });
        });
      }
    });

    return cleanupAccounts;
  }, []);

  useEffect(() => {
    const cleanupChain = onChainChanged((chainId) => {
      if (walletState.account) {
        // Update chain ID for current account
        dispatch({
          type: 'SET_ACCOUNT',
          payload: {
            ...walletState.account,
            chainId: chainId,
          },
        });
      }
    });

    return cleanupChain;
  }, [walletState.account]);

  const connectWallet = async (): Promise<void> => {
    try {
      dispatch({ type: 'SET_CONNECTING', payload: true });
      
      const account = await connectMetaMask();
      dispatch({ type: 'SET_ACCOUNT', payload: account });
    } catch (error: unknown) {
      console.error('Wallet connection error:', error);
      
      let errorMessage = 'Failed to connect wallet';
      
      if (error.type) {
        switch (error.type) {
          case WalletError.NOT_INSTALLED:
            errorMessage = 'MetaMask is not installed. Please install MetaMask to continue.';
            break;
          case WalletError.USER_REJECTED:
            errorMessage = 'Connection was rejected. Please try again and approve the connection.';
            break;
          case WalletError.ALREADY_PROCESSING:
            errorMessage = 'A connection request is already pending. Please check MetaMask.';
            break;
          case WalletError.NETWORK_ERROR:
            errorMessage = 'Network error occurred. Please check your internet connection.';
            break;
          default:
            errorMessage = error.message || 'An unexpected error occurred.';
        }
      } else {
      errorMessage = error instanceof Error ? error.message : 'Failed to connect wallet';
      }
      
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    }
  };

  const disconnectWallet = (): void => {
    dispatch({ type: 'DISCONNECT' });
  };

  const clearError = (): void => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const contextValue: WalletContextType = {
    walletState,
    connectWallet,
    disconnectWallet,
    clearError,
  };

  return (
    <WalletContext.Provider value={contextValue}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  
  return context;
};

export { WalletContext };
