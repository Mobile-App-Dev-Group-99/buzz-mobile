import { useState, useEffect } from 'react';
import { Text, View, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { TabBarAwareScrollView } from '../../src/components/TabBarAwareScrollView';
import { attendanceApi } from '../../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, BOTTOM_NAV_CLEARANCE } from '../../src/context/ThemeContext';
import {
  AuroraBackground,
  ScreenHeader,
  GlassCard,
  AnimatedIcon,
  Avatar,
  CategoryBadge,
  EmptyState,
  resolveIcon,
} from '../../src/components/UIComponents';

interface StudentAttendance {
  scanType: string;
  status: string;
  late: boolean;
  scannedAt: string;
  gate: string;
}

interface StudentInfo {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
}

const CalendarIc = resolveIcon('calendar-outline');
const MapPinIc = resolveIcon('location-outline');

export default function TeacherStudentProfileScreen() {
  const { colors } = useTheme();
  const [myClass, setMyClass] = useState('');
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentInfo | null>(null);
  const [history, setHistory] = useState<StudentAttendance[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const classRes = await attendanceApi.get('/api/teacher/me/class');
        if (classRes.data.assigned && classRes.data.className) {
          setMyClass(classRes.data.className);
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
    })();
  }, []);

  async function selectStudent(student: StudentInfo) {
    setSelectedStudent(student);
    setLoadingHistory(true);
    try {
      const res = await attendanceApi.get(`/api/attendance/student/${student.id}`);
      setHistory(res.data.slice(0, 10));
    } catch (e) { console.warn('Failed:', e); }
    setLoadingHistory(false);
  }

  const filtered = students.filter(s =>
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

  const getAvatarColor = (first: string): 'positive' | 'info' | 'warning' | 'negative' => {
    const palette: ('positive' | 'info' | 'warning' | 'negative')[] = ['positive', 'info', 'warning', 'negative'];
    const charCode = (first?.[0] || 'A').charCodeAt(0);
    return palette[charCode % palette.length];
  };

  const getAttendanceCategory = (status: string, late: boolean): 'positive' | 'warning' | 'info' | 'negative' => {
    if (status === 'ARRIVED') return 'positive';
    if (status === 'LATE' || late) return 'warning';
    if (status === 'DEPARTED') return 'info';
    return 'negative';
  };

  const getAttendanceLabel = (status: string, late: boolean) => {
    if (status === 'ARRIVED') return 'Arrived';
    if (status === 'LATE' || late) return 'Late';
    if (status === 'DEPARTED') return 'Departed';
    return 'Absent';
  };

  const getAttendanceIcon = (status: string, late: boolean) => {
    if (status === 'ARRIVED') return 'checkmark-circle-outline';
    if (status === 'LATE' || late) return 'time-outline';
    if (status === 'DEPARTED') return 'arrow-forward';
    return 'close-circle-outline';
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}>
        <AuroraBackground />
        <ActivityIndicator size="large" color={colors.dark} />
      </View>
    );
  }

  if (!myClass) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
        <AuroraBackground />
        <View style={{ backgroundColor: colors.bgScreenSurface }}>
          <ScreenHeader title="Student Lookup" />
        </View>
        <EmptyState icon="search-outline" title="No Class Assigned" subtitle="Ask your admin to assign you to a class." />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />

      <View style={{ backgroundColor: colors.bgScreenSurface }}>
        <ScreenHeader
          title="Student Lookup"
          subtitle={`${myClass} \u00B7 ${students.length} students`}
        />
      </View>

      {!selectedStudent ? (
        <View style={{ flex: 1 }}>
          <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.md }}>
            <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.glassBg, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: colors.glassBorder, paddingHorizontal: SPACING.lg, gap: SPACING.sm }}>
              {(() => { const Ic = resolveIcon('search'); return <Ic size={18} color={colors.textMuted} />; })()}
              <TextInput
                style={{ flex: 1, fontSize: FONT.sm, color: colors.textPrimary, padding: 0 }}
                placeholder="Search students..."
                placeholderTextColor={colors.textMuted}
                value={search}
                onChangeText={setSearch}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  {(() => { const Ic = resolveIcon('close-circle'); return <Ic size={18} color={colors.textMuted} />; })()}
                </TouchableOpacity>
              )}
            </View>
          </View>

