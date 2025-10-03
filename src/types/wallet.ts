export interface WalletAccount {
  address: string;
  chainId: string;
}

export interface WalletState {
  account: WalletAccount | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  wasManuallyDisconnected: boolean;
}

export interface WalletContextType {
  walletState: WalletState;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  clearError: () => void;
}

export interface MetaMaskEthereumProvider {
  isMetaMask?: boolean;
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
}

export interface WindowWithEthereum extends Window {
  ethereum?: MetaMaskEthereumProvider;
}

export enum WalletError {
  NOT_INSTALLED = 'NOT_INSTALLED',
  USER_REJECTED = 'USER_REJECTED',
  ALREADY_PROCESSING = 'ALREADY_PROCESSING',
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface WalletConnectionError {
  type: WalletError;
  message: string;
}

export interface WalletOption {
  id: string;
  name: string;
  icon: string;
  description: string;
  isInstalled: boolean;
  installUrl: string;
}

export type FormatAddressOptions = {
  startChars?: number;
  endChars?: number;
  separator?: string;
};

export type CheckWalletInstallationResult = {
  isInstalled: boolean;
  provider?: MetaMaskEthereumProvider;
};
