import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi, safetyApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

const REASONS = [
  { id: '1', label: 'Home Weekend', icon: 'home-outline' as const },
  { id: '2', label: 'Medical', icon: 'medkit-outline' as const },
  { id: '3', label: 'Family Emergency', icon: 'people-outline' as const },
  { id: '4', label: 'Bereavement', icon: 'flower-outline' as const },
  { id: '5', label: 'Other', icon: 'ellipsis-horizontal-outline' as const },
];

function getHistoryConfig(status: string) {
  const s = status?.toUpperCase() || '';
  if (s === 'RETURNED') return { bg: ACCENT.green.tint, color: ACCENT.green.color, label: 'Returned', icon: 'checkmark-circle' as const };
  if (s === 'APPROVED') return { bg: ACCENT.green.tint, color: ACCENT.green.color, label: 'Approved', icon: 'checkmark-circle' as const };
  if (s === 'PENDING') return { bg: ACCENT.amber.tint, color: ACCENT.amber.color, label: 'Pending', icon: 'time' as const };
  if (s === 'DENIED') return { bg: ACCENT.red.tint, color: ACCENT.red.color, label: 'Denied', icon: 'close-circle' as const };
  return { bg: '#F5F6F8', color: '#8A8D98', label: status || 'Unknown', icon: 'help-circle' as const };
}

