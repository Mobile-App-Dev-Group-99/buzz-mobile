import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { TabBarAwareScrollView } from '../src/components/TabBarAwareScrollView';
import { attendanceApi } from '../src/services/api';
import { useTheme, SPACING, RADIUS, FONT, BOTTOM_NAV_CLEARANCE, CategoryKey } from '../src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, ScreenHeader, CategoryBadge, EmptyState, Chip, StatTile, PrimaryButton } from '../src/components/UIComponents';

const TERMS = ['Term 1', 'Term 2', 'Term 3'];

interface Child {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
}

interface SubjectResult {
  subject: string;
  score: number | null;
  grade: string | null;
  teacherRemark: string | null;
}

interface TermGroup {
  term: string;
  year: number;
  subjects: SubjectResult[];
}

interface AcademicData {
  studentId: number;
  studentName: string;
  className: string;
  terms: TermGroup[];
}

type TabKey = 'attendance' | 'academic';

export default function ResultsScreen() {
  const { colors } = useTheme();
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<number>(0);
  const [selectedTerm, setSelectedTerm] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey>('attendance');
  const [attendance, setAttendance] = useState<any[]>([]);
  const [termSummary, setTermSummary] = useState<any>(null);
  const [academicData, setAcademicData] = useState<AcademicData | null>(null);
  const [loading, setLoading] = useState(true);
  const [academicLoading, setAcademicLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await attendanceApi.get('/api/parent/me/children');
        const kids = Array.isArray(res.data) ? res.data : res.data?.children || [];
        setChildren(kids);
        if (kids.length > 0) setSelectedChild(kids[0].id);
      } catch (e) { console.warn('Failed to load children:', e); }
      setLoading(false);
    })();
  }, []);

  const fetchAttendance = useCallback(async () => {
    if (!selectedChild) return;
    try {
      const [attRes, termRes] = await Promise.all([
        attendanceApi.get(`/api/attendance/student/${selectedChild}`),
        attendanceApi.get(`/api/attendance/student/${selectedChild}/term`),
      ]);
      setAttendance(attRes.data || []);
      setTermSummary(termRes.data || null);
    } catch (e) {
      console.warn('Failed to load attendance:', e);
      setAttendance([]);
      setTermSummary(null);
    }
  }, [selectedChild]);

  const fetchAcademic = useCallback(async () => {
    if (!selectedChild) return;
    setAcademicLoading(true);
    try {
      const res = await attendanceApi.get(`/api/academic/student/${selectedChild}`);
      if (Array.isArray(res.data) && res.data.length === 0) {
        setAcademicData(null);
      } else {
        setAcademicData(res.data);
      }
    } catch (e) {
      console.warn('Failed to load academic results:', e);
      setAcademicData(null);
    }
    setAcademicLoading(false);
  }, [selectedChild]);

  useEffect(() => { fetchAttendance(); }, [fetchAttendance]);
  useEffect(() => { fetchAcademic(); }, [fetchAcademic]);

  const selectedChildData = children.find(c => c.id === selectedChild);
  const childName = selectedChildData
    ? `${selectedChildData.firstName} ${selectedChildData.lastName}`.trim()
    : 'Your child';

  const filteredAttendance = selectedTerm === 0
    ? attendance
    : attendance.filter((e: any) => {
        if (!e.scannedAt) return false;
        const month = new Date(e.scannedAt).getMonth();
        if (selectedTerm === 1) return month >= 0 && month <= 3;
        if (selectedTerm === 2) return month >= 4 && month <= 7;
        return month >= 8 && month <= 11;
      });

  const presentCount = filteredAttendance.filter((e: any) => e.status === 'ARRIVED').length;
  const lateCount = filteredAttendance.filter((e: any) => e.status === 'LATE').length;
  const absentCount = filteredAttendance.filter((e: any) => e.status === 'ABSENT').length;
  const totalDays = presentCount + lateCount + absentCount;
  const rate = termSummary?.percentage != null ? Math.round(termSummary.percentage) : (totalDays > 0 ? Math.round(((presentCount + lateCount) / totalDays) * 100) : 0);
  const streak = termSummary?.currentStreak || 0;
  const hasAttendanceData = attendance.length > 0 || (termSummary && termSummary.percentage != null);

  const getAttendanceCategory = (rate: number): CategoryKey => {
    if (rate >= 80) return 'positive';
    if (rate >= 60) return 'warning';
    return 'negative';
  };

  const rateCategory = getAttendanceCategory(rate);

  const selectedTermAcademic = academicData?.terms?.find(t => {
    const idx = TERMS.indexOf(t.term);
    return idx === selectedTerm || (selectedTerm === 0 && idx === 0);
  });

  const allTerms = academicData?.terms || [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <AuroraBackground />
      <ScreenHeader title="Results" subtitle={childName} />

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

      <View style={s.tabRow}>
        {([{ key: 'attendance', label: 'Attendance' }, { key: 'academic', label: 'Academic' }] as const).map(tab => (
          <Chip
            key={tab.key}
            label={tab.label}
            active={activeTab === tab.key}
            onPress={() => setActiveTab(tab.key)}
            icon={tab.key === 'attendance' ? 'calendar-outline' : 'school-outline'}
          />
        ))}
      </View>

      {activeTab === 'attendance' && (
        <>
          <View style={s.termRow}>
            {TERMS.map((t, i) => (
              <Chip
                key={t}
                label={t}
                active={selectedTerm === i}
                onPress={() => setSelectedTerm(i)}
                icon="calendar-outline"
              />
            ))}
          </View>

          <TabBarAwareScrollView contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }}>
            {loading ? (
              <View style={s.loadingWrap}>
                <AnimatedIcon iconName="document-text" category="info" containerSize={48} containerRadius={14} size={24} />
              </View>
            ) : !hasAttendanceData ? (
              <View style={s.emptyWrap}>
                <EmptyState
                  icon="document-text-outline"
                  title="No Attendance Data"
                  subtitle={`${childName}'s attendance results will appear here once data is recorded.`}
                />
              </View>
            ) : (
              <>
                <View style={s.statsRow}>
                  <View style={s.statHalf}>
                    <StatTile
                      label="Attendance"
                      value={rate}
                      subtitle="% this term"
                      iconName="checkmark-circle-outline"
                      category={rateCategory}
                      staggerIndex={0}
                    />
                  </View>
                  <View style={s.statHalf}>
                    <StatTile
                      label="Streak"
                      value={streak}
                      subtitle="consecutive days"
                      iconName="flame"
                      category={streak > 0 ? 'positive' : 'info'}
                      staggerIndex={1}
                    />
                  </View>
                </View>

                <GlassCard style={s.summaryCard}>
                  <Text style={[s.summaryLabel, { color: colors.labelMuted }]}>Attendance Summary</Text>
                  <View style={[s.summaryDivider, { backgroundColor: colors.divider }]} />
                  <View style={s.summaryRow}>
                    <View style={s.summaryItem}>
                      <AnimatedIcon iconName="checkmark-circle-outline" category="positive" containerSize={28} containerRadius={RADIUS.sm} size={14} showGlow={false} showFloat={false} />
                      <Text style={[s.summaryValue, { color: colors.green }]}>{presentCount + lateCount}</Text>
                      <Text style={[s.summaryDesc, { color: colors.textSecondary }]}>Present</Text>
                    </View>
                    <View style={[s.summaryDividerVert, { backgroundColor: colors.divider }]} />
                    <View style={s.summaryItem}>
                      <AnimatedIcon iconName="time-outline" category="warning" containerSize={28} containerRadius={RADIUS.sm} size={14} showGlow={false} showFloat={false} />
                      <Text style={[s.summaryValue, { color: colors.amber }]}>{lateCount}</Text>
                      <Text style={[s.summaryDesc, { color: colors.textSecondary }]}>Late</Text>
                    </View>
                    <View style={[s.summaryDividerVert, { backgroundColor: colors.divider }]} />
                    <View style={s.summaryItem}>
                      <AnimatedIcon iconName="close-circle-outline" category="negative" containerSize={28} containerRadius={RADIUS.sm} size={14} showGlow={false} showFloat={false} />
                      <Text style={[s.summaryValue, { color: colors.red }]}>{absentCount}</Text>
                      <Text style={[s.summaryDesc, { color: colors.textSecondary }]}>Absent</Text>
                    </View>
                  </View>
                </GlassCard>

                {filteredAttendance.length > 0 && (
                  <GlassCard style={s.recordCard}>
                    <Text style={[s.summaryLabel, { color: colors.labelMuted }]}>Recent Records</Text>
                    <View style={[s.summaryDivider, { backgroundColor: colors.divider }]} />
                    {filteredAttendance.slice(0, 10).map((event: any, i: number) => {
                      const statusConfig: Record<string, { category: CategoryKey; label: string; icon: string }> = {
                        ARRIVED: { category: 'positive', label: 'Present', icon: 'checkmark-circle-outline' },
                        LATE: { category: 'warning', label: 'Late', icon: 'time-outline' },
                        ABSENT: { category: 'negative', label: 'Absent', icon: 'close-circle-outline' },
                      };
                      const config = statusConfig[event.status] || { category: 'info', label: event.status, icon: 'alert-circle-outline' };
                      const dateStr = event.scannedAt ? new Date(event.scannedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '\u2014';
                      return (
                        <View key={i} style={[s.recordRow, i < filteredAttendance.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}>
                          <View style={s.recordLeft}>
                            <AnimatedIcon iconName={config.icon} category={config.category} containerSize={28} containerRadius={RADIUS.sm} size={14} showGlow={false} showFloat={false} />
                            <Text style={[s.recordDate, { color: colors.textPrimary }]}>{dateStr}</Text>
                          </View>
                          <CategoryBadge category={config.category} label={config.label} size="sm" />
                        </View>
                      );
                    })}
                  </GlassCard>
                )}
              </>
            )}
          </TabBarAwareScrollView>
        </>
      )}

      {activeTab === 'academic' && (
        <TabBarAwareScrollView contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }}>
          {allTerms.length > 0 && (
            <View style={s.termRow}>
              {allTerms.map(t => {
                const idx = TERMS.indexOf(t.term);
                return (
                  <Chip
                    key={`${t.term}-${t.year}`}
                    label={`${t.term} ${t.year}`}
                    active={selectedTermAcademic?.term === t.term}
                    onPress={() => {
                      const i = TERMS.indexOf(t.term);
                      setSelectedTerm(i >= 0 ? i : 0);
                    }}
                    icon="calendar-outline"
                  />
                );
              })}
            </View>
          )}

          {academicLoading ? (
            <View style={s.loadingWrap}>
              <AnimatedIcon iconName="school" category="info" containerSize={48} containerRadius={14} size={24} />
            </View>
          ) : !academicData ? (
            <View style={s.emptyWrap}>
              <EmptyState
                icon="school-outline"
                title="No Academic Results"
                subtitle={`Academic grades for ${childName} will appear here once results are published.`}
              />
            </View>
          ) : selectedTermAcademic ? (
            <>
              <GlassCard style={s.termHeaderCard}>
                <View style={s.termHeaderRow}>
                  <AnimatedIcon iconName="school-outline" category="positive" containerSize={36} containerRadius={RADIUS.sm} size={18} showGlow={false} showFloat={false} />
                  <View>
                    <Text style={[s.termHeaderTitle, { color: colors.textPrimary }]}>{selectedTermAcademic.term} {selectedTermAcademic.year}</Text>
                    <Text style={[s.termHeaderSub, { color: colors.textSecondary }]}>{selectedChildData?.className} · {selectedTermAcademic.subjects.length} subjects</Text>
                  </View>
                </View>
              </GlassCard>

              {selectedTermAcademic.subjects.map((subj, i) => {
                const gradeColor: CategoryKey = !subj.grade ? 'info' :
                  subj.grade === 'A' || subj.grade === 'B+' ? 'positive' :
                  subj.grade === 'B' || subj.grade === 'C+' ? 'warning' : 'negative';
                return (
                  <GlassCard key={i} style={s.subjectCard}>
                    <View style={s.subjectRow}>
                      <View style={s.subjectInfo}>
                        <Text style={[s.subjectName, { color: colors.textPrimary }]}>{subj.subject}</Text>
                        {subj.teacherRemark && (
                          <Text style={[s.subjectRemark, { color: colors.textSecondary }]}>{subj.teacherRemark}</Text>
                        )}
                      </View>
                      <View style={s.subjectStats}>
                        {subj.score != null && (
                          <Text style={[s.subjectScore, { color: colors.textPrimary }]}>{subj.score}%</Text>
                        )}
                        {subj.grade && (
                          <CategoryBadge category={gradeColor} label={subj.grade} size="sm" />
                        )}
                      </View>
                    </View>
                  </GlassCard>
                );
              })}
            </>
          ) : (
            <View style={s.emptyWrap}>
              <EmptyState
                icon="school-outline"
                title="Select a Term"
                subtitle="Choose a term above to view results."
              />
            </View>
          )}
        </TabBarAwareScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  childRow: { paddingHorizontal: SPACING.xl, marginBottom: SPACING.sm },
  childPills: { flexDirection: 'row', gap: SPACING.sm },
  tabRow: { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.xl, marginBottom: SPACING.md },
  termRow: { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.xl, marginBottom: SPACING.xl },
  loadingWrap: { alignItems: 'center', paddingTop: 60 },
  emptyWrap: { paddingTop: 20 },
  statsRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md },
  statHalf: { flex: 1 },
  summaryCard: { marginBottom: SPACING.md },
  summaryLabel: { fontSize: FONT.cardLabel, fontWeight: '800', marginBottom: SPACING.lg, textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryDivider: { height: 1, marginBottom: SPACING.lg },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around' },
  summaryItem: { alignItems: 'center', flex: 1 },
  summaryValue: { fontSize: FONT.xxl, fontWeight: '800', marginTop: SPACING.sm },
  summaryDesc: { fontSize: FONT.xs, marginTop: SPACING.xs },
  summaryDividerVert: { width: 1, alignSelf: 'stretch' },
  recordCard: { marginBottom: SPACING.md },
  recordRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SPACING.md },
  recordLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  recordDate: { fontSize: FONT.sm, fontWeight: '500' },
  termHeaderCard: { marginBottom: SPACING.md },
  termHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  termHeaderTitle: { fontSize: FONT.lg, fontWeight: '700' },
  termHeaderSub: { fontSize: FONT.xs, marginTop: 2 },
  subjectCard: { marginBottom: SPACING.sm },
  subjectRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subjectInfo: { flex: 1 },
  subjectName: { fontSize: FONT.sm, fontWeight: '600' },
  subjectRemark: { fontSize: FONT.xs, marginTop: 2 },
  subjectStats: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  subjectScore: { fontSize: FONT.md, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
