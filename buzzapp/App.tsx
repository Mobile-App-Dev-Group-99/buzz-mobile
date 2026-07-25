import { StatusBar } from 'expo-status-bar';
import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as SecureStore from 'expo-secure-store';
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
import { COLORS } from './src/constants/tokens';

function getDotColor(status: string) {
  if (status === 'present') return COLORS.green;
  if (status === 'late') return COLORS.amber;
  if (status === 'absent') return COLORS.red;
  if (status === 'today') return COLORS.dark;
  return '#E0DDD5';
}

function getDotLabel(status: string) {
  if (status === 'present') return '✓';
  if (status === 'late') return 'L';
  if (status === 'absent') return 'A';
  if (status === 'today') return '•';
  return '–';
}

interface ChildData {
  id: number;
  firstName: string;
  lastName: string;
  className: string;
}

interface AttendanceEntry {
  scannedAt: string;
  status: string;
  gate: string;
}

function HomeScreen() {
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
        if (parentData?.parentId) {
          await SecureStore.setItemAsync('parent_id', String(parentData.parentId));
        }
        setChildren(kids);
        if (kids.length > 0) setSelectedChild(kids[0].id);
      } catch (e) {
        console.warn('Failed to load children:', e);
      }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!selectedChild) return;
    (async () => {
      try {
        const res = await attendanceApi.get(`/api/attendance/student/${selectedChild}`);
        setChildAttendance(res.data);
      } catch (e) {
        console.warn('Failed to load attendance:', e);
      }
    })();
  }, [selectedChild]);

  const latestEvent = childAttendance.length > 0 ? childAttendance[0] : null;
  const weekStatuses = (() => {
    const statuses: string[] = [];
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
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

  if (loading) {
    return (
      <View style={[styles.root, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.green} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoIcon}>B</Text>
            </View>
            <Text style={styles.logoText}>BuzzApp</Text>
          </View>
          <View style={styles.bellWrap}>
            <Text style={styles.bellIcon}>!</Text>
            <View style={styles.bellDot} />
          </View>
        </View>
        <Text style={styles.greeting}>Good morning</Text>
        <Text style={styles.greetingSub}>Parent Dashboard</Text>
        {children.length > 0 && (
          <View style={styles.childSwitcher}>
            {children.map((child) => (
              <TouchableOpacity
                key={child.id}
                style={[styles.childTab, selectedChild === child.id && styles.childTabActive]}
                onPress={() => setSelectedChild(child.id)}
              >
                <Text style={selectedChild === child.id ? styles.childTabActiveText : styles.childTabText}>
                  {child.firstName} · {child.className}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {latestEvent && (
          <View style={styles.notifCard}>
            <View style={[styles.notifIcon, { backgroundColor: COLORS.greenLight }]}>
              <Text style={styles.notifIconText}>🚶</Text>
            </View>
            <View style={styles.notifBody}>
              <Text style={styles.notifTitle}>
                {selectedChildData?.firstName} arrived at school
              </Text>
              <Text style={styles.notifSub}>
                {latestEvent.gate} · {new Date(latestEvent.scannedAt).toLocaleTimeString()}
              </Text>
            </View>
            <Text style={styles.notifTime}>
              {new Date(latestEvent.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
        )}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>CHILDREN</Text>
            <Text style={styles.statVal}>{children.length}</Text>
            <Text style={styles.statSub}>Linked to your account</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>SCANS TODAY</Text>
            <Text style={styles.statVal}>{childAttendance.length}</Text>
            <Text style={styles.statSub}>For {selectedChildData?.firstName || '—'}</Text>
          </View>
        </View>
        <View style={styles.calCard}>
          <Text style={styles.calTitle}>THIS WEEK</Text>
          <View style={styles.calRow}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => {
              const status = i < 5 ? weekStatuses[i] : 'empty';
              return (
                <View key={day} style={styles.calDay}>
                  <Text style={styles.calDayLabel}>{day}</Text>
                  <View style={[styles.calDot, { backgroundColor: getDotColor(status) }]}>
                    <Text style={styles.calDotText}>{getDotLabel(status)}</Text>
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

const tabOptions = {
  headerShown: false,
  tabBarStyle: {
    backgroundColor: COLORS.white,
    borderTopWidth: 0.5,
    borderTopColor: '#E0DDD5',
    paddingBottom: 10,
    paddingTop: 6,
    height: 65,
  },
  tabBarActiveTintColor: COLORS.green,
  tabBarInactiveTintColor: '#ccc',
  tabBarLabelStyle: { fontSize: 10, fontWeight: '600' as const },
};

export default function App() {
  const [user, setUser] = useState<LoggedInUser | null>(null);

  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync('jwt_token');
      const role = await SecureStore.getItemAsync('user_role');
      const username = await SecureStore.getItemAsync('user_username');
      if (token && role) {
        setUser({ role: role as UserRole, name: username || '' });
      }
    })();
  }, []);

  const handleLogin = useCallback((role: UserRole, name: string) => {
    setUser({ role, name });
  }, []);

  const [authScreen, setAuthScreen] = useState<'login' | 'onboard' | 'forgot'>('login');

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
    if (authScreen === 'onboard') {
      return <OnboardSchoolScreen onLogin={handleLogin} onBack={() => setAuthScreen('login')} />;
    }
    if (authScreen === 'forgot') {
      return <ForgotPasswordScreen onBack={() => setAuthScreen('login')} />;
    }
    return <LoginScreen onLogin={handleLogin} onNavigateToOnboard={() => setAuthScreen('onboard')} onNavigateToForgot={() => setAuthScreen('forgot')} />;
  }

  if (user.role === 'GATE_ATTENDANT') {
    return <GateScanScreen onLogout={handleLogout} />;
  }

  if (user.role === 'TEACHER') {
    return (
      <NavigationContainer>
        <Tab.Navigator screenOptions={tabOptions}>
          <Tab.Screen
            name="Attendance"
            component={TeacherHomeScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>✓</Text> }}
          />
          <Tab.Screen
            name="Exeats"
            component={TeacherExeatScreen}
            options={{
              tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>✎</Text>,
            }}
          />
          <Tab.Screen
            name="Student"
            component={TeacherStudentProfileScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>◎</Text> }}
          />
          <Tab.Screen
            name="Profile"
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>◉</Text> }}
          >
            {() => <TeacherProfileScreen onLogout={handleLogout} />}
          </Tab.Screen>
        </Tab.Navigator>
      </NavigationContainer>
    );
  }

  if (user.role === 'STUDENT') {
    return (
      <NavigationContainer>
        <Tab.Navigator screenOptions={tabOptions}>
          <Tab.Screen
            name="My Attendance"
            component={StudentDashboardScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>◈</Text> }}
          />
          <Tab.Screen
            name="Exeat"
            component={StudentExeatScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>✎</Text> }}
          />
          <Tab.Screen
            name="Profile"
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>◉</Text> }}
          >
            {() => <StudentProfileScreen onLogout={handleLogout} />}
          </Tab.Screen>
        </Tab.Navigator>
      </NavigationContainer>
    );
  }

  if (user.role === 'ADMIN') {
    return (
      <NavigationContainer>
        <Tab.Navigator screenOptions={tabOptions}>
          <Tab.Screen
            name="Dashboard"
            component={AdminDashboardScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>◈</Text> }}
          />
          <Tab.Screen
            name="Students"
            component={AdminStudentsScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>≡</Text> }}
          />
          <Tab.Screen
            name="Actions"
            component={AdminActionsScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>+</Text> }}
          />
          <Tab.Screen
            name="Profile"
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>◉</Text> }}
          >
            {() => <AdminProfileScreen onLogout={handleLogout} />}
          </Tab.Screen>
          <Tab.Screen
            name="RegisterStudent"
            component={AdminRegisterStudentScreen}
            options={{ tabBarButton: () => null }}
          />
          <Tab.Screen
            name="RegisterParent"
            component={AdminRegisterParentScreen}
            options={{ tabBarButton: () => null }}
          />
          <Tab.Screen
            name="RegisterTeacher"
            component={AdminRegisterTeacherScreen}
            options={{ tabBarButton: () => null }}
          />
          <Tab.Screen
            name="AssignClass"
            component={AdminAssignTeacherScreen}
            options={{ tabBarButton: () => null }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={tabOptions}>
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>◈</Text> }}
          />
          <Tab.Screen
            name="Alerts"
            component={NotificationsScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>!</Text> }}
          />
          <Tab.Screen
            name="Results"
            component={ResultsScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>#</Text> }}
          />
          <Tab.Screen
            name="Messages"
            component={MessagesScreen}
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>✉</Text> }}
          />
          <Tab.Screen
            name="Profile"
            options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 14, color }}>◉</Text> }}
          >
          {() => <ProfileScreen onLogout={handleLogout} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  logoIcon: { fontSize: 14 },
  logoText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
  bellWrap: { position: 'relative' },
  bellIcon: { fontSize: 20 },
  bellDot: { position: 'absolute', top: 0, right: 0, width: 8, height: 8, borderRadius: 4, backgroundColor: '#E24B4A', borderWidth: 1.5, borderColor: COLORS.dark },
  greeting: { fontSize: 18, fontWeight: '600', color: COLORS.white, marginBottom: 2 },
  greetingSub: { fontSize: 12, color: '#888', marginBottom: 12 },
  childSwitcher: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  childTab: { paddingVertical: 5, paddingHorizontal: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)' },
  childTabActive: { backgroundColor: COLORS.green },
  childTabText: { fontSize: 12, color: '#aaa', fontWeight: '500' },
  childTabActiveText: { fontSize: 12, color: COLORS.white, fontWeight: '600' },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  notifCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12, borderWidth: 0.5, borderColor: '#E0DDD5' },
  notifIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  notifIconText: { fontSize: 18 },
  notifBody: { flex: 1 },
  notifTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  notifSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  notifTime: { fontSize: 11, color: '#ccc' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 12, padding: 14, borderWidth: 0.5, borderColor: '#E0DDD5' },
  statLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
  statVal: { fontSize: 26, fontWeight: '700', color: COLORS.textPrimary, letterSpacing: -1 },
  statSub: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 },
  calCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 0.5, borderColor: '#E0DDD5' },
  calTitle: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.6, marginBottom: 10 },
  calRow: { flexDirection: 'row', justifyContent: 'space-between' },
  calDay: { alignItems: 'center', gap: 4 },
  calDayLabel: { fontSize: 10, color: '#bbb' },
  calDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  calDotText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
});
