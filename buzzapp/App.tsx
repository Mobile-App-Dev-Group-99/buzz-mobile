import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import NotificationsScreen from './screens/NotificationsScreen';
import ResultsScreen from './screens/ResultsScreen';
import MessagesScreen from './screens/MessagesScreen';
import ProfileScreen from './screens/ProfileScreen';
import LoginScreen from './screens/LoginScreen';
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
import AdminRegisterStudentScreen from './screens/admin/AdminRegisterStudentScreen';
import AdminRegisterParentScreen from './screens/admin/AdminRegisterParentScreen';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#BA7517', amberLight: '#FAEEDA',
  red: '#A32D2D', redLight: '#FCEBEB', gray: '#F7F6F2',
  white: '#ffffff', textPrimary: '#1a1a18', textSecondary: '#888888',
};

const MOCK_WEEK = [
  { day: 'Mon', status: 'present' },
  { day: 'Tue', status: 'present' },
  { day: 'Wed', status: 'late' },
  { day: 'Thu', status: 'present' },
  { day: 'Fri', status: 'today' },
  { day: 'Sat', status: 'empty' },
];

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

function HomeScreen() {
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoIcon}>👆</Text>
            </View>
            <Text style={styles.logoText}>BuzzApp</Text>
          </View>
          <View style={styles.bellWrap}>
            <Text style={styles.bellIcon}>🔔</Text>
            <View style={styles.bellDot} />
          </View>
        </View>
        <Text style={styles.greeting}>Good morning, Mrs. Mensah 👋</Text>
        <Text style={styles.greetingSub}>Sunday, 15 June 2026</Text>
        <View style={styles.childSwitcher}>
          <TouchableOpacity style={[styles.childTab, styles.childTabActive]}>
            <Text style={styles.childTabActiveText}>Kofi · SHS 2B</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.childTab}>
            <Text style={styles.childTabText}>Abena · JHS 3A</Text>
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.notifCard}>
          <View style={[styles.notifIcon, { backgroundColor: COLORS.greenLight }]}>
            <Text style={styles.notifIconText}>🚶</Text>
          </View>
          <View style={styles.notifBody}>
            <Text style={styles.notifTitle}>Kofi arrived at school</Text>
            <Text style={styles.notifSub}>Gate 1 · 7:24 AM — On time</Text>
          </View>
          <Text style={styles.notifTime}>07:24</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>ATTENDANCE</Text>
            <Text style={styles.statVal}>94%</Text>
            <Text style={styles.statSub}>This term</Text>
            <View style={[styles.badge, { backgroundColor: COLORS.greenLight }]}>
              <Text style={[styles.badgeText, { color: COLORS.greenDark }]}>Excellent</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>STREAK</Text>
            <Text style={styles.statVal}>12</Text>
            <Text style={styles.statSub}>Days on time</Text>
            <View style={[styles.badge, { backgroundColor: COLORS.greenLight }]}>
              <Text style={[styles.badgeText, { color: COLORS.greenDark }]}>Personal best</Text>
            </View>
          </View>
        </View>
        <View style={styles.calCard}>
          <Text style={styles.calTitle}>THIS WEEK</Text>
          <View style={styles.calRow}>
            {MOCK_WEEK.map((item) => (
              <View key={item.day} style={styles.calDay}>
                <Text style={styles.calDayLabel}>{item.day}</Text>
                <View style={[styles.calDot, { backgroundColor: getDotColor(item.status) }]}>
                  <Text style={styles.calDotText}>{getDotLabel(item.status)}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
        <View style={styles.streakCard}>
          <View style={styles.streakIcon}>
            <Text style={{ fontSize: 22 }}>🔥</Text>
          </View>
          <View style={styles.streakBody}>
            <Text style={styles.streakVal}>12-day streak!</Text>
            <Text style={styles.streakSub}>Kofi has been on time 12 days in a row</Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakBadgeText}>🏅 Badge</Text>
          </View>
        </View>
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

// ── Role types ───────────────────────────────────────
type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';
interface LoggedInUser { role: UserRole; name: string; }

const Tab = createBottomTabNavigator();

// ── Shared tab options ───────────────────────────────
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

  // ── Not logged in ────────────────────────────────
  if (!user) {
    return (
      <LoginScreen
        onLogin={(role: UserRole, name: string) => setUser({ role, name })}
      />
    );
  }

  // ── GATE ATTENDANT — fullscreen, no tabs ─────────
  if (user.role === 'GATE_ATTENDANT') {
    return <GateScanScreen />;
  }

  // ── TEACHER ──────────────────────────────────────
  if (user.role === 'TEACHER') {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={tabOptions}>
        <Tab.Screen
          name="Attendance"
          component={TeacherHomeScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📋</Text> }}
        />
        <Tab.Screen
          name="Exeats"
          component={TeacherExeatScreen}
          options={{
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🚪</Text>,
            tabBarBadge: 2,
          }}
        />
        <Tab.Screen
          name="Student"
         component={TeacherStudentProfileScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👤</Text> }}
        />
        <Tab.Screen
          name="Profile"
          component={TeacherProfileScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🎓</Text> }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

  // ── STUDENT ───────────────────────────────────────
  if (user.role === 'STUDENT') {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={tabOptions}>
        <Tab.Screen
          name="My Attendance"
          component={StudentDashboardScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📊</Text> }}
        />
        <Tab.Screen
          name="Exeat"
          component={StudentExeatScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🚪</Text> }}
        />
        <Tab.Screen
  name="Profile"
  component={StudentProfileScreen}
  options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👤</Text> }}
