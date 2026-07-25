import { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, TextInput } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi, biometricApi } from '../../src/services/api';
import { COLORS } from '../../src/constants/tokens';
import { fingerprintService, ScannerDevice } from '../../src/services/fingerprint';

type ScanState = 'idle' | 'scanning' | 'matched' | 'unknown' | 'duplicate' | 'late' | 'exeat_warning' | 'departed';
type ScannerConnState = 'disconnected' | 'connecting' | 'connected' | 'error';

const EXTRA_COLORS = {
  redDark: '#7A1F1F',
  amberDark: '#8A5510',
};

export default function GateScanScreen({ onLogout }: { onLogout?: () => void }) {
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [currentResult, setCurrentResult] = useState<any>({});
  const [pulseAnim] = useState(new Animated.Value(1));
  const [fadeAnim] = useState(new Animated.Value(0));
  const [manualId, setManualId] = useState('');
  const [scanningManual, setScanningManual] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [schoolName, setSchoolName] = useState('School');
  const [gateName, setGateName] = useState('Gate 1');

  const [scannerState, setScannerState] = useState<ScannerConnState>('disconnected');
  const [scannerDevice, setScannerDevice] = useState<ScannerDevice | null>(null);
  const [scannerError, setScannerError] = useState<string | null>(null);

  const scanCooldown = useRef(false);

  useEffect(() => {
    if (scanState === 'idle') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [scanState]);

  useEffect(() => {
    if (scanState !== 'idle' && scanState !== 'scanning') {
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    } else {
      fadeAnim.setValue(0);
    }
  }, [scanState]);

  useEffect(() => {
    if (scanState === 'matched' || scanState === 'unknown' ||
      scanState === 'duplicate' || scanState === 'late' ||
      scanState === 'exeat_warning' || scanState === 'departed') {
      const timer = setTimeout(() => {
        setScanState('idle');
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [scanState]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    (async () => {
      const name = await SecureStore.getItemAsync('school_name');
      if (name) setSchoolName(name);
      const gate = await SecureStore.getItemAsync('gate_name');
      if (gate) setGateName(gate);
    })();
  }, []);

  const connectScanner = useCallback(async () => {
    if (!fingerprintService.isAvailable) {
      setScannerError('USB fingerprint scanning not available on this device');
      setScannerState('error');
      return;
    }

    setScannerState('connecting');
    setScannerError(null);

    const ok = await fingerprintService.startScanning({
      onDeviceConnected: (d) => {
        setScannerDevice(d);
        setScannerState('connected');
        setScannerError(null);
      },
      onDeviceDisconnected: () => {
        setScannerDevice(null);
        setScannerState('disconnected');
      },
      onFingerprintCaptured: (id) => {
        handleFingerprintMatch(id);
      },
      onError: (msg) => {
        setScannerError(msg);
        setScannerState('error');
      },
    });

    if (!ok && scannerState !== 'connected') {
      setScannerState('error');
    }
  }, []);

  const disconnectScanner = useCallback(async () => {
    await fingerprintService.stopScanning();
    setScannerDevice(null);
    setScannerState('disconnected');
    setScannerError(null);
  }, []);

  const handleFingerprintMatch = useCallback(async (matchedId: number) => {
    if (scanCooldown.current) return;
    scanCooldown.current = true;

    setScanState('scanning');

    try {
      // Step 1: Verify the scanner slot ID against the database
      const verifyRes = await biometricApi.verify(matchedId);
      const student = verifyRes.data;

      // Step 2: Record the attendance scan
      const scanRes = await attendanceApi.post('/api/attendance/scan', {
        studentId: student.studentId,
        scanType: 'ARRIVAL',
        gate: gateName,
        scannedBy: 'GATE_ATTENDANT',
      });
      const data = scanRes.data;
      const status = (data.status || '').toUpperCase();
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setCurrentResult({
        studentName: student.studentName || data.studentName || `Student #${student.studentId}`,
        studentCode: student.studentCode || data.studentCode || `BZ-${student.studentId}`,
        className: student.className || data.className || '—',
        eventType: data.eventType || 'ARRIVAL',
        status,
        time: now,
        photoInitials: (student.studentName || 'S').split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase(),
      });
      if (status === 'LATE') setScanState('late');
      else if (status === 'EXEAT_WARNING' || status === 'NO_EXEAT') setScanState('exeat_warning');
      else if (status === 'DEPARTED') setScanState('departed');
      else if (status === 'DUPLICATE') setScanState('duplicate');
      else setScanState('matched');
    } catch (e: any) {
      const msg = e?.response?.data?.error || e?.response?.data?.message || e?.message || '';
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setCurrentResult({
        studentName: 'Unknown Student',
        studentCode: '—',
        className: '—',
        eventType: 'ARRIVAL',
        status: 'UNKNOWN',
        time: now,
        photoInitials: '??',
      });
      if (msg.includes('already') || msg.includes('duplicate')) setScanState('duplicate');
      else setScanState('unknown');
    }

    setTimeout(() => { scanCooldown.current = false; }, 2000);
  }, [gateName]);

  const triggerIdentify = useCallback(async () => {
    if (scanCooldown.current) return;
    setScanState('scanning');

    const id = await fingerprintService.identify();
    if (id !== null && id >= 0) {
      await handleFingerprintMatch(id);
    } else {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setCurrentResult({
        studentName: 'Unknown Fingerprint',
        studentCode: '—',
        className: '—',
        eventType: 'ARRIVAL',
        status: 'UNKNOWN',
        time: now,
        photoInitials: '??',
      });
      setScanState('unknown');
    }
  }, [handleFingerprintMatch]);

  async function handleManualScan() {
    if (!manualId.trim()) return;
    setScanningManual(true);
    setScanState('scanning');
    try {
      const res = await attendanceApi.post('/api/attendance/scan', {
        studentId: parseInt(manualId.trim()),
        scanType: 'ARRIVAL',
        gate: gateName,
        scannedBy: 'GATE_ATTENDANT',
      });
      const data = res.data;
      const status = (data.status || '').toUpperCase();
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setCurrentResult({
        studentName: data.studentName || data.firstName || `Student #${data.studentId}`,
        studentCode: data.studentCode || `BZ-${data.studentId}`,
        className: data.className || '—',
        eventType: data.eventType || 'ARRIVAL',
        status,
        time: now,
        photoInitials: (data.studentName || 'S').split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase(),
      });
      if (status === 'LATE') setScanState('late');
      else if (status === 'EXEAT_WARNING' || status === 'NO_EXEAT') setScanState('exeat_warning');
      else if (status === 'DEPARTED') setScanState('departed');
      else if (status === 'DUPLICATE') setScanState('duplicate');
      else setScanState('matched');
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || '';
      if (msg.includes('unknown') || msg.includes('not found')) setScanState('unknown');
      else if (msg.includes('already') || msg.includes('duplicate')) setScanState('duplicate');
      else setScanState('unknown');
    }
    setScanningManual(false);
    setManualId('');
  }

  function simulateScan(type: 'matched' | 'unknown' | 'duplicate' | 'late' | 'exeat_warning' | 'departed') {
    setScanState('scanning');
    setTimeout(() => {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setCurrentResult({
        studentName: type === 'matched' ? 'Kofi Mensah' : type === 'late' ? 'Ama Boateng' : type === 'departed' ? 'Fiifi Owusu' : type === 'exeat_warning' ? 'Akua Asante' : 'Unknown',
        studentCode: 'BZ-2041',
        className: 'SHS 2B',
        eventType: type === 'departed' ? 'DEPARTURE' : 'ARRIVAL',
        status: type.toUpperCase(),
        time: now,
        photoInitials: (type === 'matched' ? 'KM' : type === 'late' ? 'AB' : type === 'departed' ? 'FO' : type === 'exeat_warning' ? 'AA' : '??'),
      });
      setScanState(type);
    }, 1500);
  }

  function getBgColor() {
    switch (scanState) {
      case 'matched': return COLORS.green;
      case 'late': return COLORS.amber;
      case 'unknown': return COLORS.red;
      case 'duplicate': return COLORS.amber;
      case 'exeat_warning': return COLORS.red;
      case 'departed': return COLORS.blue;
      case 'scanning': return COLORS.dark;
      default: return COLORS.dark;
    }
  }

  function getLedColor() {
    switch (scanState) {
      case 'matched': return '#00FF88';
      case 'late': return '#FFB800';
      case 'unknown': return '#FF3B3B';
      case 'duplicate': return '#FFB800';
      case 'exeat_warning': return '#FF3B3B';
      case 'departed': return '#4A90D9';
      case 'scanning': return '#888';
      default: return scannerState === 'connected' ? '#00FF88' : '#444';
    }
  }

  function getStatusMessage() {
    switch (scanState) {
      case 'matched': return 'ARRIVED';
      case 'late': return 'LATE ARRIVAL';
      case 'unknown': return 'UNKNOWN FINGERPRINT';
      case 'duplicate': return 'ALREADY SCANNED';
      case 'exeat_warning': return 'NO APPROVED EXEAT';
      case 'departed': return 'DEPARTED';
      case 'scanning': return 'SCANNING...';
      default: return scannerState === 'connected' ? 'PLACE THUMB ON SCANNER' : 'CONNECT SCANNER TO BEGIN';
    }
  }

  function getScannerStatusColor() {
    switch (scannerState) {
      case 'connected': return COLORS.green;
      case 'connecting': return COLORS.amber;
      case 'error': return COLORS.red;
      default: return 'rgba(255,255,255,0.3)';
    }
  }

  return (
    <View style={[styles.root, { backgroundColor: getBgColor() }]}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoMark}>
            <Text style={styles.logoIcon}>B</Text>
          </View>
          <View>
            <Text style={styles.logoText}>BuzzApp Gate Terminal</Text>
            <Text style={styles.schoolName}>{schoolName} · {gateName}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.scannerStatus}>
            <View style={[styles.scannerDot, { backgroundColor: getScannerStatusColor() }]} />
            <Text style={styles.scannerStatusText}>
              {scannerState === 'connected' ? (scannerDevice?.deviceName || 'USB Scanner')
                : scannerState === 'connecting' ? 'Connecting...'
                  : scannerState === 'error' ? 'Error'
                    : 'No Scanner'}
            </Text>
          </View>
          <View style={[styles.led, { backgroundColor: getLedColor(), shadowColor: getLedColor() }]} />
          <Text style={styles.timeText}>{currentTime}</Text>
          <TouchableOpacity
            style={{ backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}
            onPress={async () => {
              await fingerprintService.destroy();
              await SecureStore.deleteItemAsync('jwt_token');
              await SecureStore.deleteItemAsync('user_role');
              await SecureStore.deleteItemAsync('user_id');
              await SecureStore.deleteItemAsync('user_school_id');
              await SecureStore.deleteItemAsync('user_email');
              await SecureStore.deleteItemAsync('user_username');
              await SecureStore.deleteItemAsync('parent_id');
              onLogout?.();
            }}
          >
            <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '600' }}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main content */}
      <View style={styles.body}>

        {/* IDLE STATE — No Scanner */}
        {scanState === 'idle' && scannerState !== 'connected' && (
          <View style={styles.idleContainer}>
            <View style={styles.connectWrap}>
              <View style={styles.connectIconOuter}>
                <View style={styles.connectIconInner}>
                  <Text style={styles.connectIconText}>USB</Text>
                </View>
              </View>
            </View>
            <Text style={styles.idleTitle}>Connect Fingerprint Scanner</Text>
            <Text style={styles.idleSub}>Plug in a USB fingerprint scanner and tap connect below</Text>

            {scannerState === 'error' && scannerError && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{scannerError}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.connectBtn, scannerState === 'connecting' && styles.connectBtnDisabled]}
              onPress={connectScanner}
              disabled={scannerState === 'connecting'}
            >
              <Text style={styles.connectBtnText}>
                {scannerState === 'connecting' ? 'Connecting...' : 'Connect Scanner'}
              </Text>
            </TouchableOpacity>

            {scannerState === 'error' && (
              <TouchableOpacity style={styles.retryBtn} onPress={connectScanner}>
                <Text style={styles.retryBtnText}>Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* IDLE STATE — Scanner Connected */}
        {scanState === 'idle' && scannerState === 'connected' && (
          <View style={styles.idleContainer}>
            <Animated.View style={[styles.fingerWrap, { transform: [{ scale: pulseAnim }] }]}>
              <View style={styles.fingerOuter}>
                <View style={styles.fingerInner}>
                  <Text style={styles.fingerEmoji}>SCAN</Text>
                </View>
              </View>
            </Animated.View>
            <Text style={styles.idleTitle}>Ready to Scan</Text>
            <Text style={styles.idleSub}>Place thumb on the fingerprint scanner</Text>
            <TouchableOpacity style={styles.triggerBtn} onPress={triggerIdentify}>
              <Text style={styles.triggerBtnText}>Tap to Scan Manually</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.disconnectBtn} onPress={disconnectScanner}>
              <Text style={styles.disconnectBtnText}>Disconnect Scanner</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* SCANNING STATE */}
        {scanState === 'scanning' && (
          <View style={styles.idleContainer}>
            <View style={styles.fingerWrap}>
              <View style={[styles.fingerOuter, { borderColor: 'rgba(255,255,255,0.5)' }]}>
                <View style={styles.fingerInner}>
                  <Text style={styles.fingerEmoji}>SCAN</Text>
                </View>
              </View>
            </View>
            <Text style={styles.idleTitle}>Scanning...</Text>
            <Text style={styles.idleSub}>Matching fingerprint — please wait</Text>
          </View>
        )}

        {/* MATCHED / LATE / DEPARTED */}
        {(scanState === 'matched' || scanState === 'late' || scanState === 'departed') && (
          <Animated.View style={[styles.resultContainer, { opacity: fadeAnim }]}>
            <View style={styles.photoWrap}>
              <View style={styles.photo}>
                <Text style={styles.photoText}>{currentResult.photoInitials}</Text>
              </View>
              <View style={[styles.photoBadge, {
                backgroundColor: scanState === 'late' ? EXTRA_COLORS.amberDark
                  : scanState === 'departed' ? COLORS.blue
                    : COLORS.greenDark
              }]}>
                <Text style={styles.photoBadgeText}>
                  {scanState === 'late' ? '!' : scanState === 'departed' ? '-' : '\u2713'}
                </Text>
              </View>
            </View>
            <Text style={styles.studentName}>{currentResult.studentName}</Text>
            <Text style={styles.studentClass}>{currentResult.className} · {currentResult.studentCode}</Text>
            <View style={[styles.statusBanner, { backgroundColor: 'rgba(0,0,0,0.2)' }]}>
              <Text style={styles.statusBannerText}>{getStatusMessage()}</Text>
              <Text style={styles.statusTime}>{currentResult.time}</Text>
            </View>
            <View style={styles.eventRow}>
              <View style={styles.eventBadge}>
                <Text style={styles.eventBadgeText}>
                  {currentResult.eventType === 'ARRIVAL' ? 'ARRIVAL' : 'DEPARTURE'}
                </Text>
              </View>
              <Text style={styles.notifText}>Parent notified</Text>
            </View>
          </Animated.View>
        )}

        {/* UNKNOWN FINGERPRINT */}
        {scanState === 'unknown' && (
          <Animated.View style={[styles.resultContainer, { opacity: fadeAnim }]}>
            <View style={styles.photoWrap}>
              <View style={[styles.photo, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
                <Text style={{ fontSize: 40 }}>?</Text>
              </View>
            </View>
            <Text style={styles.studentName}>Unknown Fingerprint</Text>
            <Text style={styles.studentClass}>No match found in database</Text>
            <View style={[styles.statusBanner, { backgroundColor: 'rgba(0,0,0,0.3)' }]}>
              <Text style={styles.statusBannerText}>GATE ATTENDANT — PLEASE CHECK</Text>
            </View>
            <Text style={styles.alertNote}>Admin has been notified · Do not allow entry</Text>
          </Animated.View>
        )}

        {/* DUPLICATE SCAN */}
        {scanState === 'duplicate' && (
          <Animated.View style={[styles.resultContainer, { opacity: fadeAnim }]}>
            <View style={styles.photoWrap}>
              <View style={styles.photo}>
                <Text style={styles.photoText}>{currentResult.photoInitials}</Text>
              </View>
            </View>
            <Text style={styles.studentName}>{currentResult.studentName}</Text>
            <Text style={styles.studentClass}>{currentResult.className}</Text>
            <View style={[styles.statusBanner, { backgroundColor: 'rgba(0,0,0,0.2)' }]}>
              <Text style={styles.statusBannerText}>ALREADY SCANNED TODAY</Text>
            </View>
            <Text style={styles.alertNote}>Scanned within the last 15 minutes · Ignored</Text>
          </Animated.View>
        )}

        {/* EXEAT WARNING */}
        {scanState === 'exeat_warning' && (
          <Animated.View style={[styles.resultContainer, { opacity: fadeAnim }]}>
            <View style={styles.photoWrap}>
              <View style={[styles.photo, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
                <Text style={{ fontSize: 40 }}>!</Text>
              </View>
            </View>
            <Text style={styles.studentName}>{currentResult.studentName}</Text>
            <Text style={styles.studentClass}>{currentResult.className}</Text>
            <View style={[styles.statusBanner, { backgroundColor: 'rgba(0,0,0,0.3)' }]}>
              <Text style={styles.statusBannerText}>NO APPROVED EXEAT ON RECORD</Text>
            </View>
            <Text style={styles.alertNote}>Do not allow exit · Contact house master</Text>
          </Animated.View>
        )}

      </View>

      {/* Demo buttons + manual scan */}
      <View style={styles.demoBar}>
        {__DEV__ && (
          <>
            <Text style={styles.demoLabel}>DEMO — Simulate scan:</Text>
            <View style={styles.demoButtons}>
              <TouchableOpacity style={[styles.demoBtn, { backgroundColor: COLORS.green }]} onPress={() => simulateScan('matched')}>
                <Text style={styles.demoBtnText}>Match</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.demoBtn, { backgroundColor: COLORS.amber }]} onPress={() => simulateScan('late')}>
                <Text style={styles.demoBtnText}>Late</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.demoBtn, { backgroundColor: COLORS.blue }]} onPress={() => simulateScan('departed')}>
                <Text style={styles.demoBtnText}>Depart</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.demoBtn, { backgroundColor: COLORS.red }]} onPress={() => simulateScan('unknown')}>
                <Text style={styles.demoBtnText}>Unknown</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.demoBtn, { backgroundColor: COLORS.amber }]} onPress={() => simulateScan('duplicate')}>
                <Text style={styles.demoBtnText}>Duplicate</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.demoBtn, { backgroundColor: COLORS.red }]} onPress={() => simulateScan('exeat_warning')}>
                <Text style={styles.demoBtnText}>No Exeat</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
        <Text style={[styles.demoLabel, { marginTop: 10 }]}>MANUAL — Enter student ID:</Text>
        <View style={styles.manualRow}>
          <TextInput
            style={styles.manualInput}
            placeholder="Student ID"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={manualId}
            onChangeText={setManualId}
            editable={!scanningManual}
          />
          <TouchableOpacity
            style={[styles.demoBtn, { backgroundColor: COLORS.green, paddingHorizontal: 16 }]}
            onPress={handleManualScan}
            disabled={scanningManual || !manualId.trim()}
          >
            <Text style={styles.demoBtnText}>{scanningManual ? '...' : 'Scan'}</Text>
          </TouchableOpacity>
        </View>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 50, paddingHorizontal: 20, paddingBottom: 16 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: { width: 32, height: 32, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 16 },
  logoText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.9)' },
  schoolName: { fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  scannerStatus: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, gap: 6 },
  scannerDot: { width: 8, height: 8, borderRadius: 4 },
  scannerStatusText: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  led: { width: 14, height: 14, borderRadius: 7, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 8, elevation: 5 },
  timeText: { fontSize: 13, color: 'rgba(255,255,255,0.6)', fontVariant: ['tabular-nums'] },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  idleContainer: { alignItems: 'center', gap: 16 },
  fingerWrap: { marginBottom: 8 },
  fingerOuter: { width: 140, height: 140, borderRadius: 70, borderWidth: 3, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  fingerInner: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  fingerEmoji: { fontSize: 48 },
  idleTitle: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  idleSub: { fontSize: 14, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
  connectWrap: { marginBottom: 8 },
  connectIconOuter: { width: 140, height: 140, borderRadius: 20, borderWidth: 3, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  connectIconInner: { width: 100, height: 100, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  connectIconText: { fontSize: 36, fontWeight: '800', color: 'rgba(255,255,255,0.6)' },
  connectBtn: { backgroundColor: COLORS.green, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 8 },
  connectBtnDisabled: { opacity: 0.5 },
  connectBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.15)' },
  retryBtnText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.8)' },
  errorBanner: { backgroundColor: 'rgba(255,0,0,0.2)', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10, width: '100%' },
  errorText: { fontSize: 12, color: '#FF8888', textAlign: 'center' },
  triggerBtn: { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 },
  triggerBtnText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.8)' },
  disconnectBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 6 },
  disconnectBtnText: { fontSize: 11, color: 'rgba(255,255,255,0.4)', textDecorationLine: 'underline' },
  resultContainer: { alignItems: 'center', gap: 12, width: '100%' },
  photoWrap: { position: 'relative', marginBottom: 4 },
  photo: { width: 100, height: 100, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)' },
  photoText: { fontSize: 32, fontWeight: '700', color: COLORS.white },
  photoBadge: { position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.white },
  photoBadgeText: { fontSize: 12 },
  studentName: { fontSize: 28, fontWeight: '700', color: COLORS.white, textAlign: 'center' },
  studentClass: { fontSize: 14, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  statusBanner: { borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center', width: '100%' },
  statusBannerText: { fontSize: 15, fontWeight: '700', color: COLORS.white, letterSpacing: 0.5 },
  statusTime: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  eventBadge: { backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  eventBadgeText: { fontSize: 12, fontWeight: '600', color: COLORS.white },
  notifText: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  alertNote: { fontSize: 12, color: 'rgba(255,255,255,0.6)', textAlign: 'center', marginTop: 4 },
  demoBar: { backgroundColor: 'rgba(0,0,0,0.3)', padding: 12, paddingBottom: 24 },
  demoLabel: { fontSize: 10, color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginBottom: 8, fontWeight: '600', letterSpacing: 0.5 },
  demoButtons: { flexDirection: 'row', gap: 6, justifyContent: 'center', flexWrap: 'wrap' },
  demoBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  demoBtnText: { fontSize: 11, fontWeight: '600', color: COLORS.white },
  manualRow: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 4 },
  manualInput: { flex: 1, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 6, paddingHorizontal: 14, paddingVertical: 7, color: COLORS.white, fontSize: 13 },
});
