import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import { attendanceApi, safetyApi } from '../../src/services/api';
import { useTheme, CATEGORY, SPACING, RADIUS, FONT, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, CategoryBadge, EmptyState, PrimaryButton, resolveIcon } from '../../src/components/UIComponents';

const REASONS = [
  { id: '1', label: 'Home Weekend', icon: 'home-outline' },
  { id: '2', label: 'Medical', icon: 'medkit-outline' },
  { id: '3', label: 'Family Emergency', icon: 'people-outline' },
  { id: '4', label: 'Bereavement', icon: 'flower-outline' },
  { id: '5', label: 'Other', icon: 'ellipsis-horizontal-outline' },
];

function getHistoryCategory(status: string) {
  const s = status?.toUpperCase() || '';
  if (s === 'RETURNED' || s === 'APPROVED') return { category: 'positive' as const, label: s === 'RETURNED' ? 'Returned' : 'Approved', icon: 'checkmark-circle' };
  if (s === 'PENDING') return { category: 'warning' as const, label: 'Pending', icon: 'time' };
  if (s === 'DENIED') return { category: 'negative' as const, label: 'Denied', icon: 'close-circle' };
  return { category: 'info' as const, label: status || 'Unknown', icon: 'help-circle' };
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
    } catch (e: any) {
      setSubmitted(false);
      Alert.alert('Request Failed', e?.response?.data?.message || 'Unable to submit exeat request. Please try again.');
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />
      <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
        <Text style={{ fontSize: FONT.xxl, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 }}>Exeat Requests</Text>
        <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>{studentName || 'Loading...'} · {studentClass}</Text>
      </View>

      <View style={{ flexDirection: 'row', marginHorizontal: SPACING.xl, backgroundColor: colors.bgInput, borderRadius: RADIUS.md, padding: 3, marginBottom: SPACING.xl }}>
        {(['request', 'history'] as const).map(tab => {
          const isActive = activeTab === tab;
          const tabIcon = tab === 'request' ? 'create-outline' : 'time-outline';
          return (
            <TouchableOpacity
              key={tab}
              style={{ flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.sm - 2, alignItems: 'center', backgroundColor: isActive ? colors.bgCard : 'transparent' }}
              onPress={() => setActiveTab(tab)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                {(() => { const Ic = resolveIcon(tabIcon); return <Ic size={14} color={isActive ? colors.textPrimary : colors.textSecondary} />; })()}
                <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: isActive ? colors.textPrimary : colors.textSecondary }}>
                  {tab === 'request' ? 'New Request' : `History (${history.length})`}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <TabBarAwareScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }}>
        {activeTab === 'request' && (
          <View>
            {submitted ? (
              <GlassCard style={{ padding: SPACING.xxxl, alignItems: 'center' }}>
                <AnimatedIcon iconName="checkmark-circle" category="positive" containerSize={64} containerRadius={16} size={36} showGlow={false} showFloat={false} />
                <Text style={{ fontSize: FONT.lg, fontWeight: '700', color: CATEGORY.positive.icon, marginTop: SPACING.lg, marginBottom: SPACING.sm }}>Request Submitted</Text>
                <Text style={{ fontSize: FONT.sm, color: CATEGORY.positive.icon, textAlign: 'center', lineHeight: 20 }}>Your teacher will review and approve your exeat request shortly.</Text>
              </GlassCard>
            ) : (
              <View>
                <GlassCard style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, marginBottom: SPACING.xl }}>
                  <AnimatedIcon iconName="information-circle" category="info" containerSize={28} containerRadius={8} size={16} showGlow={false} showFloat={false} />
                  <Text style={{ flex: 1, fontSize: FONT.sm, color: CATEGORY.info.icon, lineHeight: 20 }}>
                    Submit your exeat request here. Your teacher must approve it before you can leave school premises.
                  </Text>
                </GlassCard>

                <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, marginBottom: SPACING.md, marginLeft: SPACING.xs }}>REASON FOR EXEAT</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: SPACING.sm, marginBottom: SPACING.xl }}>
                  {REASONS.map(reason => {
                    const isActive = selectedReason === reason.id;
                    return (
                      <GlassCard
                        key={reason.id}
                        style={{ width: '48%', alignItems: 'center', padding: SPACING.md, borderWidth: isActive ? 2 : 1, borderColor: isActive ? CATEGORY.positive.ring : colors.glassBorder }}
                        onPress={() => setSelectedReason(reason.id)}
                      >
                        <View style={{ width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: isActive ? CATEGORY.positive.icon : colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm }}>
                          {(() => { const Ic = resolveIcon(reason.icon); return <Ic size={20} color={isActive ? '#FFFFFF' : colors.textSecondary} />; })()}
                        </View>
                        <Text numberOfLines={2} style={{ fontSize: FONT.sm, fontWeight: isActive ? '700' : '500', color: isActive ? CATEGORY.positive.icon : colors.textPrimary, textAlign: 'center' }}>
                          {reason.label}
                        </Text>
                      </GlassCard>
                    );
                  })}
                </View>

                <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, marginBottom: SPACING.md, marginLeft: SPACING.xs }}>ADDITIONAL NOTES (OPTIONAL)</Text>
                <GlassCard style={{ marginBottom: SPACING.xl }}>
                  <TextInput
                    style={{ fontSize: FONT.sm, color: colors.textPrimary, minHeight: 80, textAlignVertical: 'top' }}
                    placeholder="Add any additional information for your teacher..."
                    placeholderTextColor={colors.textMuted}
                    multiline
                    numberOfLines={4}
                    value={notes}
                    onChangeText={setNotes}
                  />
                </GlassCard>

                <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, marginBottom: SPACING.md, marginLeft: SPACING.xs }}>EXPECTED RETURN (OPTIONAL)</Text>
                <GlassCard style={{ marginBottom: SPACING.xl }}>
                  <TextInput
                    style={{ fontSize: FONT.sm, color: colors.textPrimary }}
                    placeholder="YYYY-MM-DDTHH:MM:SS"
                    placeholderTextColor={colors.textMuted}
                    value={expectedReturn}
                    onChangeText={setExpectedReturn}
                  />
                </GlassCard>

                <PrimaryButton
                  title="Submit Exeat Request"
                  onPress={handleSubmit}
                  disabled={!selectedReason}
                  icon="send"
                />
              </View>
            )}
          </View>
        )}

        {activeTab === 'history' && (
          <View>
            {loading ? (
              <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 40 }} />
            ) : history.length === 0 ? (
              <EmptyState icon="document-text-outline" title="No exeat history" />
            ) : (
              history.map((item: any, index: number) => {
                const config = getHistoryCategory(item.status);
                return (
                  <GlassCard key={item.id || index} style={{ marginBottom: SPACING.sm }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.sm }}>
                        <AnimatedIcon iconName={config.icon} category={config.category} containerSize={36} containerRadius={10} size={18} staggerIndex={index} showGlow={false} showFloat={false} />
                        <Text numberOfLines={1} style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary, flexShrink: 1 }}>{item.reason || 'Exeat'}</Text>
                      </View>
                      <CategoryBadge category={config.category} label={config.label} size="sm" />
                    </View>

                    <View style={{ height: 1, backgroundColor: colors.divider, marginBottom: SPACING.md }} />

                    {item.expectedReturn && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SPACING.xs }}>
                        {(() => { const Ic = resolveIcon('calendar-outline'); return <Ic size={14} color={colors.textSecondary} />; })()}
                        <Text style={{ fontSize: FONT.xs, fontWeight: '500', color: colors.textSecondary, width: 60 }}>Expected:</Text>
                        <Text style={{ fontSize: FONT.xs, color: colors.textPrimary, flex: 1 }}>{new Date(item.expectedReturn).toLocaleString()}</Text>
                      </View>
                    )}
                    {item.actualReturn && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SPACING.xs }}>
                        {(() => { const Ic = resolveIcon('checkmark-circle-outline'); return <Ic size={14} color={colors.textSecondary} />; })()}
                        <Text style={{ fontSize: FONT.xs, fontWeight: '500', color: colors.textSecondary, width: 60 }}>Returned:</Text>
                        <Text style={{ fontSize: FONT.xs, color: colors.textPrimary, flex: 1 }}>{new Date(item.actualReturn).toLocaleString()}</Text>
                      </View>
                    )}
                  </GlassCard>
                );
              })
            )}
          </View>
        )}
      </TabBarAwareScrollView>
    </View>
  );
}
