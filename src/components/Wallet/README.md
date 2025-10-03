# Wallet Integration Documentation

This document provides comprehensive information about the MetaMask wallet integration implementation in PropChain.

## Overview

The wallet integration provides a complete solution for connecting to MetaMask, managing wallet state, and handling all wallet-related interactions in a React + TypeScript application.

## Architecture

### Core Components

1. **WalletContext** (`src/contexts/WalletContext.tsx`)
   - Global state management for wallet connection
   - Provides wallet state and connection functions
   - Handles automatic reconnection and account changes

2. **ConnectWalletButton** (`src/components/Wallet/ConnectWalletButton.tsx`)
   - Reusable button component for wallet connection
   - Multiple variants and sizes available
   - Supports dropdown functionality for connected state

3. **WalletConnectModal** (`src/components/Wallet/WalletConnectModal.tsx`)
   - Modal interface for wallet selection and connection
   - Handles MetaMask installation prompts
   - Shows connection status and error messages

4. **Utility Functions** (`src/utils/wallet.ts`)
   - Core wallet interaction functions
   - MetaMask detection and connection logic
   - Error handling and address formatting

5. **TypeScript Types** (`src/types/wallet.ts`)
   - Comprehensive type definitions
   - Error types and wallet state interfaces

## Usage Examples

### Basic Button Implementation

```tsx
import { ConnectWalletButton } from '../components/Wallet';

function MyComponent() {
  return (
    <ConnectWalletButton 
      variant="primary"
      size="md"
    />
  );
}
```

### Button with Dropdown

```tsx
import { ConnectWalletButtonWithDropdown } from '../components/Wallet';

function MyComponent() {
  return (
    <ConnectWalletButtonWithDropdown 
      variant="primary"
      onConnect={() => console.log('Connected!')}
      onDisconnect={() => console.log('Disconnected!')}
    />
  );
}
```

### Using Wallet Context

```tsx
import { useWallet } from '../contexts/WalletContext';

function MyComponent() {
  const { walletState, connectWallet, disconnectWallet } = useWallet();
  
  return (
    <div>
      {walletState.isConnected ? (
        <div>
          <p>Connected: {walletState.account?.address}</p>
          <button onClick={disconnectWallet}>Disconnect</button>
        </div>
      ) : (
        <button onClick={connectWallet}>Connect Wallet</button>
      )}
    </div>
  );
}
```

## Browser Support
- **Chrome**: Full support via Chrome Web Store extension
- **Firefox**: Full support via Firefox Add-ons
- **Other Browsers**: MetaMask installation links provided
