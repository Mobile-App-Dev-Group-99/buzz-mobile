import { useState, useEffect, useCallback } from 'react';
import { Text, View, ScrollView, StyleSheet } from 'react-native';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import { attendanceApi, safetyApi } from '../../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE, CategoryKey } from '../../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, ScreenHeader, CategoryBadge, EmptyState, Chip } from '../../src/components/UIComponents';

interface Child {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
}

interface ExeatData {
  id: number;
  studentId: number;
  studentName: string;
  studentClass: string;
  reason: string;
  notes: string | null;
  approvedBy: number | null;
  approvedByName: string | null;
  expectedReturn: string | null;
  actualReturn: string | null;
  status: string;
  createdAt: string;
}

function getStatusConfig(status: string): { category: CategoryKey; label: string; icon: string } {
  const s = status?.toUpperCase() || '';
  if (s === 'RETURNED') return { category: 'positive', label: 'Returned', icon: 'checkmark-circle-outline' };
  if (s === 'APPROVED') return { category: 'positive', label: 'Approved', icon: 'checkmark-circle-outline' };
  if (s === 'PENDING') return { category: 'warning', label: 'Pending', icon: 'time-outline' };
  if (s === 'DENIED') return { category: 'negative', label: 'Denied', icon: 'close-circle-outline' };
  if (s === 'OVERDUE') return { category: 'negative', label: 'Overdue', icon: 'alert-circle-outline' };
  return { category: 'info', label: status || 'Unknown', icon: 'alert-circle-outline' };
}

export default function ParentExeatScreen() {
  const { colors } = useTheme();
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<number>(0);
  const [exeats, setExeats] = useState<ExeatData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await attendanceApi.get('/api/parent/me/children');
        const kids = Array.isArray(res.data) ? res.data : res.data?.children || [];
        setChildren(kids);
        if (kids.length > 0) setSelectedChild(kids[0].id);
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  const loadExeats = useCallback(async () => {
    if (!selectedChild) return;
    try {
      const res = await safetyApi.get(`/api/exeat/student/${selectedChild}`);
      setExeats(res.data || []);
    } catch (e) { console.warn('Failed:', e); }
  }, [selectedChild]);

  useEffect(() => { loadExeats(); }, [loadExeats]);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—';
    try { return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch { return dateStr; }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <AuroraBackground />
        <AnimatedIcon iconName="document-text" category="info" containerSize={48} containerRadius={14} size={24} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />
      <ScreenHeader title="Exeat Requests" subtitle="View your child's exeat status" />

      {children.length > 1 && (
        <View style={s.childRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={s.childPills}>
              {children.map(c => (
                <Chip
                  key={c.id}
                  label={`${c.firstName} · ${c.className}`}
                  active={selectedChild === c.id}
                  onPress={() => setSelectedChild(c.id)}
                />
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      <TabBarAwareScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }}>
        {exeats.length === 0 ? (
          <EmptyState icon="document-text-outline" title="No exeat requests" />
        ) : (
          exeats.map((item) => {
            const config = getStatusConfig(item.status);
            return (
              <GlassCard key={item.id} style={s.exeatCard}>
                <View style={s.exeatHeader}>
                  <View style={s.exeatHeaderLeft}>
                    <AnimatedIcon
                      iconName={config.icon}
                      category={config.category}
                      containerSize={36}
                      containerRadius={RADIUS.sm}
                      size={18}
                      showGlow={false}
                      showFloat={false}
                    />
                    <Text style={[s.exeatReason, { color: colors.textPrimary }]}>{item.reason || 'Exeat'}</Text>
                  </View>
                  <CategoryBadge category={config.category} label={config.label} size="sm" />
                </View>

                <View style={[s.exeatDivider, { backgroundColor: colors.divider }]} />

                <View style={s.exeatMeta}>
                  <View style={s.metaRow}>
                    <AnimatedIcon iconName="person-outline" category="info" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                    <Text style={[s.metaText, { color: colors.textSecondary }]}>Created: {formatDate(item.createdAt)}</Text>
                  </View>

                  {item.expectedReturn && (
                    <View style={s.metaRow}>
                      <AnimatedIcon iconName="calendar-outline" category="info" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                      <Text style={[s.metaText, { color: colors.textSecondary }]}>Expected return: {formatDate(item.expectedReturn)}</Text>
                    </View>
                  )}

                  {item.actualReturn && (
                    <View style={s.metaRow}>
                      <AnimatedIcon iconName="checkmark-circle-outline" category="positive" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                      <Text style={[s.metaText, { color: colors.textSecondary }]}>Returned: {formatDate(item.actualReturn)}</Text>
                    </View>
                  )}

                  {item.approvedByName && (
                    <View style={s.metaRow}>
                      <AnimatedIcon iconName="shield-outline" category="info" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                      <Text style={[s.metaText, { color: colors.textSecondary }]}>
                        {item.status === 'DENIED' ? 'Denied by' : 'Approved by'}: {item.approvedByName}
                      </Text>
                    </View>
                  )}

                  {item.notes && (
                    <View style={[s.metaRow, { alignItems: 'flex-start' }]}>
                      <AnimatedIcon iconName="chatbubbles-outline" category="info" containerSize={24} containerRadius={6} size={12} showGlow={false} showFloat={false} />
                      <Text style={[s.metaText, { color: colors.textSecondary, flex: 1, lineHeight: 18 }]}>{item.notes}</Text>
                    </View>
                  )}
                </View>
              </GlassCard>
            );
          })
        )}
      </TabBarAwareScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  childRow: { paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg },
  childPills: { flexDirection: 'row', gap: SPACING.sm },
  exeatCard: { marginBottom: SPACING.sm },
  exeatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  exeatHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  exeatReason: { fontSize: FONT.sm, fontWeight: '600' },
  exeatDivider: { height: 1, marginBottom: SPACING.md },
  exeatMeta: { gap: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  metaText: { fontSize: FONT.xs },
});
