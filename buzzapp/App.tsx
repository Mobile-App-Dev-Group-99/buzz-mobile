import { StatusBar } from 'expo-status-bar';
import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { Ionicons } from '@expo/vector-icons';
import { ThemeProvider, useTheme, ThemeColors, ACCENT, SPACING, RADIUS, FONT, shadowStyle } from './src/context/ThemeContext';
import NotificationsScreen from './screens/NotificationsScreen';
import ResultsScreen from './screens/ResultsScreen';
import MessagesScreen from './screens/MessagesScreen';
import ProfileScreen from './screens/ProfileScreen';
import LoginScreen from './screens/LoginScreen';
import OnboardSchoolScreen from './screens/OnboardSchoolScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import GateScanScreen from './screens/gate/GateScanScreen';
import TeacherHomeScreen from './screens/teacher/TeacherHomeScreen';
import TeacherProfileScreen from './screens/teacher/TeacherProfileScreen';
import TeacherExeatScreen from './screens/teacher/TeacherExeatScreen';
import TeacherStudentProfileScreen from './screens/teacher/StudentProfileScreen';
import StudentDashboardScreen from './screens/student/StudentDashboardScreen';
import StudentExeatScreen from './screens/student/StudentExeatScreen';
import StudentProfileScreen from './screens/student/StudentProfileScreen';
import AdminDashboardScreen from './screens/admin/AdminDashboardScreen';
import AdminProfileScreen from './screens/admin/AdminProfileScreen';
import AdminStudentsScreen from './screens/admin/AdminStudentsScreen';
import AdminActionsScreen from './screens/admin/AdminActionsScreen';
import AdminRegisterStudentScreen from './screens/admin/AdminRegisterStudentScreen';
import AdminRegisterParentScreen from './screens/admin/AdminRegisterParentScreen';
import AdminRegisterTeacherScreen from './screens/admin/AdminRegisterTeacherScreen';
import AdminAssignTeacherScreen from './screens/admin/AdminAssignTeacherScreen';
import AdminReportsScreen from './screens/admin/AdminReportsScreen';
import ParentExeatScreen from './screens/parent/ParentExeatScreen';
import { attendanceApi, registerLogoutHandler, unregisterLogoutHandler } from './src/services/api';
import { BOTTOM_NAV_CLEARANCE } from './src/context/ThemeContext';

type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';
interface LoggedInUser { role: UserRole; name: string; }
const Tab = createBottomTabNavigator();
const AdminStack = createNativeStackNavigator();

