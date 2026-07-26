import { StatusBar } from 'expo-status-bar';
import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as SecureStore from 'expo-secure-store';
import { ThemeProvider, useTheme, lightColors, darkColors } from './src/context/ThemeContext';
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
import { attendanceApi, registerLogoutHandler, unregisterLogoutHandler } from './src/services/api';

function TabIcon({ icon, color, focused, label }: { icon: string; color: string; focused: boolean; label: string }) {
  return (
    <View style={tabStyles.iconWrap}>
      {focused && <View style={tabStyles.activeIndicator} />}
      <Text style={[tabStyles.icon, { color }]}>{icon}</Text>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: { alignItems: 'center', justifyContent: 'center', minHeight: 32 },
  activeIndicator: {
    position: 'absolute',
    top: -8,
    width: 20,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'transparent',
  },
  icon: { fontSize: 18, fontWeight: '400' },
});

function getDotColor(status: string, colors: any) {
  if (status === 'present') return colors.green;
  if (status === 'late') return colors.amber;
  if (status === 'absent') return colors.red;
  if (status === 'today') return colors.textPrimary;
  return colors.border;
}

function getDotLabel(status: string) {
  if (status === 'present') return '✓';
  if (status === 'late') return 'L';
  if (status === 'absent') return 'A';
  if (status === 'today') return '•';
  return '–';
}

interface ChildData { id: number; firstName: string; lastName: string; className: string; }
interface AttendanceEntry { scannedAt: string; status: string; gate: string; }

