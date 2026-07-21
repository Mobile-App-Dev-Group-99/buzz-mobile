import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi, safetyApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#BA7517', amberLight: '#FAEEDA',
  red: '#A32D2D', redLight: '#FCEBEB', blueLight: '#E6F1FB',
  gray: '#F7F6F2', white: '#ffffff', textPrimary: '#1a1a18', textSecondary: '#888888',
};

const REASONS = [
  { id: '1', label: 'Home Weekend', icon: '🏠' },
  { id: '2', label: 'Medical', icon: '🏥' },
  { id: '3', label: 'Family Emergency', icon: '👨‍👩‍👧' },
  { id: '4', label: 'Bereavement', icon: '🕊️' },
  { id: '5', label: 'Other', icon: '📝' },
];

function getHistoryStyle(status: string) {
  const s = status?.toUpperCase() || '';
  if (s === 'RETURNED') return { bg: COLORS.greenLight, text: COLORS.greenDark, label: 'Returned' };
  if (s === 'APPROVED') return { bg: COLORS.greenLight, text: COLORS.greenDark, label: 'Approved' };
  if (s === 'PENDING') return { bg: COLORS.amberLight, text: COLORS.amber, label: 'Pending' };
  if (s === 'DENIED') return { bg: COLORS.redLight, text: COLORS.red, label: 'Denied' };
  return { bg: '#F1EFE8', text: '#666', label: status || 'Unknown' };
}

