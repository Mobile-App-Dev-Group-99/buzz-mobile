import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

const { FingerprintModule } = NativeModules;
const emitter = FingerprintModule ? new NativeEventEmitter(FingerprintModule) : null;

export type ScannerDevice = {
  vendorId: number;
  productId: number;
  deviceName: string;
  manufacturer: string;
};

export type ScanListener = {
  onDeviceConnected?: (device: ScannerDevice) => void;
  onDeviceDisconnected?: () => void;
  onFingerprintCaptured?: (templateId: number) => void;
  onError?: (error: string) => void;
};

class FingerprintService {
  private listener: ScanListener | null = null;
  private eventSubscriptions: any[] = [];
  private _isConnected = false;
  private _device: ScannerDevice | null = null;

  get isConnected(): boolean {
    return this._isConnected;
  }

  get device(): ScannerDevice | null {
    return this._device;
  }

  get isAvailable(): boolean {
    return Platform.OS === 'android' && FingerprintModule != null;
  }

  async initialize(): Promise<boolean> {
    if (!this.isAvailable) return false;
    try {
      return await FingerprintModule.initialize();
    } catch {
      return false;
    }
  }

  async startScanning(listener: ScanListener): Promise<boolean> {
    this.listener = listener;
    this.setupEventListeners();

    try {
      return await FingerprintModule.startScanning();
    } catch (e: any) {
      listener.onError?.(e.message || 'Failed to start scanner');
      return false;
    }
  }

  async stopScanning(): Promise<void> {
    this.removeEventListeners();
    this.listener = null;
    try {
      await FingerprintModule.stopScanning();
    } catch {}
  }

  async capture(): Promise<number | null> {
    if (!this.isAvailable) return null;
    try {
      return await FingerprintModule.capture();
    } catch {
      return null;
    }
  }

  async identify(): Promise<number | null> {
    if (!this.isAvailable) return null;
    try {
      return await FingerprintModule.identify();
    } catch {
      return null;
    }
  }

  async enroll(studentId: number, slotId?: number): Promise<boolean> {
    if (!this.isAvailable) return false;
    try {
      return await FingerprintModule.enroll(studentId, slotId ?? -1);
    } catch {
      return false;
    }
  }

  async deleteTemplate(slotId: number): Promise<boolean> {
    if (!this.isAvailable) return false;
    try {
      return await FingerprintModule.deleteTemplate(slotId);
    } catch {
      return false;
    }
  }

  async getTemplateCount(): Promise<number> {
    if (!this.isAvailable) return 0;
    try {
      return await FingerprintModule.getTemplateCount();
    } catch {
      return 0;
    }
  }

  private setupEventListeners() {
    this.removeEventListeners();

    if (!emitter) return;

    this.eventSubscriptions.push(
      emitter.addListener('onDeviceConnected', (device: ScannerDevice) => {
        this._isConnected = true;
        this._device = device;
        this.listener?.onDeviceConnected?.(device);
      }),
      emitter.addListener('onDeviceDisconnected', () => {
        this._isConnected = false;
        this._device = null;
        this.listener?.onDeviceDisconnected?.();
      }),
      emitter.addListener('onFingerprintCaptured', (data: { templateId: number }) => {
        this.listener?.onFingerprintCaptured?.(data.templateId);
      }),
      emitter.addListener('onError', (data: { message: string }) => {
        this.listener?.onError?.(data.message);
      }),
    );
  }

  private removeEventListeners() {
    this.eventSubscriptions.forEach(sub => sub.remove());
    this.eventSubscriptions = [];
  }

  async destroy(): Promise<void> {
    await this.stopScanning();
  }
}

export const fingerprintService = new FingerprintService();