function HomeScreen() {
  const { colors } = useTheme();
  const [children, setChildren] = useState<ChildData[]>([]);
  const [selectedChild, setSelectedChild] = useState<number>(0);
  const [childAttendance, setChildAttendance] = useState<AttendanceEntry[]>([]);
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
      } catch (e) { console.warn('Failed to load children:', e); }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!selectedChild) return;
    (async () => {
      try {
        const res = await attendanceApi.get(`/api/attendance/student/${selectedChild}`);
        setChildAttendance(res.data);
      } catch (e) { console.warn('Failed to load attendance:', e); }
    })();
  }, [selectedChild]);

  const latestEvent = childAttendance.length > 0 ? childAttendance[0] : null;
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
      } else if (d.toDateString() === now.toDateString()) {
        statuses.push('today');
      } else {
        statuses.push('absent');
      }
    }
    return statuses;
  })();
  const selectedChildData = children.find(c => c.id === selectedChild);
  const s = screenStyles(colors);

  if (loading) {
    return <View style={[s.root, { alignItems: 'center', justifyContent: 'center' }]}><ActivityIndicator size="large" color={colors.green} /></View>;
  }

  return (
    <View style={s.root}>
      <StatusBar style={colors.statusBar} />
      <View style={s.header}>
        <View style={s.headerTop}>
          <View style={s.logoRow}>
            <View style={s.logoMark}><Text style={s.logoIcon}>B</Text></View>
            <Text style={s.logoText}>BuzzApp</Text>
          </View>
        </View>
        <Text style={s.greeting}>Good morning</Text>
        <Text style={s.greetingSub}>Parent Dashboard</Text>
        {children.length > 0 && (
          <View style={s.childSwitcher}>
            {children.map((child) => (
              <TouchableOpacity
                key={child.id}
                style={[s.childTab, selectedChild === child.id && s.childTabActive]}
                onPress={() => setSelectedChild(child.id)}
              >
                <Text style={selectedChild === child.id ? s.childTabActiveText : s.childTabText}>
                  {child.firstName} · {child.className}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
      <ScrollView style={s.body} showsVerticalScrollIndicator={false}>
        {latestEvent && (
          <View style={s.notifCard}>
            <View style={[s.notifIcon, { backgroundColor: colors.greenLight }]}>
              <Text style={s.notifIconText}>🚶</Text>
            </View>
            <View style={s.notifBody}>
              <Text style={s.notifTitle}>{selectedChildData?.firstName} arrived at school</Text>
              <Text style={s.notifSub}>{latestEvent.gate} · {new Date(latestEvent.scannedAt).toLocaleTimeString()}</Text>
            </View>
          </View>
        )}
        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statLabel}>CHILDREN</Text>
            <Text style={s.statVal}>{children.length}</Text>
            <Text style={s.statSub}>Linked to your account</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statLabel}>SCANS TODAY</Text>
            <Text style={s.statVal}>{childAttendance.length}</Text>
            <Text style={s.statSub}>For {selectedChildData?.firstName || '—'}</Text>
          </View>
        </View>
        <View style={s.calCard}>
          <Text style={s.calTitle}>THIS WEEK</Text>
          <View style={s.calRow}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => {
              const status = i < 5 ? weekStatuses[i] : 'empty';
              return (
                <View key={day} style={s.calDay}>
                  <Text style={s.calDayLabel}>{day}</Text>
                  <View style={[s.calDot, { backgroundColor: getDotColor(status, colors) }]}>
                    <Text style={s.calDotText}>{getDotLabel(status)}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';
interface LoggedInUser { role: UserRole; name: string; }
const Tab = createBottomTabNavigator();

function ThemedTabNavigator({ children, colors }: { children: React.ReactNode; colors: any }) {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.tabBarBg,
            borderTopWidth: 1,
            borderTopColor: colors.tabBarBorder,
            paddingBottom: Platform.OS === 'ios' ? 24 : 10,
            paddingTop: 8,
            height: Platform.OS === 'ios' ? 88 : 65,
            elevation: 8,
            shadowColor: colors.shadow,
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
          },
          tabBarActiveTintColor: colors.tabActive,
          tabBarInactiveTintColor: colors.tabInactive,
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600' as const, marginTop: 2 },
        }}
      >
        {children}
      </Tab.Navigator>
    </NavigationContainer>
  );
}

function ThemedScreen({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return <View style={{ flex: 1, backgroundColor: colors.background }}>{children}<StatusBar style={colors.statusBar} /></View>;
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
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
    await SecureStore.deleteItemAsync('jwt_token');
    await SecureStore.deleteItemAsync('user_role');
    await SecureStore.deleteItemAsync('user_id');
    await SecureStore.deleteItemAsync('user_school_id');
    await SecureStore.deleteItemAsync('user_email');
    await SecureStore.deleteItemAsync('user_username');
    await SecureStore.deleteItemAsync('parent_id');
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

  const iconColor = (focused: boolean) => focused ? colors.tabActive : colors.tabInactive;

  if (user.role === 'TEACHER') {
    return (
      <ThemedTabNavigator colors={colors}>
        <Tab.Screen name="Attendance" component={TeacherHomeScreen}
          options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="✓" color={iconColor(focused)} focused={focused} label="Attendance" /> }} />
        <Tab.Screen name="Exeats" component={TeacherExeatScreen}
          options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="📋" color={iconColor(focused)} focused={focused} label="Exeats" /> }} />
        <Tab.Screen name="Students" component={TeacherStudentProfileScreen}
          options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="👤" color={iconColor(focused)} focused={focused} label="Students" /> }} />
        <Tab.Screen name="Profile" options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="⚙" color={iconColor(focused)} focused={focused} label="Profile" /> }}>
          {() => <TeacherProfileScreen onLogout={handleLogout} />}
        </Tab.Screen>
      </ThemedTabNavigator>
    );
  }

  if (user.role === 'STUDENT') {
    return (
      <ThemedTabNavigator colors={colors}>
        <Tab.Screen name="Home" component={StudentDashboardScreen}
          options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="📊" color={iconColor(focused)} focused={focused} label="Home" /> }} />
        <Tab.Screen name="Exeat" component={StudentExeatScreen}
          options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="📋" color={iconColor(focused)} focused={focused} label="Exeat" /> }} />
        <Tab.Screen name="Profile" options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="👤" color={iconColor(focused)} focused={focused} label="Profile" /> }}>
          {() => <StudentProfileScreen onLogout={handleLogout} />}
        </Tab.Screen>
      </ThemedTabNavigator>
    );
  }

  if (user.role === 'ADMIN') {
    return (
      <ThemedTabNavigator colors={colors}>
        <Tab.Screen name="Dashboard" component={AdminDashboardScreen}
          options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="📊" color={iconColor(focused)} focused={focused} label="Dashboard" /> }} />
        <Tab.Screen name="Students" component={AdminStudentsScreen}
          options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="👥" color={iconColor(focused)} focused={focused} label="Students" /> }} />
        <Tab.Screen name="Actions" component={AdminActionsScreen}
          options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="⚡" color={iconColor(focused)} focused={focused} label="Actions" /> }} />
        <Tab.Screen name="Profile" options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="⚙" color={iconColor(focused)} focused={focused} label="Profile" /> }}>
          {() => <AdminProfileScreen onLogout={handleLogout} />}
        </Tab.Screen>
        <Tab.Screen name="RegisterStudent" component={AdminRegisterStudentScreen} options={{ tabBarButton: () => null }} />
        <Tab.Screen name="RegisterParent" component={AdminRegisterParentScreen} options={{ tabBarButton: () => null }} />
        <Tab.Screen name="RegisterTeacher" component={AdminRegisterTeacherScreen} options={{ tabBarButton: () => null }} />
        <Tab.Screen name="AssignClass" component={AdminAssignTeacherScreen} options={{ tabBarButton: () => null }} />
      </ThemedTabNavigator>
    );
  }

  // PARENT
  return (
    <ThemedTabNavigator colors={colors}>
      <Tab.Screen name="Home" component={HomeScreen}
        options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="🏠" color={iconColor(focused)} focused={focused} label="Home" /> }} />
      <Tab.Screen name="Alerts" component={NotificationsScreen}
        options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="🔔" color={iconColor(focused)} focused={focused} label="Alerts" /> }} />
      <Tab.Screen name="Results" component={ResultsScreen}
        options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="📈" color={iconColor(focused)} focused={focused} label="Results" /> }} />
      <Tab.Screen name="Messages" component={MessagesScreen}
        options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="✉" color={iconColor(focused)} focused={focused} label="Messages" /> }} />
      <Tab.Screen name="Profile" options={{ tabBarIcon: ({ color, focused }) => <TabIcon icon="👤" color={iconColor(focused)} focused={focused} label="Profile" /> }}>
        {() => <ProfileScreen onLogout={handleLogout} />}
      </Tab.Screen>
    </ThemedTabNavigator>
  );
}

