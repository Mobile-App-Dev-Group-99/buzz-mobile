import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi, safetyApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

const REASONS = [
  { id: '1', label: 'Home Weekend' },
  { id: '2', label: 'Medical' },
  { id: '3', label: 'Family Emergency' },
  { id: '4', label: 'Bereavement' },
  { id: '5', label: 'Other' },
];

function getHistoryStyle(status: string, colors: any) {
  const s = status?.toUpperCase() || '';
  if (s === 'RETURNED') return { bg: colors.greenLight, text: colors.greenDark, label: 'Returned' };
  if (s === 'APPROVED') return { bg: colors.greenLight, text: colors.greenDark, label: 'Approved' };
  if (s === 'PENDING') return { bg: colors.amberLight, text: colors.amber, label: 'Pending' };
  if (s === 'DENIED') return { bg: colors.redLight, text: colors.red, label: 'Denied' };
  return { bg: colors.inputBg, text: colors.textSecondary, label: status || 'Unknown' };
}

export default function StudentExeatScreen() {
  const { colors } = useTheme();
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
      } catch (e) { console.warn('Failed:', e); }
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

  const s = styles(colors);

  return (
    <View style={s.root}>
      <View style={s.header}>
        <View style={s.headerTop}>
          <View style={s.logoRow}>
            <View style={s.logoMark}><Text style={s.logoIcon}>B</Text></View>
            <Text style={s.logoText}>BuzzApp</Text>
          </View>
        </View>
        <Text style={s.title}>Exeat Requests</Text>
        <Text style={s.subtitle}>{studentName || 'Loading...'} · {studentClass}</Text>
      </View>

      <View style={s.tabBar}>
        <TouchableOpacity
          style={[s.tab, activeTab === 'request' && s.tabActive]}
          onPress={() => setActiveTab('request')}
        >
          <Text style={[s.tabText, activeTab === 'request' && s.tabTextActive]}>New Request</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.tab, activeTab === 'history' && s.tabActive]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[s.tabText, activeTab === 'history' && s.tabTextActive]}>
            History ({history.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={s.body} showsVerticalScrollIndicator={false}>
        {activeTab === 'request' && (
          <View>
            {submitted ? (
              <View style={s.successCard}>
                <Text style={s.successTitle}>Request Submitted</Text>
                <Text style={s.successSub}>Your teacher will review and approve your exeat request shortly.</Text>
              </View>
            ) : (
              <View>
                <View style={s.infoCard}>
                  <Text style={s.infoText}>
                    Submit your exeat request here. Your teacher must approve it before you can leave school premises.
                  </Text>
                </View>

                <Text style={s.sectionLabel}>REASON FOR EXEAT</Text>
                <View style={s.reasonGrid}>
                  {REASONS.map(reason => (
                    <TouchableOpacity
                      key={reason.id}
                      style={[s.reasonCard, selectedReason === reason.id && s.reasonCardActive]}
                      onPress={() => setSelectedReason(reason.id)}
                    >
                      <Text style={[s.reasonLabel, selectedReason === reason.id && s.reasonLabelActive]}>
                        {reason.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={s.sectionLabel}>ADDITIONAL NOTES (OPTIONAL)</Text>
                <View style={s.notesCard}>
                  <TextInput
                    style={s.notesInput}
                    placeholder="Add any additional information for your teacher..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={4}
                    value={notes}
                    onChangeText={setNotes}
                  />
                </View>

                <TouchableOpacity
                  style={[s.submitBtn, !selectedReason && s.submitBtnDisabled]}
                  onPress={handleSubmit}
                  disabled={!selectedReason}
                >
                  <Text style={s.submitBtnText}>Submit Exeat Request</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {activeTab === 'history' && (
          <View>
            {loading ? (
              <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 40 }} />
            ) : history.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 60 }}>
                <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 10 }}>No exeat history</Text>
              </View>
            ) : (
              history.map((item: any, index: number) => {
                const style = getHistoryStyle(item.status, colors);
                return (
                  <View key={item.id || index} style={s.historyCard}>
                    <View style={s.historyTop}>
                      <Text style={s.historyReason}>{item.reason || 'Exeat'}</Text>
                      <View style={[s.statusBadge, { backgroundColor: style.bg }]}>
                        <Text style={[s.statusText, { color: style.text }]}>{style.label}</Text>
                      </View>
                    </View>
                    <View style={s.historyDivider} />
                    {item.expectedReturn && (
                        <View style={s.historyRow}>
                          <Text style={s.historyIcon}>-</Text>
                          <Text style={s.historyLabel}>Expected:</Text>
                          <Text style={s.historyVal}>{new Date(item.expectedReturn).toLocaleString()}</Text>
                        </View>
                    )}
                    {item.actualReturn && (
                        <View style={s.historyRow}>
                          <Text style={s.historyIcon}>-</Text>
                          <Text style={s.historyLabel}>Returned:</Text>
                          <Text style={s.historyVal}>{new Date(item.actualReturn).toLocaleString()}</Text>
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

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
    logoIcon: { fontSize: 14 },
    logoText: { fontSize: 16, fontWeight: '600', color: colors.white },
    title: { fontSize: 20, fontWeight: '700', color: colors.white, marginBottom: 2 },
    subtitle: { fontSize: 12, color: colors.textSecondary },
    tabBar: { flexDirection: 'row', backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
    tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
    tabActive: { borderBottomColor: colors.green },
    tabText: { fontSize: 12, fontWeight: '500', color: colors.textSecondary },
    tabTextActive: { color: colors.green, fontWeight: '600' },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    sectionLabel: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
    infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: colors.blueLight, borderRadius: 10, padding: 12, marginBottom: 16 },
    infoIcon: { fontSize: 16 },
    infoText: { flex: 1, fontSize: 12, color: colors.blue, lineHeight: 18 },
    reasonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    reasonCard: { width: '47%', backgroundColor: colors.card, borderRadius: 10, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    reasonCardActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
    reasonIcon: { fontSize: 24, marginBottom: 6 },
    reasonLabel: { fontSize: 12, fontWeight: '500', color: colors.textPrimary, textAlign: 'center' },
    reasonLabelActive: { color: colors.greenDark, fontWeight: '600' },
    notesCard: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 16 },
    notesInput: { fontSize: 13, color: colors.textPrimary, minHeight: 80, textAlignVertical: 'top' },
    submitBtn: { backgroundColor: colors.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 16 },
    submitBtnDisabled: { backgroundColor: colors.border },
    submitBtnText: { fontSize: 15, fontWeight: '700', color: colors.white },
    successCard: { backgroundColor: colors.greenLight, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 20 },
    successIcon: { fontSize: 48, marginBottom: 12 },
    successTitle: { fontSize: 18, fontWeight: '700', color: colors.greenDark, marginBottom: 8 },
    successSub: { fontSize: 13, color: colors.greenDark, textAlign: 'center', lineHeight: 20 },
    historyCard: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 12 },
    historyTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    historyReason: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
    statusText: { fontSize: 10, fontWeight: '600' },
    historyDivider: { height: 1, backgroundColor: colors.border, marginBottom: 10 },
    historyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
    historyIcon: { fontSize: 14 },
    historyLabel: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, width: 70 },
    historyVal: { fontSize: 12, color: colors.textPrimary, flex: 1 },
  });
}