// ─── Floating Pill Tab Bar ───
function FloatingTabBar({ state, navigation, colors }: any) {
  const { routes, index } = state;
  return (
    <View style={[navStyles.outerWrap, { paddingBottom: Platform.OS === 'ios' ? 28 : 12 }]}>
      <View style={[navStyles.pill, { backgroundColor: colors.bgTabBarFloating }, shadowStyle(colors, 'lg')]}>
        {routes.map((route: any, i: number) => {
          const focused = i === index;
          const iconName = getTabIcon(route.name, focused);
          return (
            <TouchableOpacity
              key={route.name}
              style={navStyles.item}
              onPress={() => navigation.navigate(route.name)}
              activeOpacity={0.7}
            >
              <View style={[navStyles.iconWrap, focused && { backgroundColor: colors.navActiveBg }]}>
                <Ionicons name={iconName} size={20} color={focused ? colors.navActiveText : colors.navInactive} />
              </View>
              <Text style={[navStyles.label, { color: focused ? colors.textPrimary : colors.navInactive, fontWeight: focused ? '700' : '500' }]}>
                {route.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function getTabIcon(name: string, focused: boolean): keyof typeof Ionicons.glyphMap {
  const map: Record<string, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
    'Attendance': ['checkmark-circle-outline', 'checkmark-circle'],
    'Exeats': ['document-text-outline', 'document-text'],
    'Students': ['people-outline', 'people'],
    'Student': ['person-outline', 'person'],
    'Profile': ['settings-outline', 'settings'],
    'Dashboard': ['grid-outline', 'grid'],
    'Home': ['home-outline', 'home'],
    'Alerts': ['notifications-outline', 'notifications'],
    'Results': ['bar-chart-outline', 'bar-chart'],
    'Exeats': ['document-text-outline', 'document-text'],
    'Messages': ['mail-outline', 'mail'],
    'Actions': ['apps-outline', 'apps'],
    'Reports': ['stats-chart-outline', 'stats-chart'],
  };
  const pair = map[name] || ['ellipse-outline', 'ellipse'];
  return focused ? pair[1] : pair[0];
}

const navStyles = StyleSheet.create({
  outerWrap: { position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center' },
  pill: {
    flexDirection: 'row',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    marginHorizontal: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  item: { alignItems: 'center', flex: 1 },
  iconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  label: { fontSize: 10, letterSpacing: 0.2 },
});

// ─── Themed Tab Navigator (uses custom floating bar) ───
function ThemedTabNavigator({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <NavigationContainer>
      <Tab.Navigator
        tabBar={(props) => <FloatingTabBar {...props} colors={colors} />}
        screenOptions={{ headerShown: false }}
      >
        {children}
      </Tab.Navigator>
    </NavigationContainer>
  );
}

// ─── Themed Screen wrapper ───
function ThemedScreen({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return <View style={{ flex: 1, backgroundColor: colors.bgApp }}>{children}<StatusBar style={colors.statusBar} /></View>;
}

// ─── Admin Actions Stack (sub-screens pushed from Actions tab) ───
function AdminActionsStack() {
  const { colors } = useTheme();
  return (
    <AdminStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bgApp },
        animation: 'slide_from_right',
      }}
    >
      <AdminStack.Screen name="ActionsHome" component={AdminActionsScreen} />
      <AdminStack.Screen name="RegisterStudent" component={AdminRegisterStudentScreen} />
      <AdminStack.Screen name="RegisterParent" component={AdminRegisterParentScreen} />
      <AdminStack.Screen name="RegisterTeacher" component={AdminRegisterTeacherScreen} />
      <AdminStack.Screen name="AssignClass" component={AdminAssignTeacherScreen} />
    </AdminStack.Navigator>
  );
}

// ─── Parent HomeScreen (inline) ───
function HomeScreen() {
  const { colors } = useTheme();
  const [children, setChildren] = useState<any[]>([]);
  const [selectedChild, setSelectedChild] = useState<number>(0);
  const [childAttendance, setChildAttendance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await attendanceApi.get('/api/parent/me/children');
        const kids = res.data.children || res.data || [];
        const parentData = res.data.parent;
        if (parentData?.parentId) await SecureStore.setItemAsync('parent_id', String(parentData.parentId));
        setChildren(kids);
        if (kids.length > 0) setSelectedChild(kids[0].id);
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!selectedChild) return;
    (async () => {
      try {
        const res = await attendanceApi.get(`/api/attendance/student/${selectedChild}`);
        setChildAttendance(res.data);
      } catch (e) { console.warn('Failed:', e); }
    })();
  }, [selectedChild]);

  const latestEvent = childAttendance.length > 0 ? childAttendance[0] : null;
  const selectedChildData = children.find(c => c.id === selectedChild);

  const weekStatuses = (() => {
    const statuses: string[] = [];
    const now = new Date();
    for (let i = 0; i < 5; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - now.getDay() + 1 + i);
      const dateStr = d.toISOString().slice(0, 10);
      const event = childAttendance.find((e: any) => e.scannedAt?.startsWith(dateStr));
      if (event) {
        const s = (event.status || '').toUpperCase();
        if (s === 'LATE') statuses.push('late');
        else if (s === 'ABSENT') statuses.push('absent');
        else statuses.push('present');
      } else if (d.toDateString() === now.toDateString()) statuses.push('today');
      else statuses.push('absent');
    }
    return statuses;
  })();

  const getStatusColor = (status: string) => {
    if (status === 'present') return colors.green;
    if (status === 'late') return colors.amber;
    if (status === 'absent') return colors.red;
    if (status === 'today') return colors.textPrimary;
    return colors.borderCard;
  };

  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator size="large" color={colors.dark} /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <StatusBar style={colors.statusBar} />
      {/* Header */}
      <View style={[hs.header, { backgroundColor: colors.bgHeader }]}>
        <View style={hs.headerRow}>
          <View>
            <Text style={[hs.greeting, { color: colors.textInverse }]}>{getGreeting()}</Text>
            <Text style={hs.sub}>Parent Dashboard</Text>
          </View>
          <TouchableOpacity style={[hs.bell, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
            <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        {children.length > 0 && (
          <View style={hs.childRow}>
            {children.map((child) => (
              <TouchableOpacity
                key={child.id}
                style={[hs.childPill, selectedChild === child.id && { backgroundColor: colors.green }]}
                onPress={() => setSelectedChild(child.id)}
              >
                <Text style={{ fontSize: 12, color: selectedChild === child.id ? '#FFFFFF' : '#AAAAAA', fontWeight: '600' }}>
                  {child.firstName} · {child.className}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <ScrollView style={{ flex: 1, paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg }} showsVerticalScrollIndicator={false}>
        {/* Latest event */}
        {latestEvent && (
          <View style={[hs.notifCard, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }, shadowStyle(colors, 'sm')]}>
            <View style={[hs.notifIcon, { backgroundColor: ACCENT.green.tint }]}>
              <Ionicons name="walk-outline" size={22} color={ACCENT.green.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{selectedChildData?.firstName} arrived</Text>
              <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{latestEvent.gate} · {new Date(latestEvent.scannedAt).toLocaleTimeString()}</Text>
            </View>
          </View>
        )}

        {/* Stats */}
        <View style={{ flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg }}>
          <View style={[hs.statCard, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }, shadowStyle(colors, 'sm')]}>
            <Ionicons name="people-outline" size={18} color={ACCENT.blue.color} />
            <Text style={[hs.statVal, { color: colors.textPrimary }]}>{children.length}</Text>
            <Text style={[hs.statLabel, { color: colors.textSecondary }]}>Children</Text>
          </View>
          <View style={[hs.statCard, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }, shadowStyle(colors, 'sm')]}>
            <Ionicons name="scan-outline" size={18} color={ACCENT.green.color} />
            <Text style={[hs.statVal, { color: colors.textPrimary }]}>{childAttendance.length}</Text>
            <Text style={[hs.statLabel, { color: colors.textSecondary }]}>Scans Today</Text>
          </View>
        </View>

        {/* Week calendar */}
        <View style={[hs.calCard, { backgroundColor: colors.bgCard, borderColor: colors.borderCard }, shadowStyle(colors, 'sm')]}>
          <Text style={[hs.calTitle, { color: colors.textSecondary }]}>THIS WEEK</Text>
          <View style={hs.calRow}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => {
              const status = i < 5 ? weekStatuses[i] : 'empty';
              return (
                <View key={day} style={hs.calDay}>
                  <Text style={[hs.calDayLabel, { color: colors.textMuted }]}>{day}</Text>
                  <View style={[hs.calDot, { backgroundColor: getStatusColor(status) }]}>
                    <Text style={hs.calDotText}>{status === 'present' ? '✓' : status === 'late' ? 'L' : status === 'absent' ? 'A' : status === 'today' ? '•' : '–'}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        <View style={{ height: BOTTOM_NAV_CLEARANCE }} />
      </ScrollView>
    </View>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const hs = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: SPACING.xl, paddingHorizontal: SPACING.xl, borderBottomLeftRadius: RADIUS.xxl, borderBottomRightRadius: RADIUS.xxl },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.lg },
  greeting: { fontSize: FONT.xxl, fontWeight: '700', letterSpacing: -0.5 },
  sub: { fontSize: FONT.sm, color: '#888888', marginTop: 2 },
  bell: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  childRow: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  childPill: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: RADIUS.pill, backgroundColor: 'rgba(255,255,255,0.08)' },
  notifCard: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.lg, borderRadius: RADIUS.xxl, borderWidth: 1, marginBottom: SPACING.lg },
  notifIcon: { width: 44, height: 44, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  statCard: { flex: 1, padding: SPACING.xl, borderRadius: RADIUS.xxl, borderWidth: 1, alignItems: 'flex-start', gap: SPACING.sm },
  statVal: { fontSize: 32, fontWeight: '700', letterSpacing: -1 },
  statLabel: { fontSize: FONT.xs, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  calCard: { padding: SPACING.xl, borderRadius: RADIUS.xxl, borderWidth: 1, marginBottom: SPACING.lg },
  calTitle: { fontSize: FONT.xs, fontWeight: '700', letterSpacing: 0.6, marginBottom: SPACING.lg },
  calRow: { flexDirection: 'row', justifyContent: 'space-between' },
  calDay: { alignItems: 'center', gap: 6 },
  calDayLabel: { fontSize: FONT.xs },
  calDot: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  calDotText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
});

// ─── Main App ───
export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppInner />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function AppInner() {
  const { colors } = useTheme();
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [authScreen, setAuthScreen] = useState<'login' | 'onboard' | 'forgot'>('login');

  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync('jwt_token');
      const role = await SecureStore.getItemAsync('user_role');
      const username = await SecureStore.getItemAsync('user_username');
      if (token && role) setUser({ role: role as UserRole, name: username || '' });
    })();
  }, []);

  const handleLogin = useCallback((role: UserRole, name: string) => setUser({ role, name }), []);

  const handleLogout = useCallback(async () => {
    const keys = ['jwt_token', 'user_role', 'user_id', 'user_school_id', 'user_email', 'user_username', 'parent_id'];
    for (const key of keys) await SecureStore.deleteItemAsync(key);
    setUser(null);
    setAuthScreen('login');
  }, []);

  useEffect(() => {
    registerLogoutHandler(handleLogout);
    return () => unregisterLogoutHandler();
  }, [handleLogout]);

  if (!user) {
    if (authScreen === 'onboard') return <ThemedScreen><OnboardSchoolScreen onLogin={handleLogin} onBack={() => setAuthScreen('login')} /></ThemedScreen>;
    if (authScreen === 'forgot') return <ThemedScreen><ForgotPasswordScreen onBack={() => setAuthScreen('login')} /></ThemedScreen>;
    return <ThemedScreen><LoginScreen onLogin={handleLogin} onNavigateToOnboard={() => setAuthScreen('onboard')} onNavigateToForgot={() => setAuthScreen('forgot')} /></ThemedScreen>;
  }

  if (user.role === 'GATE_ATTENDANT') return <ThemedScreen><GateScanScreen onLogout={handleLogout} /></ThemedScreen>;

  if (user.role === 'TEACHER') return (
    <ThemedTabNavigator>
      <Tab.Screen name="Attendance" component={TeacherHomeScreen} />
      <Tab.Screen name="Exeats" component={TeacherExeatScreen} />
      <Tab.Screen name="Student" component={TeacherStudentProfileScreen} />
      <Tab.Screen name="Profile">{() => <TeacherProfileScreen onLogout={handleLogout} />}</Tab.Screen>
    </ThemedTabNavigator>
  );

  if (user.role === 'STUDENT') return (
    <ThemedTabNavigator>
      <Tab.Screen name="Home" component={StudentDashboardScreen} />
      <Tab.Screen name="Exeat" component={StudentExeatScreen} />
      <Tab.Screen name="Profile">{() => <StudentProfileScreen onLogout={handleLogout} />}</Tab.Screen>
    </ThemedTabNavigator>
  );

  if (user.role === 'ADMIN') return (
    <ThemedTabNavigator>
      <Tab.Screen name="Dashboard" component={AdminDashboardScreen} />
      <Tab.Screen name="Students" component={AdminStudentsScreen} />
      <Tab.Screen name="Actions" component={AdminActionsStack} />
      <Tab.Screen name="Reports" component={AdminReportsScreen} />
      <Tab.Screen name="Profile">{() => <AdminProfileScreen onLogout={handleLogout} />}</Tab.Screen>
    </ThemedTabNavigator>
  );

  // PARENT
  return (
    <ThemedTabNavigator>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Exeats" component={ParentExeatScreen} />
      <Tab.Screen name="Alerts" component={NotificationsScreen} />
      <Tab.Screen name="Results" component={ResultsScreen} />
      <Tab.Screen name="Profile">{() => <ProfileScreen onLogout={handleLogout} />}</Tab.Screen>
    </ThemedTabNavigator>
  );
}
