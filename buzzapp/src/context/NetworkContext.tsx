import React, { createContext, useContext, useEffect, useState } from 'react';
import * as Network from 'expo-network';

interface NetworkContextType {
  isOnline: boolean;
}

const NetworkContext = createContext<NetworkContextType>({ isOnline: true });

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    Network.getNetworkStateAsync().then(state => {
      setIsOnline(state.isInternetReachable ?? state.isConnected ?? true);
    });

    const sub = Network.addNetworkStateListener(state => {
      setIsOnline(state.isInternetReachable ?? state.isConnected ?? true);
    });

    return () => sub.remove();
  }, []);

  return (
    <NetworkContext.Provider value={{ isOnline }}>
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork() {
  return useContext(NetworkContext);
}