export default function StudentExeatScreen() {
  const [activeTab, setActiveTab] = useState<'request' | 'history'>('request');
  const [selectedReason, setSelectedReason] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [studentId, setStudentId] = useState<number | null>(null);
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const meRes = await attendanceApi.get('/api/student/me');
        setStudentId(meRes.data.id);
        setStudentName(`${meRes.data.firstName} ${meRes.data.lastName}`);
        setStudentClass(meRes.data.className);

        const exeatRes = await safetyApi.get(`/api/exeat/student/${meRes.data.id}`);
        setHistory(exeatRes.data || []);
      } catch (e) { }
      setLoading(false);
    })();
  }, []);

  async function handleSubmit() {
    if (!selectedReason || !studentId) return;
    try {
      await safetyApi.post('/api/exeat/create', {
        studentId,
        reason: REASONS.find(r => r.id === selectedReason)?.label || selectedReason,
        notes,
      });
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setSelectedReason('');
        setNotes('');
        setActiveTab('history');
      }, 2000);
    } catch (e) {
      setSubmitted(false);
      setActiveTab('history');
    }
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}><Text style={styles.logoIcon}>👆</Text></View>
            <Text style={styles.logoText}>BuzzApp</Text>
          </View>
        </View>
        <Text style={styles.title}>Exeat Requests</Text>
        <Text style={styles.subtitle}>{studentName || 'Loading...'} · {studentClass}</Text>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'request' && styles.tabActive]}
          onPress={() => setActiveTab('request')}
        >
          <Text style={[styles.tabText, activeTab === 'request' && styles.tabTextActive]}>New Request</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'history' && styles.tabActive]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
            History ({history.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {activeTab === 'request' && (
          <View>
            {submitted ? (
              <View style={styles.successCard}>
                <Text style={styles.successIcon}>✅</Text>
                <Text style={styles.successTitle}>Request Submitted!</Text>
                <Text style={styles.successSub}>Your teacher will review and approve your exeat request shortly.</Text>
              </View>
            ) : (
              <View>
                <View style={styles.infoCard}>
                  <Text style={styles.infoIcon}>ℹ️</Text>
                  <Text style={styles.infoText}>
                    Submit your exeat request here. Your teacher must approve it before you can leave school premises.
                  </Text>
                </View>

                <Text style={styles.sectionLabel}>REASON FOR EXEAT</Text>
                <View style={styles.reasonGrid}>
                  {REASONS.map(reason => (
                    <TouchableOpacity
                      key={reason.id}
                      style={[styles.reasonCard, selectedReason === reason.id && styles.reasonCardActive]}
                      onPress={() => setSelectedReason(reason.id)}
                    >
                      <Text style={styles.reasonIcon}>{reason.icon}</Text>
                      <Text style={[styles.reasonLabel, selectedReason === reason.id && styles.reasonLabelActive]}>
                        {reason.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.sectionLabel}>ADDITIONAL NOTES (OPTIONAL)</Text>
                <View style={styles.notesCard}>
                  <TextInput
                    style={styles.notesInput}
                    placeholder="Add any additional information for your teacher..."
                    placeholderTextColor="#ccc"
                    multiline
                    numberOfLines={4}
                    value={notes}
                    onChangeText={setNotes}
                  />
                </View>

                <TouchableOpacity
                  style={[styles.submitBtn, !selectedReason && styles.submitBtnDisabled]}
                  onPress={handleSubmit}
                  disabled={!selectedReason}
                >
                  <Text style={styles.submitBtnText}>Submit Exeat Request</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {activeTab === 'history' && (
          <View>
            {loading ? (
              <ActivityIndicator size="large" color={COLORS.green} style={{ marginTop: 40 }} />
            ) : history.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 60 }}>
                <Text style={{ fontSize: 40, marginBottom: 10 }}>📋</Text>
                <Text style={{ fontSize: 14, color: COLORS.textSecondary }}>No exeat history</Text>
              </View>
            ) : (
              history.map((item: any, index: number) => {
                const style = getHistoryStyle(item.status);
                return (
                  <View key={item.id || index} style={styles.historyCard}>
                    <View style={styles.historyTop}>
                      <Text style={styles.historyReason}>{item.reason || 'Exeat'}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
                        <Text style={[styles.statusText, { color: style.text }]}>{style.label}</Text>
                      </View>
                    </View>
                    <View style={styles.historyDivider} />
                    {item.expectedReturn && (
                        <View style={styles.historyRow}>
                          <Text style={styles.historyIcon}>🚪</Text>
                          <Text style={styles.historyLabel}>Expected:</Text>
                          <Text style={styles.historyVal}>{new Date(item.expectedReturn).toLocaleString()}</Text>
                        </View>
                    )}
                    {item.actualReturn && (
                        <View style={styles.historyRow}>
                          <Text style={styles.historyIcon}>🏫</Text>
                          <Text style={styles.historyLabel}>Returned:</Text>
                          <Text style={styles.historyVal}>{new Date(item.actualReturn).toLocaleString()}</Text>
                        </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 2 },
  subtitle: { fontSize: 12, color: '#666' },
  tabBar: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 0.5, borderBottomColor: '#E0DDD5' },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.green },
  tabText: { fontSize: 12, fontWeight: '500', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.green, fontWeight: '600' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: COLORS.blueLight, borderRadius: 12, padding: 12, marginBottom: 16 },
  infoIcon: { fontSize: 16 },
  infoText: { flex: 1, fontSize: 12, color: '#185FA5', lineHeight: 18 },
  reasonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  reasonCard: { width: '47%', backgroundColor: COLORS.white, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E0DDD5' },
  reasonCardActive: { borderColor: COLORS.green, backgroundColor: COLORS.greenLight },
  reasonIcon: { fontSize: 24, marginBottom: 6 },
  reasonLabel: { fontSize: 12, fontWeight: '500', color: COLORS.textPrimary, textAlign: 'center' },
  reasonLabelActive: { color: COLORS.greenDark, fontWeight: '600' },
  notesCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', padding: 14, marginBottom: 16 },
  notesInput: { fontSize: 13, color: COLORS.textPrimary, minHeight: 80, textAlignVertical: 'top' },
  submitBtn: { backgroundColor: COLORS.green, borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 16 },
  submitBtnDisabled: { backgroundColor: '#ccc' },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  successCard: { backgroundColor: COLORS.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 20 },
  successIcon: { fontSize: 48, marginBottom: 12 },
  successTitle: { fontSize: 18, fontWeight: '700', color: COLORS.greenDark, marginBottom: 8 },
  successSub: { fontSize: 13, color: COLORS.greenDark, textAlign: 'center', lineHeight: 20 },
  historyCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', padding: 14, marginBottom: 12 },
  historyTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  historyReason: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  statusText: { fontSize: 10, fontWeight: '600' },
  historyDivider: { height: 0.5, backgroundColor: '#F0EDE5', marginBottom: 10 },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  historyIcon: { fontSize: 14 },
  historyLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, width: 70 },
  historyVal: { fontSize: 12, color: COLORS.textPrimary, flex: 1 },
});
