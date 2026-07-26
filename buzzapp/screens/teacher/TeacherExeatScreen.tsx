import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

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

  const getStatusConfig = (status: string) => {
    if (status === 'APPROVED') return { bg: ACCENT.green.tint, color: ACCENT.green.color, icon: 'checkmark-circle' as const };
    if (status === 'DENIED') return { bg: ACCENT.red.tint, color: ACCENT.red.color, icon: 'close-circle' as const };
    return { bg: ACCENT.amber.tint, color: ACCENT.amber.color, icon: 'time' as const };
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch { return dateStr; }
  };

  const getInitials = (name: string) => {
    const parts = name?.split(' ') || [];
    return `${(parts[0]?.[0] || '?').toUpperCase()}${(parts[1]?.[0] || '').toUpperCase()}`;
  };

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
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Exeats</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>Manage student requests</Text>
          </View>
          <TouchableOpacity
            style={{ backgroundColor: colors.dark, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.md, flexDirection: 'row', alignItems: 'center', gap: 6 }}
            onPress={() => setShowCreate(true)}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: '#FFFFFF' }}>New</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg }}>
        <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
          {(['PENDING', 'APPROVED', 'DENIED'] as FilterTab[]).map(tab => {
            const isActive = filter === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg, borderRadius: RADIUS.pill, backgroundColor: isActive ? colors.dark : colors.bgInput }}
                onPress={() => setFilter(tab)}
              >
                <Text style={{ fontSize: FONT.xs, fontWeight: '600', color: isActive ? '#FFFFFF' : colors.textSecondary }}>
                  {tab} ({counts[tab]})
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <View style={{ width: 56, height: 56, borderRadius: RADIUS.xxl, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md }}>
              <Ionicons name="document-text-outline" size={28} color={colors.textMuted} />
            </View>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary }}>No {filter.toLowerCase()} exeats</Text>
          </View>
        ) : (
          filtered.map(exeat => {
            const statusConfig = getStatusConfig(exeat.status);
            return (
              <View key={exeat.id} style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: colors.borderCard, marginBottom: SPACING.sm, ...shadowStyle(colors, 'sm') }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.md }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                    <View style={{ width: 40, height: 40, borderRadius: RADIUS.sm, backgroundColor: statusConfig.bg, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name={statusConfig.icon} size={20} color={statusConfig.color} />
                    </View>
                    <View>
                      <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{exeat.studentName}</Text>
                      <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 1 }}>{exeat.studentClass}</Text>
                    </View>
                  </View>
                  <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill, backgroundColor: statusConfig.bg }}>
                    <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: statusConfig.color }}>{exeat.status}</Text>
                  </View>
                </View>

                <Text style={{ fontSize: FONT.sm, color: colors.textPrimary, marginBottom: SPACING.sm, lineHeight: 20 }}>{exeat.reason}</Text>

                {exeat.expectedReturn && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>Expected return: {formatDate(exeat.expectedReturn)}</Text>
                  </View>
                )}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                  <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>Created: {formatDate(exeat.createdAt)}</Text>
                </View>
                {exeat.status === 'APPROVED' && exeat.approvedByName && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
                    <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>Approved by: {exeat.approvedByName}</Text>
                  </View>
                )}

                {exeat.status === 'PENDING' && (
                  <View style={{ flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md }}>
                    <TouchableOpacity
                      style={{ flex: 1, height: 44, borderRadius: RADIUS.md, backgroundColor: ACCENT.red.tint, alignItems: 'center', justifyContent: 'center', opacity: acting === exeat.id ? 0.5 : 1 }}
                      onPress={() => handleDeny(exeat.id)}
                      disabled={acting === exeat.id}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Ionicons name="close" size={16} color={ACCENT.red.color} />
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: ACCENT.red.color }}>Deny</Text>
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{ flex: 1, height: 44, borderRadius: RADIUS.md, backgroundColor: ACCENT.green.tint, alignItems: 'center', justifyContent: 'center', opacity: acting === exeat.id ? 0.5 : 1 }}
                      onPress={() => handleApprove(exeat.id)}
                      disabled={acting === exeat.id}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Ionicons name="checkmark" size={16} color={ACCENT.green.color} />
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: ACCENT.green.color }}>Approve</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}

                {exeat.status === 'APPROVED' && (
                  <View style={{ flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md }}>
                    <TouchableOpacity
                      style={{ flex: 1, height: 44, borderRadius: RADIUS.md, backgroundColor: ACCENT.blue.tint, alignItems: 'center', justifyContent: 'center', opacity: acting === exeat.id ? 0.5 : 1 }}
                      onPress={() => handleReturn(exeat.id)}
                      disabled={acting === exeat.id}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Ionicons name="log-out-outline" size={16} color={ACCENT.blue.color} />
                        <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: ACCENT.blue.color }}>Record Return</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={showCreate} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: colors.bgCard, borderTopLeftRadius: RADIUS.xxl, borderTopRightRadius: RADIUS.xxl, padding: SPACING.xl, maxHeight: '80%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xl }}>
              <Text style={{ fontSize: FONT.lg, fontWeight: '700', color: colors.textPrimary }}>Create Exeat</Text>
              <TouchableOpacity onPress={() => setShowCreate(false)} style={{ width: 32, height: 32, borderRadius: RADIUS.sm, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: SPACING.sm }}>Student</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: SPACING.xl }}>
                <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
                  {students.map((stu) => {
                    const isActive = selectedStudent === stu.id;
                    return (
                      <TouchableOpacity
                        key={stu.id}
                        style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md, borderRadius: RADIUS.md, backgroundColor: isActive ? colors.dark : colors.bgInput, borderWidth: 1, borderColor: isActive ? colors.dark : colors.borderCard }}
                        onPress={() => setSelectedStudent(stu.id)}
                      >
                        <Text style={{ fontSize: FONT.sm, fontWeight: '500', color: isActive ? '#FFFFFF' : colors.textPrimary }}>
                          {stu.firstName} {stu.lastName}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>

              <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: SPACING.sm }}>Reason</Text>
              <TextInput
                style={{ height: 100, borderWidth: 1.5, borderColor: colors.borderInput, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, fontSize: FONT.sm, color: colors.textPrimary, marginBottom: SPACING.xl, backgroundColor: colors.bgInput, textAlignVertical: 'top' }}
                value={reason}
                onChangeText={setReason}
                placeholder="Why is the student leaving?"
                placeholderTextColor={colors.textMuted}
                multiline
              />

              <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: SPACING.sm }}>Expected Return (optional)</Text>
              <TextInput
                style={{ height: 52, borderWidth: 1.5, borderColor: colors.borderInput, borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg, fontSize: FONT.sm, color: colors.textPrimary, marginBottom: SPACING.xl, backgroundColor: colors.bgInput }}
                value={expectedReturn}
                onChangeText={setExpectedReturn}
                placeholder="YYYY-MM-DDTHH:MM:SS"
                placeholderTextColor={colors.textMuted}
              />

              <TouchableOpacity
                style={{ height: 52, borderRadius: RADIUS.md, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.xl, opacity: creating ? 0.6 : 1 }}
                onPress={handleCreate}
                disabled={creating}
              >
                <Text style={{ fontSize: FONT.md, fontWeight: '700', color: '#FFFFFF' }}>{creating ? 'Creating...' : 'Create Exeat'}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
