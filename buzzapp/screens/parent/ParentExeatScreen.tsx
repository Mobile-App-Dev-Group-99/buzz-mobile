import { useState, useEffect, useCallback } from 'react';
import { Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { attendanceApi, safetyApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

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

function getStatusConfig(status: string) {
  const s = status?.toUpperCase() || '';
  if (s === 'RETURNED') return { bg: ACCENT.green.tint, color: ACCENT.green.color, label: 'Returned', icon: 'checkmark-circle' as const };
  if (s === 'APPROVED') return { bg: ACCENT.green.tint, color: ACCENT.green.color, label: 'Approved', icon: 'checkmark-circle' as const };
  if (s === 'PENDING') return { bg: ACCENT.amber.tint, color: ACCENT.amber.color, label: 'Pending', icon: 'time' as const };
  if (s === 'DENIED') return { bg: ACCENT.red.tint, color: ACCENT.red.color, label: 'Denied', icon: 'close-circle' as const };
  if (s === 'OVERDUE') return { bg: ACCENT.red.tint, color: ACCENT.red.color, label: 'Overdue', icon: 'alert-circle' as const };
  return { bg: '#F5F6F8', color: '#8A8D98', label: status || 'Unknown', icon: 'help-circle' as const };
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

  const child = children.find(c => c.id === selectedChild);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.dark} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
        <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Exeat Requests</Text>
        <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>View your child's exeat status</Text>
      </View>

      {children.length > 1 && (
        <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
              {children.map(c => (
                <TouchableOpacity
                  key={c.id}
                  style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: RADIUS.pill, backgroundColor: selectedChild === c.id ? colors.dark : colors.bgInput }}
                  onPress={() => setSelectedChild(c.id)}
                >
                  <Text style={{ fontSize: FONT.xs, fontWeight: '600', color: selectedChild === c.id ? '#FFFFFF' : colors.textSecondary }}>
                    {c.firstName} · {c.className}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }} showsVerticalScrollIndicator={false}>
        {exeats.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <View style={{ width: 56, height: 56, borderRadius: RADIUS.xxl, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md }}>
              <Ionicons name="document-text-outline" size={28} color={colors.textMuted} />
            </View>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary }}>No exeat requests</Text>
          </View>
        ) : (
          exeats.map((item) => {
            const config = getStatusConfig(item.status);
            return (
              <View key={item.id} style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.sm, ...shadowStyle(colors, 'sm') }}>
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

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
                  <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>Created: {formatDate(item.createdAt)}</Text>
                </View>

                {item.expectedReturn && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>Expected return: {formatDate(item.expectedReturn)}</Text>
                  </View>
                )}

                {item.actualReturn && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Ionicons name="checkmark-circle-outline" size={14} color={colors.textSecondary} />
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>Returned: {formatDate(item.actualReturn)}</Text>
                  </View>
                )}

                {item.approvedByName && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Ionicons name="shield-checkmark-outline" size={14} color={colors.textSecondary} />
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>
                      {item.status === 'DENIED' ? 'Denied by' : 'Approved by'}: {item.approvedByName}
                    </Text>
                  </View>
                )}

                {item.notes && (
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 4 }}>
                    <Ionicons name="chatbubble-outline" size={14} color={colors.textSecondary} />
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, flex: 1, lineHeight: 18 }}>{item.notes}</Text>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