/>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

// ── ADMIN ─────────────────────────────────────────
if (user.role === 'ADMIN') {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={tabOptions}>
        <Tab.Screen
          name="Dashboard"
          component={AdminDashboardScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📊</Text> }}
        />
        <Tab.Screen
          name="Students"
          component={AdminStudentsScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👥</Text> }}
        />
        <Tab.Screen
          name="Add Student"
          component={AdminRegisterStudentScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👤➕</Text> }}
        />
        <Tab.Screen
          name="Add Parent"
          component={AdminRegisterParentScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👨‍👩‍👧</Text> }}
        />
        <Tab.Screen
          name="Profile"
          component={AdminProfileScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>⚙️</Text> }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
  // ── PARENT (default) ─────────────────────────────
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={tabOptions}>
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🏠</Text> }}
        />
        <Tab.Screen
          name="Alerts"
          component={NotificationsScreen}
          options={{
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🔔</Text>,
            tabBarBadge: 2,
          }}
        />
        <Tab.Screen
          name="Results"
          component={ResultsScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📋</Text> }}
        />
        <Tab.Screen
          name="Messages"
          component={MessagesScreen}
          options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>💬</Text> }}
        />
         <Tab.Screen
  name="Profile"
  component={TeacherProfileScreen}
  options={{ tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👤</Text> }}
/>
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
  childSwitcher: { flexDirection: 'row', gap: 8 },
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
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  badgeText: { fontSize: 10, fontWeight: '600' },
  calCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 0.5, borderColor: '#E0DDD5' },
  calTitle: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.6, marginBottom: 10 },
  calRow: { flexDirection: 'row', justifyContent: 'space-between' },
  calDay: { alignItems: 'center', gap: 4 },
  calDayLabel: { fontSize: 10, color: '#bbb' },
  calDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  calDotText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
  streakCard: { backgroundColor: COLORS.dark, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  streakIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(29,158,117,0.2)', alignItems: 'center', justifyContent: 'center' },
  streakBody: { flex: 1 },
  streakVal: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  streakSub: { fontSize: 11, color: '#777', marginTop: 2 },
  streakBadge: { backgroundColor: COLORS.green, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  streakBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
});