export default function StudentExeatScreen() {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<'request' | 'history'>('request');
  const [selectedReason, setSelectedReason] = useState('');
  const [notes, setNotes] = useState('');
  const [expectedReturn, setExpectedReturn] = useState('');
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
      const body: any = {
        studentId,
        reason: REASONS.find(r => r.id === selectedReason)?.label || selectedReason,
      };
      if (notes.trim()) body.notes = notes.trim();
      if (expectedReturn.trim()) body.expectedReturn = expectedReturn.trim();
      await safetyApi.post('/api/exeat/create', body);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setSelectedReason('');
        setNotes('');
        setExpectedReturn('');
        setActiveTab('history');
      }, 2000);
    } catch (e) {
      setSubmitted(false);
      setActiveTab('history');
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
        <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Exeat Requests</Text>
        <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>{studentName || 'Loading...'} · {studentClass}</Text>
      </View>

      <View style={{ flexDirection: 'row', marginHorizontal: SPACING.xl, backgroundColor: colors.bgInput, borderRadius: RADIUS.md, padding: 3, marginBottom: SPACING.xl }}>
        {(['request', 'history'] as const).map(tab => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={{ flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.sm - 2, alignItems: 'center', backgroundColor: isActive ? colors.bgCard : 'transparent', ...shadowStyle(colors, isActive ? 'sm' : 'sm') }}
              onPress={() => setActiveTab(tab)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name={tab === 'request' ? 'create-outline' : 'time-outline'} size={14} color={isActive ? colors.textPrimary : colors.textSecondary} />
                <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: isActive ? colors.textPrimary : colors.textSecondary }}>
                  {tab === 'request' ? 'New Request' : `History (${history.length})`}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }} showsVerticalScrollIndicator={false}>
        {activeTab === 'request' && (
          <View>
            {submitted ? (
              <View style={{ backgroundColor: ACCENT.green.tint, borderRadius: RADIUS.xxl, padding: SPACING.xxxl, alignItems: 'center', ...shadowStyle(colors, 'md') }}>
                <View style={{ width: 64, height: 64, borderRadius: RADIUS.lg, backgroundColor: ACCENT.green.color, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg }}>
                  <Ionicons name="checkmark-circle" size={36} color="#FFFFFF" />
                </View>
                <Text style={{ fontSize: FONT.lg, fontWeight: '700', color: ACCENT.green.color, marginBottom: SPACING.sm }}>Request Submitted</Text>
                <Text style={{ fontSize: FONT.sm, color: ACCENT.green.color, textAlign: 'center', lineHeight: 20 }}>Your teacher will review and approve your exeat request shortly.</Text>
              </View>
            ) : (
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, backgroundColor: ACCENT.blue.tint, borderRadius: RADIUS.xxl, padding: SPACING.xl, marginBottom: SPACING.xl }}>
                  <Ionicons name="information-circle" size={20} color={ACCENT.blue.color} />
                  <Text style={{ flex: 1, fontSize: FONT.sm, color: ACCENT.blue.color, lineHeight: 20 }}>
                    Submit your exeat request here. Your teacher must approve it before you can leave school premises.
                  </Text>
                </View>

                <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.md, marginLeft: 4 }}>REASON FOR EXEAT</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.xl }}>
                  {REASONS.map(reason => {
                    const isActive = selectedReason === reason.id;
                    return (
                      <TouchableOpacity
                        key={reason.id}
                        style={{ width: '47%', backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, alignItems: 'center', borderWidth: 1.5, borderColor: isActive ? colors.dark : colors.borderCard, ...shadowStyle(colors, 'sm') }}
                        onPress={() => setSelectedReason(reason.id)}
                      >
                        <View style={{ width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: isActive ? colors.dark : colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm }}>
                          <Ionicons name={reason.icon} size={20} color={isActive ? '#FFFFFF' : colors.textSecondary} />
                        </View>
                        <Text style={{ fontSize: FONT.sm, fontWeight: isActive ? '600' : '500', color: isActive ? colors.dark : colors.textPrimary, textAlign: 'center' }}>
                          {reason.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.md, marginLeft: 4 }}>ADDITIONAL NOTES (OPTIONAL)</Text>
                <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1.5, borderColor: colors.borderInput, padding: SPACING.xl, marginBottom: SPACING.xl, ...shadowStyle(colors, 'sm') }}>
                  <TextInput
                    style={{ fontSize: FONT.sm, color: colors.textPrimary, minHeight: 80, textAlignVertical: 'top' }}
                    placeholder="Add any additional information for your teacher..."
                    placeholderTextColor={colors.textMuted}
                    multiline
                    numberOfLines={4}
                    value={notes}
                    onChangeText={setNotes}
                  />
                </View>

                <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: SPACING.md, marginLeft: 4 }}>EXPECTED RETURN (OPTIONAL)</Text>
                <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1.5, borderColor: colors.borderInput, padding: SPACING.xl, marginBottom: SPACING.xl, ...shadowStyle(colors, 'sm') }}>
                  <TextInput
                    style={{ fontSize: FONT.sm, color: colors.textPrimary }}
                    placeholder="YYYY-MM-DDTHH:MM:SS"
                    placeholderTextColor={colors.textMuted}
                    value={expectedReturn}
                    onChangeText={setExpectedReturn}
                  />
                </View>

                <TouchableOpacity
                  style={{ height: 52, borderRadius: RADIUS.md, backgroundColor: selectedReason ? colors.dark : colors.bgInput, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: SPACING.sm }}
                  onPress={handleSubmit}
                  disabled={!selectedReason}
                >
                  <Ionicons name="send" size={16} color={selectedReason ? '#FFFFFF' : colors.textMuted} />
                  <Text style={{ fontSize: FONT.md, fontWeight: '700', color: selectedReason ? '#FFFFFF' : colors.textMuted }}>Submit Exeat Request</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {activeTab === 'history' && (
          <View>
            {loading ? (
              <ActivityIndicator size="large" color={colors.dark} style={{ marginTop: 40 }} />
            ) : history.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 60 }}>
                <View style={{ width: 56, height: 56, borderRadius: RADIUS.xxl, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md }}>
                  <Ionicons name="document-text-outline" size={28} color={colors.textMuted} />
                </View>
                <Text style={{ fontSize: FONT.sm, color: colors.textSecondary }}>No exeat history</Text>
              </View>
            ) : (
              history.map((item: any, index: number) => {
                const config = getHistoryConfig(item.status);
                return (
                  <View key={item.id || index} style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.sm, ...shadowStyle(colors, 'sm') }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.sm }}>
                        <View style={{ width: 36, height: 36, borderRadius: RADIUS.sm, backgroundColor: config.bg, alignItems: 'center', justifyContent: 'center' }}>
                          <Ionicons name={config.icon} size={18} color={config.color} />
                        </View>
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{item.reason || 'Exeat'}</Text>
                      </View>
                      <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill, backgroundColor: config.bg }}>
                        <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: config.color }}>{config.label}</Text>
                      </View>
                    </View>

                    <View style={{ height: 1, backgroundColor: colors.borderCard, marginBottom: SPACING.md }} />

                    {item.expectedReturn && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SPACING.xs }}>
                        <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                        <Text style={{ fontSize: FONT.xs, fontWeight: '500', color: colors.textSecondary, width: 60 }}>Expected:</Text>
                        <Text style={{ fontSize: FONT.xs, color: colors.textPrimary, flex: 1 }}>{new Date(item.expectedReturn).toLocaleString()}</Text>
                      </View>
                    )}
                    {item.actualReturn && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SPACING.xs }}>
                        <Ionicons name="checkmark-circle-outline" size={14} color={colors.textSecondary} />
                        <Text style={{ fontSize: FONT.xs, fontWeight: '500', color: colors.textSecondary, width: 60 }}>Returned:</Text>
                        <Text style={{ fontSize: FONT.xs, color: colors.textPrimary, flex: 1 }}>{new Date(item.actualReturn).toLocaleString()}</Text>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
