import { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, TextInput } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi, biometricApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';
import { fingerprintService, ScannerDevice } from '../../src/services/fingerprint';

type ScanState = 'idle' | 'scanning' | 'matched' | 'unknown' | 'duplicate' | 'late' | 'exeat_warning' | 'departed';
type ScannerConnState = 'disconnected' | 'connecting' | 'connected' | 'error';

const EXTRA_COLORS = {
  redDark: '#7A1F1F',
  amberDark: '#8A5510',
};

export default function GateScanScreen({ onLogout }: { onLogout?: () => void }) {
  const { colors } = useTheme();
  const s = styles(colors);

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

    if (!ok) {
      setScannerState('error');
    }
  }, [handleFingerprintMatch]);

  const disconnectScanner = useCallback(async () => {
    await fingerprintService.stopScanning();
    setScannerDevice(null);
    setScannerState('disconnected');
    setScannerError(null);
  }, []);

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
      case 'matched': return colors.green;
      case 'late': return colors.amber;
      case 'unknown': return colors.red;
      case 'duplicate': return colors.amber;
      case 'exeat_warning': return colors.red;
      case 'departed': return colors.blue;
      case 'scanning': return colors.dark;
      default: return colors.dark;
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
      case 'connected': return colors.green;
      case 'connecting': return colors.amber;
      case 'error': return colors.red;
      default: return 'rgba(255,255,255,0.3)';
    }
  }

  return (
    <View style={[s.root, { backgroundColor: getBgColor() }]}>

      {/* Header */}
      <View style={s.header}>
        <View style={s.headerLeft}>
          <View style={s.logoMark}>
            <Text style={s.logoIcon}>B</Text>
          </View>
          <View>
            <Text style={s.logoText}>BuzzApp Gate Terminal</Text>
            <Text style={s.schoolName}>{schoolName} · {gateName}</Text>
          </View>
        </View>
        <View style={s.headerRight}>
          <View style={s.scannerStatus}>
            <View style={[s.scannerDot, { backgroundColor: getScannerStatusColor() }]} />
            <Text style={s.scannerStatusText}>
              {scannerState === 'connected' ? (scannerDevice?.deviceName || 'USB Scanner')
                : scannerState === 'connecting' ? 'Connecting...'
                  : scannerState === 'error' ? 'Error'
                    : 'No Scanner'}
            </Text>
          </View>
          <View style={[s.led, { backgroundColor: getLedColor(), shadowColor: getLedColor() }]} />
          <Text style={s.timeText}>{currentTime}</Text>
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
      <View style={s.body}>

        {/* IDLE STATE — No Scanner */}
        {scanState === 'idle' && scannerState !== 'connected' && (
          <View style={s.idleContainer}>
            <View style={s.connectWrap}>
              <View style={s.connectIconOuter}>
                <View style={s.connectIconInner}>
                  <Text style={s.connectIconText}>USB</Text>
                </View>
              </View>
            </View>
            <Text style={s.idleTitle}>Connect Fingerprint Scanner</Text>
            <Text style={s.idleSub}>Plug in a USB fingerprint scanner and tap connect below</Text>

            {scannerState === 'error' && scannerError && (
              <View style={s.errorBanner}>
                <Text style={s.errorText}>{scannerError}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[s.connectBtn, scannerState === 'connecting' && s.connectBtnDisabled]}
              onPress={connectScanner}
              disabled={scannerState === 'connecting'}
            >
              <Text style={s.connectBtnText}>
                {scannerState === 'connecting' ? 'Connecting...' : 'Connect Scanner'}
              </Text>
            </TouchableOpacity>

            {scannerState === 'error' && (
              <TouchableOpacity style={s.retryBtn} onPress={connectScanner}>
                <Text style={s.retryBtnText}>Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* IDLE STATE — Scanner Connected */}
        {scanState === 'idle' && scannerState === 'connected' && (
          <View style={s.idleContainer}>
            <Animated.View style={[s.fingerWrap, { transform: [{ scale: pulseAnim }] }]}>
              <View style={s.fingerOuter}>
                <View style={s.fingerInner}>
                  <Text style={s.fingerEmoji}>SCAN</Text>
                </View>
              </View>
            </Animated.View>
            <Text style={s.idleTitle}>Ready to Scan</Text>
            <Text style={s.idleSub}>Place thumb on the fingerprint scanner</Text>
            <TouchableOpacity style={s.triggerBtn} onPress={triggerIdentify}>
              <Text style={s.triggerBtnText}>Tap to Scan Manually</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.disconnectBtn} onPress={disconnectScanner}>
              <Text style={s.disconnectBtnText}>Disconnect Scanner</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* SCANNING STATE */}
        {scanState === 'scanning' && (
          <View style={s.idleContainer}>
            <View style={s.fingerWrap}>
              <View style={[s.fingerOuter, { borderColor: 'rgba(255,255,255,0.5)' }]}>
                <View style={s.fingerInner}>
                  <Text style={s.fingerEmoji}>SCAN</Text>
                </View>
              </View>
            </View>
            <Text style={s.idleTitle}>Scanning...</Text>
            <Text style={s.idleSub}>Matching fingerprint — please wait</Text>
          </View>
        )}

        {/* MATCHED / LATE / DEPARTED */}
        {(scanState === 'matched' || scanState === 'late' || scanState === 'departed') && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <View style={s.photoWrap}>
              <View style={s.photo}>
                <Text style={s.photoText}>{currentResult.photoInitials}</Text>
              </View>
              <View style={[s.photoBadge, {
                backgroundColor: scanState === 'late' ? EXTRA_COLORS.amberDark
                  : scanState === 'departed' ? colors.blue
                    : colors.greenDark
              }]}>
                <Text style={s.photoBadgeText}>
                  {scanState === 'late' ? '!' : scanState === 'departed' ? '-' : '\u2713'}
                </Text>
              </View>
            </View>
            <Text style={s.studentName}>{currentResult.studentName}</Text>
            <Text style={s.studentClass}>{currentResult.className} · {currentResult.studentCode}</Text>
            <View style={[s.statusBanner, { backgroundColor: 'rgba(0,0,0,0.2)' }]}>
              <Text style={s.statusBannerText}>{getStatusMessage()}</Text>
              <Text style={s.statusTime}>{currentResult.time}</Text>
            </View>
            <View style={s.eventRow}>
              <View style={s.eventBadge}>
                <Text style={s.eventBadgeText}>
                  {currentResult.eventType === 'ARRIVAL' ? 'ARRIVAL' : 'DEPARTURE'}
                </Text>
              </View>
              <Text style={s.notifText}>Parent notified</Text>
            </View>
          </Animated.View>
        )}

        {/* UNKNOWN FINGERPRINT */}
        {scanState === 'unknown' && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <View style={s.photoWrap}>
              <View style={[s.photo, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
                <Text style={{ fontSize: 40 }}>?</Text>
              </View>
            </View>
            <Text style={s.studentName}>Unknown Fingerprint</Text>
            <Text style={s.studentClass}>No match found in database</Text>
            <View style={[s.statusBanner, { backgroundColor: 'rgba(0,0,0,0.3)' }]}>
              <Text style={s.statusBannerText}>GATE ATTENDANT — PLEASE CHECK</Text>
            </View>
            <Text style={s.alertNote}>Admin has been notified · Do not allow entry</Text>
          </Animated.View>
        )}

        {/* DUPLICATE SCAN */}
        {scanState === 'duplicate' && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <View style={s.photoWrap}>
              <View style={s.photo}>
                <Text style={s.photoText}>{currentResult.photoInitials}</Text>
              </View>
            </View>
            <Text style={s.studentName}>{currentResult.studentName}</Text>
            <Text style={s.studentClass}>{currentResult.className}</Text>
            <View style={[s.statusBanner, { backgroundColor: 'rgba(0,0,0,0.2)' }]}>
              <Text style={s.statusBannerText}>ALREADY SCANNED TODAY</Text>
            </View>
            <Text style={s.alertNote}>Scanned within the last 15 minutes · Ignored</Text>
          </Animated.View>
        )}

        {/* EXEAT WARNING */}
        {scanState === 'exeat_warning' && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <View style={s.photoWrap}>
              <View style={[s.photo, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
                <Text style={{ fontSize: 40 }}>!</Text>
              </View>
            </View>
            <Text style={s.studentName}>{currentResult.studentName}</Text>
            <Text style={s.studentClass}>{currentResult.className}</Text>
            <View style={[s.statusBanner, { backgroundColor: 'rgba(0,0,0,0.3)' }]}>
              <Text style={s.statusBannerText}>NO APPROVED EXEAT ON RECORD</Text>
            </View>
            <Text style={s.alertNote}>Do not allow exit · Contact house master</Text>
          </Animated.View>
        )}

      </View>

      {/* Demo buttons + manual scan */}
      <View style={s.demoBar}>
        {__DEV__ && (
          <>
            <Text style={s.demoLabel}>DEMO — Simulate scan:</Text>
            <View style={s.demoButtons}>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.green }]} onPress={() => simulateScan('matched')}>
                <Text style={s.demoBtnText}>Match</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.amber }]} onPress={() => simulateScan('late')}>
                <Text style={s.demoBtnText}>Late</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.blue }]} onPress={() => simulateScan('departed')}>
                <Text style={s.demoBtnText}>Depart</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.red }]} onPress={() => simulateScan('unknown')}>
                <Text style={s.demoBtnText}>Unknown</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.amber }]} onPress={() => simulateScan('duplicate')}>
                <Text style={s.demoBtnText}>Duplicate</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.red }]} onPress={() => simulateScan('exeat_warning')}>
                <Text style={s.demoBtnText}>No Exeat</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
        <Text style={[s.demoLabel, { marginTop: 10 }]}>MANUAL — Enter student ID:</Text>
        <View style={s.manualRow}>
          <TextInput
            style={s.manualInput}
            placeholder="Student ID"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={manualId}
            onChangeText={setManualId}
            editable={!scanningManual}
          />
          <TouchableOpacity
            style={[s.demoBtn, { backgroundColor: colors.green, paddingHorizontal: 16 }]}
            onPress={handleManualScan}
            disabled={scanningManual || !manualId.trim()}
          >
            <Text style={s.demoBtnText}>{scanningManual ? '...' : 'Scan'}</Text>
          </TouchableOpacity>
        </View>
      </View>

    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 50, paddingHorizontal: 20, paddingBottom: 16 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: { width: 32, height: 32, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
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
  idleTitle: { fontSize: 22, fontWeight: '700', color: colors.white },
  idleSub: { fontSize: 14, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
  connectWrap: { marginBottom: 8 },
  connectIconOuter: { width: 140, height: 140, borderRadius: 20, borderWidth: 3, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  connectIconInner: { width: 100, height: 100, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  connectIconText: { fontSize: 36, fontWeight: '800', color: 'rgba(255,255,255,0.6)' },
  connectBtn: { backgroundColor: colors.green, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 8 },
  connectBtnDisabled: { opacity: 0.5 },
  connectBtnText: { fontSize: 15, fontWeight: '700', color: colors.white },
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
  photoText: { fontSize: 32, fontWeight: '700', color: colors.white },
  photoBadge: { position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.white },
  photoBadgeText: { fontSize: 12 },
  studentName: { fontSize: 28, fontWeight: '700', color: colors.white, textAlign: 'center' },
  studentClass: { fontSize: 14, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  statusBanner: { borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center', width: '100%' },
  statusBannerText: { fontSize: 15, fontWeight: '700', color: colors.white, letterSpacing: 0.5 },
  statusTime: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  eventBadge: { backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  eventBadgeText: { fontSize: 12, fontWeight: '600', color: colors.white },
  notifText: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  alertNote: { fontSize: 12, color: 'rgba(255,255,255,0.6)', textAlign: 'center', marginTop: 4 },
  demoBar: { backgroundColor: 'rgba(0,0,0,0.3)', padding: 12, paddingBottom: 24 },
  demoLabel: { fontSize: 10, color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginBottom: 8, fontWeight: '600', letterSpacing: 0.5 },
  demoButtons: { flexDirection: 'row', gap: 6, justifyContent: 'center', flexWrap: 'wrap' },
  demoBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  demoBtnText: { fontSize: 11, fontWeight: '600', color: colors.white },
  manualRow: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 4 },
  manualInput: { flex: 1, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 6, paddingHorizontal: 14, paddingVertical: 7, color: colors.white, fontSize: 13 },
  });
}