<TabBarAwareScrollView contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }}>
            {filtered.map((stu) => {
              const cat = getAvatarColor(stu.firstName);
              return (
                <GlassCard key={stu.id} onPress={() => selectStudent(stu)} style={{ marginBottom: SPACING.sm }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                    <Avatar name={`${stu.firstName} ${stu.lastName}`} size={42} color={CATEGORY[cat].tintBg} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{stu.firstName} {stu.lastName}</Text>
                      <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{stu.className}</Text>
                    </View>
                    {(() => { const Ic = resolveIcon('chevron-forward'); return <Ic size={16} color={colors.textMuted} />; })()}
                  </View>
                </GlassCard>
              );
            })}
            {filtered.length === 0 && (
              <EmptyState icon="search-outline" title="No students found" subtitle="Try a different search term" />
            )}
          </TabBarAwareScrollView>
        </View>
      ) : (
        <TabBarAwareScrollView contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }}>
          <TouchableOpacity onPress={() => setSelectedStudent(null)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: SPACING.lg }}>
            {(() => { const Ic = resolveIcon('chevron-back'); return <Ic size={18} color={colors.dark} />; })()}
            <Text style={{ fontSize: FONT.sm, color: colors.dark, fontWeight: '600' }}>Back to list</Text>
          </TouchableOpacity>

          <GlassCard style={{ alignItems: 'center', marginBottom: SPACING.xl }}>
            <Avatar name={`${selectedStudent.firstName} ${selectedStudent.lastName}`} size={64} color={CATEGORY.positive.tintBg} />
            <Text style={{ fontSize: FONT.lg, fontWeight: '700', color: colors.textPrimary, marginTop: SPACING.md, marginBottom: 4 }}>{selectedStudent.firstName} {selectedStudent.lastName}</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary }}>{selectedStudent.className}</Text>
          </GlassCard>

          <Text style={{ fontSize: FONT.cardLabel, fontWeight: '800', color: colors.labelMuted, letterSpacing: 1, marginBottom: SPACING.md, marginLeft: 4 }}>RECENT ATTENDANCE</Text>

          {loadingHistory ? (
            <ActivityIndicator size="small" color={colors.dark} style={{ marginTop: SPACING.xl }} />
          ) : history.length === 0 ? (
            <EmptyState icon="document-text-outline" title="No attendance records yet" subtitle="Records will appear here" />
          ) : (
            history.map((h, i) => {
              const cat = getAttendanceCategory(h.status, h.late);
              const label = getAttendanceLabel(h.status, h.late);
              const icon = getAttendanceIcon(h.status, h.late);
              return (
                <GlassCard key={i} category={cat} style={{ marginBottom: SPACING.sm }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                    <AnimatedIcon
                      iconName={icon}
                      category={cat}
                      containerSize={36}
                      containerRadius={RADIUS.sm}
                      size={18}
                      showGlow={false}
                      showFloat={false}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{label}{h.late ? ' (Late)' : ''}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                        <CalendarIc size={12} color={colors.textSecondary} />
                        <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>{new Date(h.scannedAt).toLocaleDateString()}</Text>
                        <MapPinIc size={12} color={colors.textSecondary} />
                        <Text style={{ fontSize: FONT.xs, color: colors.textSecondary }}>{h.gate || '\u2014'}</Text>
                      </View>
                    </View>
                    <Text style={{ fontSize: FONT.xs, color: colors.textMuted }}>{new Date(h.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                  </View>
                </GlassCard>
              );
            })
          )}
        </TabBarAwareScrollView>
      )}
    </View>
  );
}
