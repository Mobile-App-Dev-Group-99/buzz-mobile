import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal } from 'react-native';
import { attendanceApi } from '../../src/services/api';
import { useTheme } from '../../src/context/ThemeContext';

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
  const s = styles(colors);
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
        const studentsRes = await attendanceApi.get(`/api/admin/students/class/${classRes.data.className}`);
        setStudents(studentsRes.data || []);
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

  const getStatusColor = (status: string) => {
    if (status === 'APPROVED') return colors.green;
    if (status === 'DENIED') return colors.red;
    return colors.amber;
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch { return dateStr; }
  };

  if (loading) {
    return (
      <View style={[s.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  return (
    <View style={s.root}>
      <View style={s.header}>
        <View style={s.headerTop}>
          <Text style={s.headerTitle}>Exeats</Text>
          <TouchableOpacity style={s.createBtn} onPress={() => setShowCreate(true)}>
            <Text style={s.createBtnText}>+ New</Text>
          </TouchableOpacity>
        </View>
        <View style={s.filterRow}>
          {(['PENDING', 'APPROVED', 'DENIED'] as FilterTab[]).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[s.filterTab, filter === tab && s.filterTabActive]}
              onPress={() => setFilter(tab)}
            >
              <Text style={[s.filterText, filter === tab && s.filterTextActive]}>
                {tab} ({counts[tab]})
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView style={s.body} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 14, color: colors.textSecondary }}>
              No {filter.toLowerCase()} exeats
            </Text>
          </View>
        ) : (
          filtered.map(exeat => (
            <View key={exeat.id} style={s.exeatCard}>
              <View style={s.exeatTop}>
                <View style={s.exeatStudent}>
                  <View style={[s.exeatAvatar, { backgroundColor: getStatusColor(exeat.status) }]}>
                    <Text style={s.exeatAvatarText}>
                      {(exeat.studentName?.[0] || '?').toUpperCase()}
                    </Text>
                  </View>
                  <View>
                    <Text style={s.exeatName}>{exeat.studentName}</Text>
                    <Text style={s.exeatClass}>{exeat.studentClass}</Text>
                  </View>
                </View>
                <View style={[s.statusBadge, { backgroundColor: getStatusColor(exeat.status) + '20' }]}>
                  <Text style={[s.statusText, { color: getStatusColor(exeat.status) }]}>{exeat.status}</Text>
                </View>
              </View>
              <Text style={s.exeatReason}>{exeat.reason}</Text>
              {exeat.expectedReturn && (
                <Text style={s.exeatMeta}>Expected return: {formatDate(exeat.expectedReturn)}</Text>
              )}
              <Text style={s.exeatMeta}>Created: {formatDate(exeat.createdAt)}</Text>
              {exeat.status === 'APPROVED' && exeat.approvedByName && (
                <Text style={s.exeatMeta}>Approved by: {exeat.approvedByName}</Text>
              )}
              {exeat.status === 'PENDING' && (
                <View style={s.actionRow}>
                  <TouchableOpacity
                    style={[s.actionBtn, s.denyBtn, acting === exeat.id && { opacity: 0.5 }]}
                    onPress={() => handleDeny(exeat.id)}
                    disabled={acting === exeat.id}
                  >
                    <Text style={s.denyBtnText}>✕ Deny</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.actionBtn, s.approveBtn, acting === exeat.id && { opacity: 0.5 }]}
                    onPress={() => handleApprove(exeat.id)}
                    disabled={acting === exeat.id}
                  >
                    <Text style={s.approveBtnText}>✓ Approve</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
        <View style={{ height: 30 }} />
      </ScrollView>

      <Modal visible={showCreate} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Create Exeat</Text>
              <TouchableOpacity onPress={() => setShowCreate(false)}>
                <Text style={s.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={s.fieldLabel}>Student</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                <View style={s.studentPicker}>
                  {students.map((stu) => (
                    <TouchableOpacity
                      key={stu.id}
                      style={[s.studentChip, selectedStudent === stu.id && s.studentChipActive]}
                      onPress={() => setSelectedStudent(stu.id)}
                    >
                      <Text style={[s.studentChipText, selectedStudent === stu.id && s.studentChipTextActive]}>
                        {stu.firstName} {stu.lastName}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={s.fieldLabel}>Reason</Text>
              <TextInput
                style={s.input}
                value={reason}
                onChangeText={setReason}
                placeholder="Why is the student leaving?"
                placeholderTextColor={colors.textSecondary}
                multiline
              />

              <Text style={s.fieldLabel}>Expected Return (optional)</Text>
              <TextInput
                style={s.input}
                value={expectedReturn}
                onChangeText={setExpectedReturn}
                placeholder="YYYY-MM-DDTHH:MM:SS"
                placeholderTextColor={colors.textSecondary}
              />

              <TouchableOpacity
                style={[s.submitBtn, creating && { opacity: 0.6 }]}
                onPress={handleCreate}
                disabled={creating}
              >
                <Text style={s.submitBtnText}>{creating ? 'Creating...' : 'Create Exeat'}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 12, paddingHorizontal: 18 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: colors.white },
    createBtn: { backgroundColor: colors.green, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6 },
    createBtnText: { fontSize: 12, fontWeight: '700', color: colors.white },
    filterRow: { flexDirection: 'row', gap: 8 },
    filterTab: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 6, backgroundColor: colors.inputBg },
    filterTabActive: { backgroundColor: colors.green },
    filterText: { fontSize: 11, fontWeight: '600', color: colors.textSecondary },
    filterTextActive: { color: colors.white },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    exeatCard: {
      backgroundColor: colors.card, borderRadius: 10, padding: 14,
      borderWidth: 1, borderColor: colors.border, marginBottom: 10,
    },
    exeatTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    exeatStudent: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    exeatAvatar: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    exeatAvatarText: { fontSize: 14, fontWeight: '700', color: colors.white },
    exeatName: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
    exeatClass: { fontSize: 11, color: colors.textSecondary },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    statusText: { fontSize: 10, fontWeight: '700' },
    exeatReason: { fontSize: 13, color: colors.textPrimary, marginBottom: 6 },
    exeatMeta: { fontSize: 11, color: colors.textSecondary, marginBottom: 2 },
    actionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
    actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 6, alignItems: 'center' },
    approveBtn: { backgroundColor: colors.greenLight },
    approveBtnText: { fontSize: 13, fontWeight: '700', color: colors.greenDark },
    denyBtn: { backgroundColor: colors.redLight },
    denyBtnText: { fontSize: 13, fontWeight: '700', color: colors.red },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: colors.card, borderTopLeftRadius: 10, borderTopRightRadius: 10, padding: 20, maxHeight: '80%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
    modalClose: { fontSize: 20, color: colors.textSecondary },
    fieldLabel: { fontSize: 11, fontWeight: '700', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
    studentPicker: { flexDirection: 'row', gap: 8 },
    studentChip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.border },
    studentChipActive: { backgroundColor: colors.green, borderColor: colors.green },
    studentChipText: { fontSize: 12, fontWeight: '500', color: colors.textPrimary },
    studentChipTextActive: { color: colors.white },
    input: {
      borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12,
      fontSize: 13, color: colors.textPrimary, marginBottom: 14, minHeight: 44, backgroundColor: colors.inputBg,
    },
    submitBtn: { backgroundColor: colors.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 20 },
    submitBtnText: { fontSize: 14, fontWeight: '700', color: colors.white },
  });
}
