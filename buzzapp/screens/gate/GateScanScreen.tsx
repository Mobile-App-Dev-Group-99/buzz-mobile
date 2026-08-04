import { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, TextInput, StatusBar } from 'react-native';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi, biometricApi } from '../../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, CategoryKey } from '../../src/context/ThemeContext';
import { AnimatedIcon, CategoryBadge, GlassCard } from '../../src/components/UIComponents';
import { fingerprintService, ScannerDevice } from '../../src/services/fingerprint';

type ScanState = 'idle' | 'scanning' | 'matched' | 'unknown' | 'duplicate' | 'late' | 'exeat_warning' | 'departed';
type ScannerConnState = 'disconnected' | 'connecting' | 'connected' | 'error';

export default function GateScanScreen({ onLogout }: { onLogout?: () => void }) {
  const { colors } = useTheme();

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
      const verifyRes = await biometricApi.verify(matchedId);
      const student = verifyRes.data;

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

  function getStatusCategory(): CategoryKey {
    switch (scanState) {
      case 'matched': return 'positive';
      case 'late': return 'warning';
      case 'unknown': return 'negative';
      case 'duplicate': return 'warning';
      case 'exeat_warning': return 'negative';
      case 'departed': return 'info';
      case 'scanning': return 'info';
      default: return 'info';
    }
  }

  function getStatusColor() {
    const cat = CATEGORY[getStatusCategory()];
    return cat.icon;
  }

  function getStatusBg() {
    const cat = CATEGORY[getStatusCategory()];
    return cat.tintBg;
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
      case 'matched': return 'checkmark-circle-outline';
      case 'late': return 'time-outline';
      case 'unknown': case 'exeat_warning': return 'alert-circle-outline';
      case 'duplicate': return 'repeat';
      case 'departed': return 'log-out-outline';
      case 'scanning': return 'finger-print';
      default: return 'finger-print-outline';
    }
  }

  function getScannerStatusColor() {
    switch (scannerState) {
      case 'connected': return CATEGORY.positive.icon;
      case 'connecting': return CATEGORY.warning.icon;
      case 'error': return CATEGORY.negative.icon;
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
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgScreenSurface} />

      {/* Header */}
      <View style={[s.header, { backgroundColor: colors.bgScreenSurface, borderBottomColor: colors.divider }]}>
        <View style={s.headerLeft}>
          <View style={[s.logoMark, { backgroundColor: CATEGORY.positive.icon }]}>
            <AnimatedIcon iconName="shield" category="positive" containerSize={34} containerRadius={10} size={18} showGlow={false} showFloat={false} />
          </View>
          <View>
            <Text style={[s.logoText, { color: colors.textPrimary }]}>Gate Terminal</Text>
            <Text style={[s.schoolName, { color: colors.textSecondary }]}>{schoolName} · {gateName}</Text>
          </View>
        </View>
        <View style={s.headerRight}>
          <View style={[s.scannerPill, { backgroundColor: colors.bgInput, borderColor: colors.borderInput }]}>
            <View style={[s.scannerDot, { backgroundColor: getScannerStatusColor() }]} />
            <Text style={[s.scannerStatusText, { color: colors.textSecondary }]}>
              {getScannerStatusLabel()}
            </Text>
          </View>
          <Text style={[s.timeText, { color: colors.textSecondary, fontVariant: ['tabular-nums'] }]}>{currentTime}</Text>
          <TouchableOpacity
            style={[s.logoutBtn, { backgroundColor: CATEGORY.negative.tintBg, borderColor: CATEGORY.negative.ring + '40' }]}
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
            <AnimatedIcon iconName="log-out-outline" category="negative" containerSize={32} containerRadius={10} size={15} showGlow={false} showFloat={false} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main content */}
      <TabBarAwareScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={s.body}>

        {/* IDLE STATE - No Scanner */}
        {scanState === 'idle' && scannerState !== 'connected' && (
          <View style={s.idleContainer}>
            <AnimatedIcon iconName="scan" category="info" containerSize={120} containerRadius={28} size={40} />
            <Text style={[s.idleTitle, { color: colors.textPrimary }]}>Connect Fingerprint Scanner</Text>
            <Text style={[s.idleSub, { color: colors.textSecondary }]}>Plug in a USB fingerprint scanner and tap connect below</Text>

            {scannerState === 'error' && scannerError && (
              <View style={[s.errorBanner, { backgroundColor: CATEGORY.negative.tintBg }]}>
                <AnimatedIcon iconName="alert-circle" category="negative" containerSize={28} containerRadius={8} size={14} showGlow={false} showFloat={false} />
                <Text style={[s.errorText, { color: CATEGORY.negative.icon }]}>{scannerError}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[s.connectBtn, { backgroundColor: CATEGORY.positive.icon }, scannerState === 'connecting' && { opacity: 0.5 }]}
              onPress={connectScanner}
              disabled={scannerState === 'connecting'}
            >
              <AnimatedIcon iconName={scannerState === 'connecting' ? 'time' : 'link'} category="positive" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
              <Text style={s.connectBtnText}>
                {scannerState === 'connecting' ? 'Connecting...' : 'Connect Scanner'}
              </Text>
            </TouchableOpacity>

            {scannerState === 'error' && (
              <TouchableOpacity style={[s.retryBtn, { backgroundColor: colors.bgInput, borderColor: colors.borderInput }]} onPress={connectScanner}>
                <AnimatedIcon iconName="time" category="info" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                <Text style={[s.retryBtnText, { color: colors.textSecondary }]}>Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* IDLE STATE - Scanner Connected */}
        {scanState === 'idle' && scannerState === 'connected' && (
          <View style={s.idleContainer}>
            <View style={s.scanRingContainer}>
              <Animated.View style={[s.scanRingOuter, { transform: [{ scale: pulseAnim2 }], borderColor: CATEGORY.positive.glow }]} />
              <Animated.View style={[s.scanRingMiddle, { transform: [{ scale: pulseAnim }], borderColor: CATEGORY.positive.ring + '40' }]}>
                <View style={[s.scanRingInner, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
                  <AnimatedIcon iconName="finger-print" category="positive" containerSize={110} containerRadius={55} size={48} showGlow={false} showFloat={false} />
                </View>
              </Animated.View>
            </View>
            <Text style={[s.idleTitle, { color: colors.textPrimary }]}>Ready to Scan</Text>
            <Text style={[s.idleSub, { color: colors.textSecondary }]}>Place thumb on the fingerprint scanner</Text>
            <TouchableOpacity style={[s.triggerBtn, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]} onPress={triggerIdentify}>
              <AnimatedIcon iconName="finger-print-outline" category="positive" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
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
                <View style={[s.scanRingInner, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
                  <AnimatedIcon iconName="finger-print" category={getStatusCategory()} containerSize={110} containerRadius={55} size={48} showGlow={false} showFloat={false} />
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
            <GlassCard style={s.resultCard}>
              <View style={[s.resultCardHeader, { backgroundColor: getStatusBg() }]}>
                <View style={[s.photoCircle, { backgroundColor: getStatusColor(), borderColor: getStatusBg() }]}>
                  <Text style={s.photoText}>{currentResult.photoInitials}</Text>
                </View>
                <CategoryBadge category={getStatusCategory()} label={getStatusMessage()} size="md" />
              </View>

              <View style={s.resultCardBody}>
                <Text style={[s.studentName, { color: colors.textPrimary }]}>{currentResult.studentName}</Text>
                <Text style={[s.studentClass, { color: colors.textSecondary }]}>{currentResult.className} · {currentResult.studentCode}</Text>

                <View style={[s.divider, { backgroundColor: colors.divider }]} />

                <View style={s.resultMetaRow}>
                  <View style={s.resultMetaItem}>
                    <AnimatedIcon iconName="time-outline" category="info" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                    <Text style={[s.resultMetaText, { color: colors.textSecondary }]}>{currentResult.time}</Text>
                  </View>
                  <View style={s.resultMetaItem}>
                    <AnimatedIcon iconName={currentResult.eventType === 'ARRIVAL' ? 'arrow-up-circle-outline' : 'log-out-outline'} category="info" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                    <Text style={[s.resultMetaText, { color: colors.textSecondary }]}>{currentResult.eventType === 'ARRIVAL' ? 'Arrival' : 'Departure'}</Text>
                  </View>
                  <View style={s.resultMetaItem}>
                    <AnimatedIcon iconName="notifications-outline" category="positive" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                    <Text style={[s.resultMetaText, { color: colors.textSecondary }]}>Parent notified</Text>
                  </View>
                </View>
              </View>
            </GlassCard>
          </Animated.View>
        )}

        {/* UNKNOWN FINGERPRINT */}
        {scanState === 'unknown' && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <GlassCard style={s.resultCard}>
              <View style={[s.resultCardHeader, { backgroundColor: CATEGORY.negative.tintBg }]}>
                <View style={[s.photoCircle, { backgroundColor: CATEGORY.negative.icon, borderColor: CATEGORY.negative.tintBg }]}>
                  <Text style={s.photoText}>??</Text>
                </View>
                <CategoryBadge category="negative" label={getStatusMessage()} size="md" />
              </View>

              <View style={s.resultCardBody}>
                <Text style={[s.studentName, { color: colors.textPrimary }]}>Unknown Fingerprint</Text>
                <Text style={[s.studentClass, { color: colors.textSecondary }]}>No match found in database</Text>

                <View style={[s.divider, { backgroundColor: colors.divider }]} />

                <View style={s.alertRow}>
                  <AnimatedIcon iconName="shield-outline" category="negative" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                  <Text style={[s.alertNote, { color: CATEGORY.negative.icon }]}>Admin has been notified · Do not allow entry</Text>
                </View>
              </View>
            </GlassCard>
          </Animated.View>
        )}

        {/* DUPLICATE SCAN */}
        {scanState === 'duplicate' && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <GlassCard style={s.resultCard}>
              <View style={[s.resultCardHeader, { backgroundColor: CATEGORY.warning.tintBg }]}>
                <View style={[s.photoCircle, { backgroundColor: CATEGORY.warning.icon, borderColor: CATEGORY.warning.tintBg }]}>
                  <Text style={s.photoText}>{currentResult.photoInitials}</Text>
                </View>
                <CategoryBadge category="warning" label={getStatusMessage()} size="md" />
              </View>

              <View style={s.resultCardBody}>
                <Text style={[s.studentName, { color: colors.textPrimary }]}>{currentResult.studentName}</Text>
                <Text style={[s.studentClass, { color: colors.textSecondary }]}>{currentResult.className}</Text>

                <View style={[s.divider, { backgroundColor: colors.divider }]} />

                <View style={s.alertRow}>
                  <AnimatedIcon iconName="time-outline" category="warning" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                  <Text style={[s.alertNote, { color: CATEGORY.warning.icon }]}>Scanned within the last 15 minutes · Ignored</Text>
                </View>
              </View>
            </GlassCard>
          </Animated.View>
        )}

        {/* EXEAT WARNING */}
        {scanState === 'exeat_warning' && (
          <Animated.View style={[s.resultContainer, { opacity: fadeAnim }]}>
            <GlassCard style={s.resultCard}>
              <View style={[s.resultCardHeader, { backgroundColor: CATEGORY.negative.tintBg }]}>
                <View style={[s.photoCircle, { backgroundColor: CATEGORY.negative.icon, borderColor: CATEGORY.negative.tintBg }]}>
                  <Text style={s.photoText}>{currentResult.photoInitials}</Text>
                </View>
                <CategoryBadge category="negative" label={getStatusMessage()} size="md" />
              </View>

              <View style={s.resultCardBody}>
                <Text style={[s.studentName, { color: colors.textPrimary }]}>{currentResult.studentName}</Text>
                <Text style={[s.studentClass, { color: colors.textSecondary }]}>{currentResult.className}</Text>

                <View style={[s.divider, { backgroundColor: colors.divider }]} />

                <View style={s.alertRow}>
                  <AnimatedIcon iconName="document-text-outline" category="negative" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                  <Text style={[s.alertNote, { color: CATEGORY.negative.icon }]}>Do not allow exit · Contact house master</Text>
                </View>
              </View>
            </GlassCard>
          </Animated.View>
        )}

      </View>

      {/* Demo buttons + manual scan */}
      <View style={[s.demoBar, { backgroundColor: colors.bgScreenSurface, borderTopColor: colors.divider }]}>
        {__DEV__ && (
          <>
            <Text style={[s.demoLabel, { color: colors.textMuted }]}>DEMO — Simulate scan:</Text>
            <View style={s.demoButtons}>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: CATEGORY.positive.icon }]} onPress={() => simulateScan('matched')}>
                <AnimatedIcon iconName="checkmark" category="positive" containerSize={20} containerRadius={5} size={10} showGlow={false} showFloat={false} />
                <Text style={s.demoBtnText}>Match</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: CATEGORY.warning.icon }]} onPress={() => simulateScan('late')}>
                <AnimatedIcon iconName="time" category="warning" containerSize={20} containerRadius={5} size={10} showGlow={false} showFloat={false} />
                <Text style={s.demoBtnText}>Late</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: CATEGORY.info.icon }]} onPress={() => simulateScan('departed')}>
                <AnimatedIcon iconName="log-out" category="info" containerSize={20} containerRadius={5} size={10} showGlow={false} showFloat={false} />
                <Text style={s.demoBtnText}>Depart</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: CATEGORY.negative.icon }]} onPress={() => simulateScan('unknown')}>
                <AnimatedIcon iconName="alert-circle" category="negative" containerSize={20} containerRadius={5} size={10} showGlow={false} showFloat={false} />
                <Text style={s.demoBtnText}>Unknown</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: CATEGORY.warning.icon }]} onPress={() => simulateScan('duplicate')}>
                <AnimatedIcon iconName="time" category="warning" containerSize={20} containerRadius={5} size={10} showGlow={false} showFloat={false} />
                <Text style={s.demoBtnText}>Duplicate</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.demoBtn, { backgroundColor: CATEGORY.negative.icon }]} onPress={() => simulateScan('exeat_warning')}>
                <AnimatedIcon iconName="alert-circle" category="negative" containerSize={20} containerRadius={5} size={10} showGlow={false} showFloat={false} />
                <Text style={s.demoBtnText}>No Exeat</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
        <Text style={[s.demoLabel, { marginTop: 10, color: colors.textMuted }]}>MANUAL — Enter student ID:</Text>
        <View style={s.manualRow}>
          <TextInput
            style={[s.manualInput, { backgroundColor: colors.bgInput, color: colors.textPrimary, borderColor: colors.borderInput }]}
            placeholder="Student ID"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={manualId}
            onChangeText={setManualId}
            editable={!scanningManual}
          />
          <TouchableOpacity
            style={[s.demoBtn, { backgroundColor: CATEGORY.positive.icon, paddingHorizontal: 16 }]}
            onPress={handleManualScan}
            disabled={scanningManual || !manualId.trim()}
          >
            <AnimatedIcon iconName="finger-print-outline" category="positive" containerSize={20} containerRadius={5} size={10} showGlow={false} showFloat={false} />
            <Text style={s.demoBtnText}>{scanningManual ? '...' : 'Scan'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TabBarAwareScrollView>

    </View>
  );
}

const s = StyleSheet.create({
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
  scrollContent: { flexGrow: 1 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.xl },

  idleContainer: { alignItems: 'center', gap: 16, width: '100%', maxWidth: 360 },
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
    overflow: 'hidden',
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
