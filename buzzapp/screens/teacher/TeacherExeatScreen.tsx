import { useState, useEffect, useCallback } from 'react';
import { Text, View, ScrollView, ActivityIndicator, Alert, TextInput, Modal, TouchableOpacity } from 'react-native';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import { attendanceApi } from '../../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import {
  AuroraBackground,
  ScreenHeader,
  GlassCard,
  AnimatedIcon,
  CategoryBadge,
  PrimaryButton,
  Chip,
  EmptyState,
  resolveIcon,
} from '../../src/components/UIComponents';

interface ExeatData {
  id: number;
  studentId: number;
  studentName: string;
  studentClass: string;
  reason: string;
  approvedBy: number | null;
  approvedByName: string | null;
  expectedReturn: string | null;
  actualReturn: string | null;
  status: string;
  createdAt: string;
}

interface ClassStudent {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
}

type FilterTab = 'PENDING' | 'APPROVED' | 'DENIED';

const CalendarIc = resolveIcon('calendar-outline');
const TimeIc = resolveIcon('time-outline');
const PersonIc = resolveIcon('person-outline');

export default function TeacherExeatScreen() {
  const { colors } = useTheme();
  const [exeats, setExeats] = useState<ExeatData[]>([]);
  const [filter, setFilter] = useState<FilterTab>('PENDING');
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [students, setStudents] = useState<ClassStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [reason, setReason] = useState('');
  const [expectedReturn, setExpectedReturn] = useState('');
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [exeatRes, classRes] = await Promise.all([
        attendanceApi.get('/api/teacher/exeats'),
        attendanceApi.get('/api/teacher/me/class'),
      ]);
      setExeats(exeatRes.data || []);

      if (classRes.data?.className) {
        const studentsRes = await attendanceApi.get(`/api/attendance/class/${encodeURIComponent(classRes.data.className)}/roster`);
        const rosterList = Array.isArray(studentsRes.data) ? studentsRes.data : [];
        setStudents(rosterList.map((s: any) => ({
          id: s.id,
          firstName: s.firstName,
          lastName: s.lastName,
          className: s.className,
        })));
      }
    } catch (e) { console.warn('Failed:', e); }
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = exeats.filter(e => e.status === filter);
  const counts = {
    PENDING: exeats.filter(e => e.status === 'PENDING').length,
    APPROVED: exeats.filter(e => e.status === 'APPROVED').length,
    DENIED: exeats.filter(e => e.status === 'DENIED').length,
  };

  const handleApprove = async (id: number) => {
    setActing(id);
    try {
      await attendanceApi.put(`/api/teacher/exeat/${id}/approve`);
      setExeats(prev => prev.map(e => e.id === id ? { ...e, status: 'APPROVED' } : e));
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed to approve');
    }
    setActing(null);
  };

  const handleDeny = async (id: number) => {
    setActing(id);
    try {
      await attendanceApi.put(`/api/teacher/exeat/${id}/deny`);
      setExeats(prev => prev.map(e => e.id === id ? { ...e, status: 'DENIED' } : e));
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed to deny');
    }
    setActing(null);
  };

  const handleReturn = async (id: number) => {
    setActing(id);
    try {
      await attendanceApi.put(`/api/teacher/exeat/${id}/return`);
      setExeats(prev => prev.map(e => e.id === id ? { ...e, status: 'RETURNED' } : e));
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed to record return');
    }
    setActing(null);
  };

  const handleCreate = async () => {
    if (!selectedStudent || !reason.trim()) {
      Alert.alert('Error', 'Select a student and enter a reason');
      return;
    }
    setCreating(true);
    try {
      const body: any = { studentId: selectedStudent, reason: reason.trim() };
      if (expectedReturn.trim()) {
        body.expectedReturn = expectedReturn.trim();
      }
      await attendanceApi.post('/api/teacher/exeat/create', body);
      Alert.alert('Success', 'Exeat request created');
      setShowCreate(false);
      setSelectedStudent(null);
      setReason('');
      setExpectedReturn('');
      loadData();
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed to create');
    }
    setCreating(false);
  };

  const getCategoryForStatus = (status: string): 'positive' | 'warning' | 'negative' | 'info' => {
    if (status === 'APPROVED') return 'positive';
    if (status === 'DENIED') return 'negative';
    if (status === 'RETURNED') return 'info';
    return 'warning';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'APPROVED') return 'checkmark-circle';
    if (status === 'DENIED') return 'close-circle';
    if (status === 'RETURNED') return 'arrow-forward';
    return 'time';
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '\u2014';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch { return dateStr; }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <AuroraBackground />
        <ActivityIndicator size="large" color={colors.dark} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />

      <View style={{ backgroundColor: colors.bgScreenSurface }}>
        <ScreenHeader
          title="Exeats"
          subtitle="Manage student requests"
          rightElement={
            <TouchableOpacity
              style={{ backgroundColor: colors.dark, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.md, flexDirection: 'row', alignItems: 'center', gap: 6 }}
              onPress={() => setShowCreate(true)}
              activeOpacity={0.7}
            >
              {(() => { const Ic = resolveIcon('add'); return <Ic size={16} color="#FFFFFF" />; })()}
              <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: '#FFFFFF' }}>New</Text>
            </TouchableOpacity>
          }
        />
      </View>

      <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg }}>
        <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
          {(['PENDING', 'APPROVED', 'DENIED'] as FilterTab[]).map(tab => (
            <Chip key={tab} label={`${tab} (${counts[tab]})`} active={filter === tab} onPress={() => setFilter(tab)} />
          ))}
        </View>
      </View>

      <TabBarAwareScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }}>
        {filtered.length === 0 ? (
          <EmptyState icon="document-text-outline" title={`No ${filter.toLowerCase()} exeats`} subtitle="Requests will appear here" />
        ) : (
          filtered.map(exeat => {
            const cat = getCategoryForStatus(exeat.status);
            return (
              <GlassCard key={exeat.id} category={cat} style={{ marginBottom: SPACING.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.md }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                    <AnimatedIcon
                      iconName={getStatusIcon(exeat.status)}
                      category={cat}
                      containerSize={40}
                      containerRadius={RADIUS.sm}
                      size={20}
                      showGlow={false}
                      showFloat={false}
                    />
                    <View>
                      <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{exeat.studentName}</Text>
                      <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 1 }}>{exeat.studentClass}</Text>
                    </View>
                  </View>
                  <CategoryBadge category={cat} label={exeat.status} size="sm" showPulse={exeat.status === 'PENDING'} />
                </View>

                <Text style={{ fontSize: FONT.sm, color: colors.textPrimary, marginBottom: SPACING.sm, lineHeight: 20 }}>{exeat.reason}</Text>

                {exeat.expectedReturn && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <CalendarIc size={14} color={colors.textSecondary} />
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>Expected return: {formatDate(exeat.expectedReturn)}</Text>
                  </View>
                )}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <TimeIc size={14} color={colors.textSecondary} />
                  <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>Created: {formatDate(exeat.createdAt)}</Text>
                </View>
                {exeat.status === 'APPROVED' && exeat.approvedByName && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <PersonIc size={14} color={colors.textSecondary} />
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>Approved by: {exeat.approvedByName}</Text>
                  </View>
                )}

                {exeat.status === 'PENDING' && (
                  <View style={{ flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md }}>
                    <TouchableOpacity
                      style={{ flex: 1, height: 44, borderRadius: RADIUS.md, backgroundColor: CATEGORY.negative.tintBg, alignItems: 'center', justifyContent: 'center', opacity: acting === exeat.id ? 0.5 : 1 }}
                      onPress={() => handleDeny(exeat.id)}
                      disabled={acting === exeat.id}
                      activeOpacity={0.7}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {(() => { const Ic = resolveIcon('close'); return <Ic size={16} color={CATEGORY.negative.icon} />; })()}
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: CATEGORY.negative.icon }}>Deny</Text>
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{ flex: 1, height: 44, borderRadius: RADIUS.md, backgroundColor: CATEGORY.positive.tintBg, alignItems: 'center', justifyContent: 'center', opacity: acting === exeat.id ? 0.5 : 1 }}
                      onPress={() => handleApprove(exeat.id)}
                      disabled={acting === exeat.id}
                      activeOpacity={0.7}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {(() => { const Ic = resolveIcon('checkmark'); return <Ic size={16} color={CATEGORY.positive.icon} />; })()}
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: CATEGORY.positive.icon }}>Approve</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}

                {exeat.status === 'APPROVED' && (
                  <View style={{ flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md }}>
                    <TouchableOpacity
                      style={{ flex: 1, height: 44, borderRadius: RADIUS.md, backgroundColor: CATEGORY.info.tintBg, alignItems: 'center', justifyContent: 'center', opacity: acting === exeat.id ? 0.5 : 1 }}
                      onPress={() => handleReturn(exeat.id)}
                      disabled={acting === exeat.id}
                      activeOpacity={0.7}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {(() => { const Ic = resolveIcon('log-out-outline'); return <Ic size={16} color={CATEGORY.info.icon} />; })()}
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: CATEGORY.info.icon }}>Record Return</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              </GlassCard>
            );
          })
        )}
      </TabBarAwareScrollView>

      <Modal visible={showCreate} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: colors.glassBg, borderTopLeftRadius: RADIUS.xxl, borderTopRightRadius: RADIUS.xxl, padding: SPACING.xl, maxHeight: '80%', borderWidth: 1, borderColor: colors.glassBorder }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xl }}>
              <Text style={{ fontSize: FONT.lg, fontWeight: '700', color: colors.textPrimary }}>Create Exeat</Text>
              <TouchableOpacity onPress={() => setShowCreate(false)} style={{ width: 32, height: 32, borderRadius: RADIUS.sm, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center' }}>
                {(() => { const Ic = resolveIcon('close'); return <Ic size={16} color={colors.textSecondary} />; })()}
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: SPACING.sm }}>Student</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: SPACING.xl }}>
                <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
                  {students.map((stu) => {
                    const isActive = selectedStudent === stu.id;
                    return (
                      <Chip
                        key={stu.id}
                        label={`${stu.firstName} ${stu.lastName}`}
                        active={isActive}
                        onPress={() => setSelectedStudent(stu.id)}
                      />
                    );
                  })}
                </View>
              </ScrollView>

              <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: SPACING.sm }}>Reason</Text>
              <TextInput
                style={{ height: 100, borderWidth: 1.5, borderColor: colors.borderInput, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, fontSize: FONT.sm, color: colors.textPrimary, marginBottom: SPACING.xl, backgroundColor: colors.bgInput, textAlignVertical: 'top' }}
                value={reason}
                onChangeText={setReason}
                placeholder="Why is the student leaving?"
                placeholderTextColor={colors.textMuted}
                multiline
              />

              <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: SPACING.sm }}>Expected Return (optional)</Text>
              <TextInput
                style={{ height: 52, borderWidth: 1.5, borderColor: colors.borderInput, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, fontSize: FONT.sm, color: colors.textPrimary, marginBottom: SPACING.xl, backgroundColor: colors.bgInput }}
                value={expectedReturn}
                onChangeText={setExpectedReturn}
                placeholder="YYYY-MM-DDTHH:MM:SS"
                placeholderTextColor={colors.textMuted}
              />

              <PrimaryButton
                title={creating ? 'Creating...' : 'Create Exeat'}
                onPress={handleCreate}
                loading={creating}
                disabled={creating}
                variant="primary"
                icon="add"
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
