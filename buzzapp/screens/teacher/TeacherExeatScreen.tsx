import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal } from 'react-native';
import { attendanceApi } from '../../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#854F0B', amberLight: '#FAEEDA',
  red: '#791F1F', redLight: '#FCEBEB', gray: '#F7F6F2',
  white: '#ffffff', textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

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
    } catch (e) { }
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
    if (status === 'APPROVED') return COLORS.green;
    if (status === 'DENIED') return COLORS.red;
    return COLORS.amber;
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch { return dateStr; }
  };

  if (loading) {
    return (
      <View style={[styles.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.green} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Exeats</Text>
          <TouchableOpacity style={styles.createBtn} onPress={() => setShowCreate(true)}>
            <Text style={styles.createBtnText}>+ New</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.filterRow}>
          {(['PENDING', 'APPROVED', 'DENIED'] as FilterTab[]).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.filterTab, filter === tab && styles.filterTabActive]}
              onPress={() => setFilter(tab)}
            >
              <Text style={[styles.filterText, filter === tab && styles.filterTextActive]}>
                {tab} ({counts[tab]})
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 14, color: COLORS.textSecondary }}>
              No {filter.toLowerCase()} exeats
            </Text>
          </View>
        ) : (
          filtered.map(exeat => (
            <View key={exeat.id} style={styles.exeatCard}>
              <View style={styles.exeatTop}>
                <View style={styles.exeatStudent}>
                  <View style={[styles.exeatAvatar, { backgroundColor: getStatusColor(exeat.status) }]}>
                    <Text style={styles.exeatAvatarText}>
                      {(exeat.studentName?.[0] || '?').toUpperCase()}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.exeatName}>{exeat.studentName}</Text>
                    <Text style={styles.exeatClass}>{exeat.studentClass}</Text>
                  </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(exeat.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(exeat.status) }]}>{exeat.status}</Text>
                </View>
              </View>
              <Text style={styles.exeatReason}>{exeat.reason}</Text>
              {exeat.expectedReturn && (
                <Text style={styles.exeatMeta}>Expected return: {formatDate(exeat.expectedReturn)}</Text>
              )}
              <Text style={styles.exeatMeta}>Created: {formatDate(exeat.createdAt)}</Text>
              {exeat.status === 'APPROVED' && exeat.approvedByName && (
                <Text style={styles.exeatMeta}>Approved by: {exeat.approvedByName}</Text>
              )}
              {exeat.status === 'PENDING' && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.denyBtn, acting === exeat.id && { opacity: 0.5 }]}
                    onPress={() => handleDeny(exeat.id)}
                    disabled={acting === exeat.id}
                  >
                    <Text style={styles.denyBtnText}>✕ Deny</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.approveBtn, acting === exeat.id && { opacity: 0.5 }]}
                    onPress={() => handleApprove(exeat.id)}
                    disabled={acting === exeat.id}
                  >
                    <Text style={styles.approveBtnText}>✓ Approve</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
        <View style={{ height: 30 }} />
      </ScrollView>

      <Modal visible={showCreate} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Exeat</Text>
              <TouchableOpacity onPress={() => setShowCreate(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Student</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                <View style={styles.studentPicker}>
                  {students.map(s => (
                    <TouchableOpacity
                      key={s.id}
                      style={[styles.studentChip, selectedStudent === s.id && styles.studentChipActive]}
                      onPress={() => setSelectedStudent(s.id)}
                    >
                      <Text style={[styles.studentChipText, selectedStudent === s.id && styles.studentChipTextActive]}>
                        {s.firstName} {s.lastName}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={styles.fieldLabel}>Reason</Text>
              <TextInput
                style={styles.input}
                value={reason}
                onChangeText={setReason}
                placeholder="Why is the student leaving?"
                placeholderTextColor="#ccc"
                multiline
              />

              <Text style={styles.fieldLabel}>Expected Return (optional)</Text>
              <TextInput
                style={styles.input}
                value={expectedReturn}
                onChangeText={setExpectedReturn}
                placeholder="YYYY-MM-DDTHH:MM:SS"
                placeholderTextColor="#ccc"
              />

              <TouchableOpacity
                style={[styles.submitBtn, creating && { opacity: 0.6 }]}
                onPress={handleCreate}
                disabled={creating}
              >
                <Text style={styles.submitBtnText}>{creating ? 'Creating...' : 'Create Exeat'}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 12, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  createBtn: { backgroundColor: COLORS.green, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6 },
  createBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.white },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterTab: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.08)' },
  filterTabActive: { backgroundColor: COLORS.green },
  filterText: { fontSize: 11, fontWeight: '600', color: '#aaa' },
  filterTextActive: { color: COLORS.white },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  exeatCard: {
    backgroundColor: COLORS.white, borderRadius: 10, padding: 14,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 10,
  },
  exeatTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  exeatStudent: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  exeatAvatar: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  exeatAvatarText: { fontSize: 14, fontWeight: '700', color: COLORS.white },
  exeatName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  exeatClass: { fontSize: 11, color: COLORS.textSecondary },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 10, fontWeight: '700' },
  exeatReason: { fontSize: 13, color: COLORS.textPrimary, marginBottom: 6 },
  exeatMeta: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 2 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 6, alignItems: 'center' },
  approveBtn: { backgroundColor: COLORS.greenLight },
  approveBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.greenDark },
  denyBtn: { backgroundColor: COLORS.redLight },
  denyBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.red },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.white, borderTopLeftRadius: 10, borderTopRightRadius: 10, padding: 20, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  modalClose: { fontSize: 20, color: COLORS.textSecondary },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  studentPicker: { flexDirection: 'row', gap: 8 },
  studentChip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 12, backgroundColor: COLORS.gray, borderWidth: 1, borderColor: COLORS.border },
  studentChipActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  studentChipText: { fontSize: 12, fontWeight: '500', color: COLORS.textPrimary },
  studentChipTextActive: { color: COLORS.white },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 12,
    fontSize: 13, color: COLORS.textPrimary, marginBottom: 14, minHeight: 44,
  },
  submitBtn: { backgroundColor: COLORS.green, borderRadius: 6, padding: 16, alignItems: 'center', marginBottom: 20 },
  submitBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.white },
});