function screenStyles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
    logoIcon: { fontSize: 14, color: '#fff' },
    logoText: { fontSize: 16, fontWeight: '600', color: colors.white },
    greeting: { fontSize: 18, fontWeight: '600', color: colors.white, marginBottom: 2 },
    greetingSub: { fontSize: 12, color: '#888', marginBottom: 12 },
    childSwitcher: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
    childTab: { paddingVertical: 5, paddingHorizontal: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)' },
    childTabActive: { backgroundColor: colors.green },
    childTabText: { fontSize: 12, color: '#aaa', fontWeight: '500' },
    childTabActiveText: { fontSize: 12, color: '#fff', fontWeight: '600' },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    notifCard: { backgroundColor: colors.card, borderRadius: 10, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
    notifIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    notifIconText: { fontSize: 18 },
    notifBody: { flex: 1 },
    notifTitle: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
    notifSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
    statsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
    statCard: { flex: 1, backgroundColor: colors.card, borderRadius: 10, padding: 14, borderWidth: 1, borderColor: colors.border },
    statLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
    statVal: { fontSize: 26, fontWeight: '700', color: colors.textPrimary, letterSpacing: -1 },
    statSub: { fontSize: 11, color: colors.textSecondary, marginBottom: 6 },
    calCard: { backgroundColor: colors.card, borderRadius: 10, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
    calTitle: { fontSize: 10, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.6, marginBottom: 10 },
    calRow: { flexDirection: 'row', justifyContent: 'space-between' },
    calDay: { alignItems: 'center', gap: 4 },
    calDayLabel: { fontSize: 10, color: colors.textSecondary },
    calDot: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    calDotText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  });
}
