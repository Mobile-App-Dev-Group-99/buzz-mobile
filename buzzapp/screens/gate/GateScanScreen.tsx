import { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, TextInput, StatusBar } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi, biometricApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle } from '../../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { fingerprintService, ScannerDevice } from '../../src/services/fingerprint';

type ScanState = 'idle' | 'scanning' | 'matched' | 'unknown' | 'duplicate' | 'late' | 'exeat_warning' | 'departed';
type ScannerConnState = 'disconnected' | 'connecting' | 'connected' | 'error';

export default function GateScanScreen({ onLogout }: { onLogout?: () => void }) {
  const { colors } = useTheme();
  const s = styles(colors);

  const [scanState, setScanState] = useState<ScanState>('idle');
  const [currentResult, setCurrentResult] = useState<any>({});
  const [pulseAnim] = useState(new Animated.Value(1));
  const [pulseAnim2] = useState(new Animated.Value(1));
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
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseAnim, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
            Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(pulseAnim2, { toValue: 1.3, duration: 1200, useNativeDriver: true }),
            Animated.timing(pulseAnim2, { toValue: 1, duration: 1200, useNativeDriver: true }),
          ]),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
      pulseAnim2.stopAnimation();
      pulseAnim2.setValue(1);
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

  function getStatusColor() {
    switch (scanState) {
      case 'matched': return colors.green;
      case 'late': return colors.amber;
      case 'unknown': return colors.red;
      case 'duplicate': return colors.amber;
      case 'exeat_warning': return colors.red;
      case 'departed': return ACCENT.blue.color;
      case 'scanning': return colors.borderInput;
      default: return colors.borderInput;
    }
  }

  function getStatusBg() {
    switch (scanState) {
      case 'matched': return colors.greenLight;
      case 'late': return colors.amberLight;
      case 'unknown': case 'exeat_warning': return colors.redLight;
      case 'duplicate': return colors.amberLight;
      case 'departed': return '#E8F0FE';
      default: return 'transparent';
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

  function getStatusIcon() {
    switch (scanState) {
      case 'matched': return 'checkmark-circle' as const;
      case 'late': return 'time' as const;
      case 'unknown': case 'exeat_warning': return 'warning' as const;
      case 'duplicate': return 'repeat' as const;
      case 'departed': return 'log-out' as const;
      case 'scanning': return 'finger-print' as const;
      default: return 'finger-print-outline' as const;
    }
  }

  function getScannerStatusColor() {
    switch (scannerState) {
      case 'connected': return colors.green;
      case 'connecting': return colors.amber;
      case 'error': return colors.red;
      default: return colors.textSecondary;
    }
  }

  function getScannerStatusLabel() {
    switch (scannerState) {
      case 'connected': return scannerDevice?.deviceName || 'USB Scanner';
      case 'connecting': return 'Connecting...';
      case 'error': return 'Error';
      default: return 'No Scanner';
    }
  }

  return (
    <View style={[s.root, { backgroundColor: colors.bgApp }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.dark} />

      {/* Header */}
      <View style={[s.header, { backgroundColor: colors.dark, borderBottomColor: 'rgba(255,255,255,0.06)' }]}>
        <View style={s.headerLeft}>
          <View style={[s.logoMark, { backgroundColor: ACCENT.green.color }]}>
            <Ionicons name="shield-checkmark" size={18} color="#fff" />
          </View>
          <View>
            <Text style={[s.logoText, { color: '#fff' }]}>Gate Terminal</Text>
            <Text style={[s.schoolName, { color: 'rgba(255,255,255,0.45)' }]}>{schoolName} · {gateName}</Text>
          </View>
        </View>
        <View style={s.headerRight}>
          <View style={[s.scannerPill, { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.08)' }]}>
            <View style={[s.scannerDot, { backgroundColor: getScannerStatusColor() }]} />
            <Text style={[s.scannerStatusText, { color: 'rgba(255,255,255,0.6)' }]}>
              {getScannerStatusLabel()}
            </Text>
          </View>
          <Text style={[s.timeText, { color: 'rgba(255,255,255,0.5)', fontVariant: ['tabular-nums'] }]}>{currentTime}</Text>
          <TouchableOpacity
            style={[s.logoutBtn, { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.08)' }]}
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
            <Ionicons name="log-out-outline" size={15} color="rgba(255,255,255,0.6)" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main content */}
      <View style={s.body}>

        {/* IDLE STATE - No Scanner */}
        {scanState === 'idle' && scannerState !== 'connected' && (
          <View style={s.idleContainer}>
            <View style={[s.connectIconWrap, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }]}>
              <View style={[s.connectIconInner, { backgroundColor: 'rgba(255,255,255,0.04)' }]}>
                <Ionicons name="hardware-chip-outline" size={40} color={colors.textSecondary} />
              </View>
            </View>
            <Text style={[s.idleTitle, { color: colors.textPrimary }]}>Connect Fingerprint Scanner</Text>
            <Text style={[s.idleSub, { color: colors.textSecondary }]}>Plug in a USB fingerprint scanner and tap connect below</Text>

            {scannerState === 'error' && scannerError && (
              <View style={[s.errorBanner, { backgroundColor: colors.redLight, borderColor: 'rgba(255,80,80,0.15)' }]}>
                <Ionicons name="alert-circle" size={16} color={colors.red} />
                <Text style={[s.errorText, { color: colors.red }]}>{scannerError}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[s.connectBtn, { backgroundColor: ACCENT.green.color }, scannerState === 'connecting' && { opacity: 0.5 }]}
              onPress={connectScanner}
              disabled={scannerState === 'connecting'}
            >
              <Ionicons name={scannerState === 'connecting' ? 'sync' : 'link'} size={16} color="#fff" />
              <Text style={s.connectBtnText}>
                {scannerState === 'connecting' ? 'Connecting...' : 'Connect Scanner'}
              </Text>
            </TouchableOpacity>

            {scannerState === 'error' && (
              <TouchableOpacity style={[s.retryBtn, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }]} onPress={connectScanner}>
                <Ionicons name="refresh" size={14} color={colors.textSecondary} />
                <Text style={[s.retryBtnText, { color: colors.textSecondary }]}>Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* IDLE STATE - Scanner Connected */}
        {scanState === 'idle' && scannerState === 'connected' && (
          <View style={s.idleContainer}>
            <View style={s.scanRingContainer}>
              <Animated.View style={[s.scanRingOuter, { transform: [{ scale: pulseAnim2 }], borderColor: 'rgba(255,255,255,0.06)' }]} />
              <Animated.View style={[s.scanRingMiddle, { transform: [{ scale: pulseAnim }], borderColor: 'rgba(255,255,255,0.12)' }]}>
                <View style={[s.scanRingInner, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }]}>
                  <Ionicons name="finger-print" size={48} color={ACCENT.green.color} />
                </View>
              </Animated.View>
            </View>
            <Text style={[s.idleTitle, { color: colors.textPrimary }]}>Ready to Scan</Text>
            <Text style={[s.idleSub, { color: colors.textSecondary }]}>Place thumb on the fingerprint scanner</Text>
            <TouchableOpacity style={[s.triggerBtn, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }]} onPress={triggerIdentify}>
              <Ionicons name="finger-print-outline" size={16} color={colors.textPrimary} />
              <Text style={[s.triggerBtnText, { color: colors.textPrimary }]}>Tap to Scan Manually</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.disconnectBtn} onPress={disconnectScanner}>
              <Text style={[s.disconnectBtnText, { color: colors.textSecondary }]}>Disconnect Scanner</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* SCANNING STATE */}
        {scanState === 'scanning' && (
          <View style={s.idleContainer}>
            <View style={s.scanRingContainer}>
              <View style={[s.scanRingMiddle, { borderColor: getStatusColor() }]}>
                <View style={[s.scanRingInner, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }]}>
                  <Ionicons name="finger-print" size={48} color={getStatusColor()} />
                </View>
              </View>
            </View>
            <Text style={[s.idleTitle, { color: colors.textPrimary }]}>Scanning...</Text>
            <Text style={[s.idleSub, { color: colors.textSecondary }]}>Matching fingerprint — please wait</Text>
          </View>
        )}

        {/* MATCHED / LATE / DEPARTED */}
        {(scanState === 'matched' || scanState === 'late' || scanState === 'departed') && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <View style={s.resultCard}>
              <View style={[s.resultCardHeader, { backgroundColor: getStatusBg() }]}>
                <View style={[s.photoCircle, { backgroundColor: getStatusColor(), borderColor: getStatusBg() }]}>
                  <Text style={s.photoText}>{currentResult.photoInitials}</Text>
                </View>
                <View style={[s.statusBadge, { backgroundColor: getStatusColor() }]}>
                  <Ionicons name={getStatusIcon()} size={13} color="#fff" />
                  <Text style={s.statusBadgeText}>{getStatusMessage()}</Text>
                </View>
              </View>

              <View style={s.resultCardBody}>
                <Text style={[s.studentName, { color: colors.textPrimary }]}>{currentResult.studentName}</Text>
                <Text style={[s.studentClass, { color: colors.textSecondary }]}>{currentResult.className} · {currentResult.studentCode}</Text>

                <View style={[s.divider, { backgroundColor: colors.borderCard }]} />

                <View style={s.resultMetaRow}>
                  <View style={s.resultMetaItem}>
                    <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                    <Text style={[s.resultMetaText, { color: colors.textSecondary }]}>{currentResult.time}</Text>
                  </View>
                  <View style={s.resultMetaItem}>
                    <Ionicons name={currentResult.eventType === 'ARRIVAL' ? 'log-in-outline' : 'log-out-outline'} size={14} color={colors.textSecondary} />
                    <Text style={[s.resultMetaText, { color: colors.textSecondary }]}>{currentResult.eventType === 'ARRIVAL' ? 'Arrival' : 'Departure'}</Text>
                  </View>
                  <View style={s.resultMetaItem}>
                    <Ionicons name="notifications-outline" size={14} color={colors.textSecondary} />
                    <Text style={[s.resultMetaText, { color: colors.textSecondary }]}>Parent notified</Text>
                  </View>
                </View>
              </View>
            </View>
          </Animated.View>
        )}

        {/* UNKNOWN FINGERPRINT */}
        {scanState === 'unknown' && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <View style={s.resultCard}>
              <View style={[s.resultCardHeader, { backgroundColor: colors.redLight }]}>
                <View style={[s.photoCircle, { backgroundColor: colors.red, borderColor: colors.redLight }]}>
                  <Ionicons name="help" size={32} color="#fff" />
                </View>
                <View style={[s.statusBadge, { backgroundColor: colors.red }]}>
                  <Ionicons name="warning" size={13} color="#fff" />
                  <Text style={s.statusBadgeText}>{getStatusMessage()}</Text>
                </View>
              </View>

              <View style={s.resultCardBody}>
                <Text style={[s.studentName, { color: colors.textPrimary }]}>Unknown Fingerprint</Text>
                <Text style={[s.studentClass, { color: colors.textSecondary }]}>No match found in database</Text>

                <View style={[s.divider, { backgroundColor: colors.borderCard }]} />

                <View style={s.alertRow}>
                  <Ionicons name="shield-checkmark-outline" size={14} color={colors.red} />
                  <Text style={[s.alertNote, { color: colors.red }]}>Admin has been notified · Do not allow entry</Text>
                </View>
              </View>
            </View>
          </Animated.View>
        )}

        {/* DUPLICATE SCAN */}
        {scanState === 'duplicate' && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <View style={s.resultCard}>
              <View style={[s.resultCardHeader, { backgroundColor: colors.amberLight }]}>
                <View style={[s.photoCircle, { backgroundColor: colors.amber, borderColor: colors.amberLight }]}>
                  <Text style={s.photoText}>{currentResult.photoInitials}</Text>
                </View>
                <View style={[s.statusBadge, { backgroundColor: colors.amber }]}>
                  <Ionicons name="repeat" size={13} color="#fff" />
                  <Text style={s.statusBadgeText}>{getStatusMessage()}</Text>
                </View>
              </View>

              <View style={s.resultCardBody}>
                <Text style={[s.studentName, { color: colors.textPrimary }]}>{currentResult.studentName}</Text>
                <Text style={[s.studentClass, { color: colors.textSecondary }]}>{currentResult.className}</Text>

                <View style={[s.divider, { backgroundColor: colors.borderCard }]} />

                <View style={s.alertRow}>
                  <Ionicons name="time-outline" size={14} color={colors.amber} />
                  <Text style={[s.alertNote, { color: colors.amber }]}>Scanned within the last 15 minutes · Ignored</Text>
                </View>
              </View>
            </View>
          </Animated.View>
        )}

        {/* EXEAT WARNING */}
        {scanState === 'exeat_warning' && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <View style={s.resultCard}>
              <View style={[s.resultCardHeader, { backgroundColor: colors.redLight }]}>
                <View style={[s.photoCircle, { backgroundColor: colors.red, borderColor: colors.redLight }]}>
                  <Ionicons name="close" size={32} color="#fff" />
                </View>
                <View style={[s.statusBadge, { backgroundColor: colors.red }]}>
                  <Ionicons name="warning" size={13} color="#fff" />
                  <Text style={s.statusBadgeText}>{getStatusMessage()}</Text>
                </View>
              </View>

              <View style={s.resultCardBody}>
                <Text style={[s.studentName, { color: colors.textPrimary }]}>{currentResult.studentName}</Text>
                <Text style={[s.studentClass, { color: colors.textSecondary }]}>{currentResult.className}</Text>

                <View style={[s.divider, { backgroundColor: colors.borderCard }]} />

                <View style={s.alertRow}>
                  <Ionicons name="document-text-outline" size={14} color={colors.red} />
                  <Text style={[s.alertNote, { color: colors.red }]}>Do not allow exit · Contact house master</Text>
                </View>
              </View>
            </View>
          </Animated.View>
        )}

      </View>

      {/* Demo buttons + manual scan */}
      <View style={[s.demoBar, { backgroundColor: colors.dark, borderTopColor: 'rgba(255,255,255,0.06)' }]}>
        {__DEV__ && (
          <>
            <Text style={[s.demoLabel, { color: 'rgba(255,255,255,0.3)' }]}>DEMO — Simulate scan:</Text>
            <View style={s.demoButtons}>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.green }]} onPress={() => simulateScan('matched')}>
                <Ionicons name="checkmark" size={12} color="#fff" />
                <Text style={s.demoBtnText}>Match</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.amber }]} onPress={() => simulateScan('late')}>
                <Ionicons name="time" size={12} color="#fff" />
                <Text style={s.demoBtnText}>Late</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: ACCENT.blue.color }]} onPress={() => simulateScan('departed')}>
                <Ionicons name="log-out" size={12} color="#fff" />
                <Text style={s.demoBtnText}>Depart</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.red }]} onPress={() => simulateScan('unknown')}>
                <Ionicons name="help" size={12} color="#fff" />
                <Text style={s.demoBtnText}>Unknown</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.amber }]} onPress={() => simulateScan('duplicate')}>
                <Ionicons name="repeat" size={12} color="#fff" />
                <Text style={s.demoBtnText}>Duplicate</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: colors.red }]} onPress={() => simulateScan('exeat_warning')}>
                <Ionicons name="warning" size={12} color="#fff" />
                <Text style={s.demoBtnText}>No Exeat</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
        <Text style={[s.demoLabel, { marginTop: 10, color: 'rgba(255,255,255,0.3)' }]}>MANUAL — Enter student ID:</Text>
        <View style={s.manualRow}>
          <TextInput
            style={[s.manualInput, { backgroundColor: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.08)' }]}
            placeholder="Student ID"
            placeholderTextColor="rgba(255,255,255,0.25)"
            keyboardType="numeric"
            value={manualId}
            onChangeText={setManualId}
            editable={!scanningManual}
          />
          <TouchableOpacity
            style={[s.demoBtn, { backgroundColor: ACCENT.green.color, paddingHorizontal: 16 }]}
            onPress={handleManualScan}
            disabled={scanningManual || !manualId.trim()}
          >
            <Ionicons name="finger-print-outline" size={12} color="#fff" />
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
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 50,
      paddingHorizontal: SPACING.lg,
      paddingBottom: 14,
      borderBottomWidth: 1,
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    logoMark: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoText: { fontSize: 13, fontWeight: '700' },
    schoolName: { fontSize: 11, marginTop: 1 },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    scannerPill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
      gap: 6,
      borderWidth: 1,
    },
    scannerDot: { width: 7, height: 7, borderRadius: 4 },
    scannerStatusText: { fontSize: 10, fontWeight: '600' },
    timeText: { fontSize: 12 },
    logoutBtn: {
      width: 32,
      height: 32,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
    },
    body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.xl },

    idleContainer: { alignItems: 'center', gap: 16, width: '100%', maxWidth: 360 },
    connectIconWrap: {
      width: 120,
      height: 120,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
    },
    connectIconInner: {
      width: 80,
      height: 80,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    idleTitle: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
    idleSub: { fontSize: 13, textAlign: 'center', lineHeight: 18 },
    connectBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 28,
      paddingVertical: 12,
      borderRadius: RADIUS.lg,
    },
    connectBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
    retryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 18,
      paddingVertical: 8,
      borderRadius: RADIUS.md,
      borderWidth: 1,
    },
    retryBtnText: { fontSize: 12, fontWeight: '600' },
    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      borderRadius: RADIUS.md,
      paddingHorizontal: 14,
      paddingVertical: 10,
      width: '100%',
    },
    errorText: { fontSize: 12, flex: 1 },

    scanRingContainer: { position: 'relative', width: 180, height: 180, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    scanRingOuter: {
      position: 'absolute',
      width: 180,
      height: 180,
      borderRadius: 90,
      borderWidth: 1,
    },
    scanRingMiddle: {
      width: 150,
      height: 150,
      borderRadius: 75,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scanRingInner: {
      width: 110,
      height: 110,
      borderRadius: 55,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    triggerBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 22,
      paddingVertical: 10,
      borderRadius: RADIUS.md,
      borderWidth: 1,
    },
    triggerBtnText: { fontSize: 13, fontWeight: '600' },
    disconnectBtn: { paddingVertical: 6 },
    disconnectBtnText: { fontSize: 11, textDecorationLine: 'underline' },

    resultContainer: { alignItems: 'center', width: '100%', maxWidth: 380 },
    resultCard: {
      width: '100%',
      borderRadius: RADIUS.xl,
      backgroundColor: colors.bgCard,
      borderWidth: 1,
      borderColor: colors.borderCard,
      overflow: 'hidden',
      ...shadowStyle,
    },
    resultCardHeader: {
      alignItems: 'center',
      paddingVertical: SPACING.lg,
      gap: 12,
    },
    photoCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 3,
    },
    photoText: { fontSize: 24, fontWeight: '700', color: '#fff' },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 20,
    },
    statusBadgeText: { fontSize: 11, fontWeight: '700', color: '#fff', letterSpacing: 0.5 },
    resultCardBody: {
      padding: SPACING.lg,
      alignItems: 'center',
      gap: 8,
    },
    studentName: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
    studentClass: { fontSize: 13, textAlign: 'center' },
    divider: { width: '100%', height: 1, marginVertical: 4 },
    resultMetaRow: { flexDirection: 'row', gap: 16, flexWrap: 'wrap', justifyContent: 'center' },
    resultMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    resultMetaText: { fontSize: 11 },
    alertRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    alertNote: { fontSize: 12, textAlign: 'center' },

    demoBar: {
      padding: SPACING.md,
      paddingBottom: 28,
      borderTopWidth: 1,
    },
    demoLabel: { fontSize: 10, textAlign: 'center', marginBottom: 8, fontWeight: '600', letterSpacing: 0.5 },
    demoButtons: { flexDirection: 'row', gap: 5, justifyContent: 'center', flexWrap: 'wrap' },
    demoBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: RADIUS.sm,
    },
    demoBtnText: { fontSize: 10, fontWeight: '600', color: '#fff' },
    manualRow: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 4 },
    manualInput: {
      flex: 1,
      borderRadius: RADIUS.md,
      paddingHorizontal: 14,
      paddingVertical: 8,
      fontSize: 13,
      borderWidth: 1,
    },
  });
}
