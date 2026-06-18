import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput } from 'react-native';

const COLORS = {
  green: '#1D9E75',
  greenLight: '#E1F5EE',
  greenDark: '#0F6E56',
  dark: '#1a1a18',
  amber: '#BA7517',
  amberLight: '#FAEEDA',
  red: '#A32D2D',
  redLight: '#FCEBEB',
  blueLight: '#E6F1FB',
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#888888',

};

const REASONS = [
  { id: '1', label: 'Home Weekend', icon: '🏠' },
  { id: '2', label: 'Medical', icon: '🏥' },
  { id: '3', label: 'Family Emergency', icon: '👨‍👩‍👧' },
  { id: '4', label: 'Bereavement', icon: '🕊️' },
  { id: '5', label: 'Other', icon: '📝' },
];

const MOCK_HISTORY = [
  { id: '1', reason: 'Home Weekend', departure: 'Sat 7 Jun 2:00 PM', returnTime: 'Sun 8 Jun 6:00 PM', status: 'returned' },
  { id: '2', reason: 'Medical', departure: 'Thu 5 Jun 9:00 AM', returnTime: 'Thu 5 Jun 4:00 PM', status: 'returned' },
  { id: '3', reason: 'Home Weekend', departure: 'Sat 31 May 2:00 PM', returnTime: 'Sun 1 Jun 6:00 PM', status: 'returned' },
];

function getHistoryStyle(status: string) {
  if (status === 'returned') return { bg: COLORS.greenLight, text: COLORS.greenDark, label: 'Returned' };
  if (status === 'approved') return { bg: COLORS.amberLight, text: COLORS.amber, label: 'Approved' };
  if (status === 'pending') return { bg: '#F1EFE8', text: '#666', label: 'Pending' };
  return { bg: COLORS.redLight, text: COLORS.red, label: 'Denied' };
}

export default function StudentExeatScreen() {
  const [activeTab, setActiveTab] = useState<'request' | 'history'>('request');
  const [selectedReason, setSelectedReason] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit() {
    if (!selectedReason) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setSelectedReason('');
      setNotes('');
      setActiveTab('history');
    }, 2000);
  }

  return (
    <View style={styles.root}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoIcon}>👆</Text>
            </View>
            <Text style={styles.logoText}>BuzzApp</Text>
          </View>
        </View>
        <Text style={styles.title}>Exeat Requests</Text>
        <Text style={styles.subtitle}>Kofi Mensah · SHS 2B</Text>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'request' && styles.tabActive]}
          onPress={() => setActiveTab('request')}
        >
          <Text style={[styles.tabText, activeTab === 'request' && styles.tabTextActive]}>
            New Request
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'history' && styles.tabActive]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
            History ({MOCK_HISTORY.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {/* NEW REQUEST TAB */}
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
                {/* Info card */}
                <View style={styles.infoCard}>
                  <Text style={styles.infoIcon}>ℹ️</Text>
                  <Text style={styles.infoText}>
                    Submit your exeat request here. Your teacher must approve it before you can leave school premises.
                  </Text>
                </View>

                {/* Reason selection */}
                <Text style={styles.sectionLabel}>REASON FOR EXEAT</Text>
                <View style={styles.reasonGrid}>
                  {REASONS.map(reason => (
                    <TouchableOpacity
                      key={reason.id}
                      style={[
                        styles.reasonCard,
                        selectedReason === reason.id && styles.reasonCardActive,
                      ]}
                      onPress={() => setSelectedReason(reason.id)}
                    >
                      <Text style={styles.reasonIcon}>{reason.icon}</Text>
                      <Text style={[
                        styles.reasonLabel,
                        selectedReason === reason.id && styles.reasonLabelActive,
                      ]}>
                        {reason.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Dates */}
                <Text style={styles.sectionLabel}>DEPARTURE & RETURN</Text>
                <View style={styles.dateCard}>
                  <View style={styles.dateRow}>
                    <Text style={styles.dateIcon}>🚪</Text>
                    <View style={styles.dateBody}>
                      <Text style={styles.dateLabel}>Planned Departure</Text>
                      <Text style={styles.dateVal}>Saturday, 21 June 2026 · 2:00 PM</Text>
                    </View>
                  </View>
                  <View style={styles.dateDivider} />
                  <View style={styles.dateRow}>
                    <Text style={styles.dateIcon}>🏫</Text>
                    <View style={styles.dateBody}>
                      <Text style={styles.dateLabel}>Expected Return</Text>
                      <Text style={styles.dateVal}>Sunday, 22 June 2026 · 6:00 PM</Text>
                    </View>
                  </View>
                </View>

                {/* Notes */}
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

                {/* Submit button */}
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

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <View>
            {MOCK_HISTORY.map((item, index) => {
              const style = getHistoryStyle(item.status);
              return (
                <View key={item.id} style={styles.historyCard}>
                  <View style={styles.historyTop}>
                    <Text style={styles.historyReason}>{item.reason}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
                      <Text style={[styles.statusText, { color: style.text }]}>{style.label}</Text>
                    </View>
                  </View>
                  <View style={styles.historyDivider} />
                  <View style={styles.historyRow}>
                    <Text style={styles.historyIcon}>🚪</Text>
                    <Text style={styles.historyLabel}>Departed:</Text>
                    <Text style={styles.historyVal}>{item.departure}</Text>
                  </View>
                  <View style={styles.historyRow}>
                    <Text style={styles.historyIcon}>🏫</Text>
                    <Text style={styles.historyLabel}>Returned:</Text>
                    <Text style={styles.historyVal}>{item.returnTime}</Text>
                  </View>
                </View>
              );
            })}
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
  dateCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', marginBottom: 16, overflow: 'hidden' },
  dateRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  dateIcon: { fontSize: 20 },
  dateBody: { flex: 1 },
  dateLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.4 },
  dateVal: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary, marginTop: 2 },
  dateDivider: { height: 0.5, backgroundColor: '#F0EDE5', marginHorizontal: 14 },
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