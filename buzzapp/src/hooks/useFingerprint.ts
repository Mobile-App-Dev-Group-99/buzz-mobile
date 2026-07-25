import { useState, useEffect, useCallback, useRef } from 'react';
import { fingerprintService, ScannerDevice } from '../services/fingerprint';

export type ScannerState = 'idle' | 'searching' | 'connected' | 'scanning' | 'error';

type UseFingerprint = {
  state: ScannerState;
  device: ScannerDevice | null;
  errorMessage: string | null;
  lastMatch: number | null;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  identify: () => Promise<number | null>;
  enroll: (studentId: number, slotId?: number) => Promise<boolean>;
};

export function useFingerprint(): UseFingerprint {
  const [state, setState] = useState<ScannerState>('idle');
  const [device, setDevice] = useState<ScannerDevice | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastMatch, setLastMatch] = useState<number | null>(null);
  const lastMatchRef = useRef<number | null>(null);

  const start = useCallback(async () => {
    if (!fingerprintService.isAvailable) {
      setErrorMessage('USB fingerprint scanning not available on this device');
      setState('error');
      return;
    }

    setState('searching');
    setErrorMessage(null);

    const ok = await fingerprintService.startScanning({
      onDeviceConnected: (d) => {
        setDevice(d);
        setState('connected');
      },
      onDeviceDisconnected: () => {
        setDevice(null);
        setState('idle');
      },
      onFingerprintCaptured: (id) => {
        lastMatchRef.current = id;
        setLastMatch(id);
      },
      onError: (msg) => {
        setErrorMessage(msg);
        setState('error');
      },
    });

    if (!ok) {
      setState('error');
    }
  }, []);

  const stop = useCallback(async () => {
    await fingerprintService.stopScanning();
    setState('idle');
    setDevice(null);
    setErrorMessage(null);
  }, []);

  const identify = useCallback(async (): Promise<number | null> => {
    if (!fingerprintService.isConnected) return null;
    const id = await fingerprintService.identify();
    if (id !== null && id >= 0) {
      lastMatchRef.current = id;
      setLastMatch(id);
    }
    return id;
  }, []);

  const enroll = useCallback(async (studentId: number, slotId?: number): Promise<boolean> => {
    if (!fingerprintService.isConnected) return false;
    return fingerprintService.enroll(studentId, slotId);
  }, []);

  useEffect(() => {
    return () => {
      fingerprintService.destroy();
    };
  }, []);

  return { state, device, errorMessage, lastMatch, start, stop, identify, enroll };
}
