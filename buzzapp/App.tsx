import { StatusBar } from 'expo-status-bar';
import { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { ThemeProvider, useTheme, ThemeColors, CATEGORY, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE, ACCENT } from './src/context/ThemeContext';
import { GlassCard, AnimatedIcon, AuroraBackground, CategoryBadge, resolveIcon } from './src/components/UIComponents';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withRepeat, withTiming, Easing, cancelAnimation } from 'react-native-reanimated';
import { TabBarVisibilityProvider, useTabBarVisibility } from './src/context/TabBarVisibilityContext';
import { NotificationsProvider, useNotifications } from './src/context/NotificationsContext';
import { registerForPushNotificationsAsync } from './src/services/notifications';
import { TabBarAwareScrollView } from './src/components/TabBarAwareScrollView';
import { useImmersiveMode } from './src/hooks/useImmersiveMode';
import { NetworkProvider } from './src/context/NetworkContext';
import { OfflineBanner } from './src/components/OfflineBanner';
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
import AdminTeachersScreen from './screens/admin/AdminTeachersScreen';
import AdminParentsScreen from './screens/admin/AdminParentsScreen';
import AdminActionsScreen from './screens/admin/AdminActionsScreen';
import AdminRegisterStudentScreen from './screens/admin/AdminRegisterStudentScreen';
import AdminRegisterParentScreen from './screens/admin/AdminRegisterParentScreen';
import AdminRegisterTeacherScreen from './screens/admin/AdminRegisterTeacherScreen';
import AdminAssignTeacherScreen from './screens/admin/AdminAssignTeacherScreen';
import AdminEnrollScreen from './screens/admin/AdminEnrollScreen';
import AdminReportsScreen from './screens/admin/AdminReportsScreen';
import ParentExeatScreen from './screens/parent/ParentExeatScreen';
import { attendanceApi, registerLogoutHandler, unregisterLogoutHandler, warmUpBackends } from './src/services/api';

type UserRole = 'PARENT' | 'TEACHER' | 'GATE_ATTENDANT' | 'STUDENT' | 'ADMIN';
interface LoggedInUser { role: UserRole; name: string; }
const Tab = createBottomTabNavigator();
const AdminStack = createNativeStackNavigator();

// ─── Tab Icon Configuration ───
function getTabConfig(name: string): { icon: string; label: string } {
  const map: Record<string, { icon: string; label: string }> = {
    'Attendance': { icon: 'checkmark-circle-outline', label: 'Attendance' },
    'Exeats': { icon: 'document-text-outline', label: 'Exeats' },
    'Students': { icon: 'people-outline', label: 'Students' },
    'Student': { icon: 'person-outline', label: 'Student' },
    'Profile': { icon: 'settings-outline', label: 'Profile' },
    'Dashboard': { icon: 'grid-outline', label: 'Dashboard' },
    'Home': { icon: 'home-outline', label: 'Home' },
    'Alerts': { icon: 'notifications-outline', label: 'Alerts' },
    'Results': { icon: 'bar-chart-outline', label: 'Results' },
    'Messages': { icon: 'mail-outline', label: 'Messages' },
    'Actions': { icon: 'apps-outline', label: 'Actions' },
    'Reports': { icon: 'stats-chart-outline', label: 'Reports' },
    'Teachers': { icon: 'person-done-outline', label: 'Teachers' },
    'Parents': { icon: 'people', label: 'Parents' },
  };
  return map[name] || { icon: 'ellipse-outline', label: name };
}

// ─── Animated Tab Icon ───
function TabIcon({ iconName, focused, colors, badge }: { iconName: string; focused: boolean; colors: ThemeColors; badge?: number }) {
  const scale = useSharedValue(focused ? 1 : 0);
  const pillOpacity = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    scale.value = withSpring(focused ? 1 : 0, { damping: 12, stiffness: 180 });
    pillOpacity.value = withSpring(focused ? 1 : 0, { damping: 12, stiffness: 180 });
  }, [focused]);

  const pillStyle = useAnimatedStyle(() => ({
    opacity: pillOpacity.value,
    transform: [{ scale: 0.8 + scale.value * 0.2 }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.85 + scale.value * 0.15 }],
  }));

  const Ic = resolveIcon(iconName);

  return (
    <View style={navStyles.iconWrap}>
      <Animated.View style={[navStyles.activePill, pillStyle]} />
      <Animated.View style={iconStyle}>
        <Ic size={20} color={focused ? '#FFFFFF' : colors.navInactive} strokeWidth={focused ? 2.4 : 1.8} />
      </Animated.View>
      {badge && badge > 0 ? (
        <View style={[navStyles.badge, { backgroundColor: CATEGORY.negative.icon }]}>
          <Text style={navStyles.badgeText}>{badge > 99 ? '99+' : badge}</Text>
        </View>
      ) : null}
    </View>
  );
}

// ─── Floating Glass Pill Tab Bar ───
function FloatingTabBar({ state, navigation, colors }: any) {
  const { routes, index } = state;
  const { tabBarTranslateY } = useTabBarVisibility();
  const { unreadCount } = useNotifications();
  const scrollRef = useRef<ScrollView>(null);

  const animatedWrapStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: tabBarTranslateY.value }],
  }));

  // Scroll the focused tab into view so it's never hidden off-screen
  useEffect(() => {
    if (routes.length <= 5) return;
    const itemWidth = navStyles.item.width + navStyles.item.marginHorizontal * 2;
    const targetX = Math.max(0, index * itemWidth - (itemWidth * 2));
    scrollRef.current?.scrollTo({ x: targetX, animated: true });
  }, [index, routes.length]);

  const scrollable = routes.length > 5;

  return (
    <Animated.View style={[navStyles.outerWrap, animatedWrapStyle, { paddingBottom: Platform.OS === 'ios' ? 28 : 12 }]}>
      <View style={[navStyles.pill, { backgroundColor: colors.glassBg }, shadowStyle(colors, 'lg')]}>
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          bounces={false}
          contentContainerStyle={navStyles.scrollContent}
        >
          {routes.map((route: any, i: number) => {
            const focused = i === index;
            const config = getTabConfig(route.name);
            const badge = route.name === 'Alerts' ? unreadCount : 0;
            return (
              <TouchableOpacity
                key={route.name}
                style={[navStyles.item, !scrollable && { flex: 1 }]}
                onPress={() => navigation.navigate(route.name)}
                activeOpacity={0.7}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
              >
                <TabIcon iconName={config.icon} focused={focused} colors={colors} badge={badge} />
                <Text style={[navStyles.label, { color: focused ? colors.textPrimary : colors.navInactive, fontWeight: focused ? '800' : '500' }]} numberOfLines={1}>
                  {config.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </Animated.View>
  );
}

const navStyles = StyleSheet.create({
  outerWrap: { position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center' },
  pill: {
    flexDirection: 'row',
    borderRadius: 26,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    marginHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    maxWidth: 560,
    overflow: 'hidden',
  },
  scrollContent: { alignItems: 'center' },
  item: {
    alignItems: 'center',
    width: 72,
    marginHorizontal: 2,
  },
  iconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 2, overflow: 'hidden' },
  activePill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    backgroundColor: CATEGORY.positive.icon,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  label: { fontSize: FONT.navLabel, letterSpacing: 0.2 },
});

// ─── Themed Tab Navigator ───
function ThemedTabNavigator({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <TabBarVisibilityProvider>
      <TabNavInner colors={colors}>{children}</TabNavInner>
    </TabBarVisibilityProvider>
  );
}

function TabNavInner({ children, colors }: { children: React.ReactNode; colors: ThemeColors }) {
  const { showTabBar } = useTabBarVisibility();
  const [currentTab, setCurrentTab] = useState<string | undefined>();

  const handleStateChange = (state: any) => {
    const route = state?.routes[state.index]?.name;
    if (route && route !== currentTab) {
      setCurrentTab(route);
      showTabBar();
    }
  };

  return (
    <NavigationContainer onStateChange={handleStateChange}>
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

// ─── Admin Actions Stack ───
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
      <AdminStack.Screen name="EnrollFingerprint" component={AdminEnrollScreen} />
    </AdminStack.Navigator>
  );
}

// ─── Parent HomeScreen (inline) ───
function HomeScreen() {
  const { colors } = useTheme();
  const { refreshRecipient } = useNotifications();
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
        if (parentData?.parentId) {
          await SecureStore.setItemAsync('parent_id', String(parentData.parentId));
          registerForPushNotificationsAsync();
          refreshRecipient();
        }
        setChildren(kids);
        if (kids.length > 0) setSelectedChild(kids[0].id);
      } catch (e) { console.warn('Failed:', e); }
      setLoading(false);
    })();
  }, [refreshRecipient]);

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

  const getDayCategory = (status: string) => {
    if (status === 'present') return 'positive' as const;
    if (status === 'late') return 'warning' as const;
    if (status === 'absent') return 'negative' as const;
    if (status === 'today') return 'info' as const;
    return 'info' as const;
  };

  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bgApp, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator size="large" color={colors.green} /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <StatusBar style={colors.statusBar} />
      <AuroraBackground />
      <View style={[hs.header, { backgroundColor: colors.bgScreenSurface }]}>
        <View style={hs.headerRow}>
          <View>
            <Text style={[hs.greeting, { color: colors.textSecondary }]}>{getGreeting()}</Text>
            <Text style={[hs.title, { color: colors.textPrimary }]}>Parent Dashboard</Text>
          </View>
          <CategoryBadge category="positive" label="LIVE" />
        </View>
        {children.length > 0 && (
          <View style={hs.childRow}>
            {children.map((child) => (
              <TouchableOpacity
                key={child.id}
                style={[hs.childPill, selectedChild === child.id && { backgroundColor: CATEGORY.positive.icon }]}
                onPress={() => setSelectedChild(child.id)}
              >
                <Text style={{ fontSize: 12, color: selectedChild === child.id ? '#FFFFFF' : colors.navInactive, fontWeight: '600' }}>
                  {child.firstName} · {child.className}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <TabBarAwareScrollView style={{ flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg }}>
        {latestEvent && (
          <GlassCard style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
            <AnimatedIcon iconName="walk-outline" category="positive" containerSize={40} containerRadius={12} size={20} showGlow={false} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: FONT.sm, fontWeight: '600', color: colors.textPrimary }}>{selectedChildData?.firstName} arrived</Text>
              <Text style={{ fontSize: FONT.xs, color: colors.textSecondary, marginTop: 2 }}>{latestEvent.gate} · {new Date(latestEvent.scannedAt).toLocaleTimeString()}</Text>
            </View>
          </GlassCard>
        )}

        <View style={{ flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg }}>
          <GlassCard style={{ flex: 1 }}>
            <View style={hs.statHeader}>
              <AnimatedIcon iconName="people-outline" category="info" containerSize={28} containerRadius={8} size={14} showGlow={false} showFloat={false} />
              <Text style={[hs.statLabel, { color: colors.labelMuted }]}>CHILDREN</Text>
            </View>
            <Text style={[hs.statVal, { color: colors.textPrimary }]}>{children.length}</Text>
          </GlassCard>
          <GlassCard style={{ flex: 1 }}>
            <View style={hs.statHeader}>
              <AnimatedIcon iconName="scan-outline" category="positive" containerSize={28} containerRadius={8} size={14} showGlow={false} showFloat={false} />
              <Text style={[hs.statLabel, { color: colors.labelMuted }]}>SCANS TODAY</Text>
            </View>
            <Text style={[hs.statVal, { color: colors.textPrimary }]}>{childAttendance.length}</Text>
          </GlassCard>
        </View>

        <Text style={[hs.calTitle, { color: colors.labelMuted }]}>THIS WEEK</Text>
        <GlassCard>
          <View style={hs.calRow}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => {
              const status = i < 5 ? weekStatuses[i] : 'empty';
              const cat = getDayCategory(status);
              const catColors = CATEGORY[cat];
              return (
                <View key={day} style={hs.calDay}>
                  <Text style={[hs.calDayLabel, { color: colors.textMuted }]}>{day}</Text>
                  <View style={[hs.calDot, { backgroundColor: catColors.tintBg }]}>
                    <Text style={[hs.calDotText, { color: catColors.icon }]}>
                      {status === 'present' ? '✓' : status === 'late' ? 'L' : status === 'absent' ? 'A' : status === 'today' ? '•' : '–'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </GlassCard>
        <View style={{ height: BOTTOM_NAV_CLEARANCE }} />
      </TabBarAwareScrollView>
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
  greeting: { fontSize: FONT.greeting, fontWeight: '500', marginBottom: 2 },
  title: { fontSize: FONT.xxl, fontWeight: '800', letterSpacing: -0.5 },
  childRow: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  childPill: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: RADIUS.pill, backgroundColor: 'rgba(255,255,255,0.08)' },
  statHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.sm },
  statLabel: { fontSize: FONT.cardLabel, fontWeight: '800', letterSpacing: 1 },
  statVal: { fontSize: FONT.hero, fontWeight: '800', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  calTitle: { fontSize: FONT.cardLabel, fontWeight: '800', letterSpacing: 1, marginBottom: SPACING.md, marginLeft: SPACING.xs },
  calRow: { flexDirection: 'row', justifyContent: 'space-between' },
  calDay: { alignItems: 'center', gap: 6 },
  calDayLabel: { fontSize: FONT.xs },
  calDot: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  calDotText: { fontSize: 13, fontWeight: '700' },
});

// ─── Main App ───
export default function App() {
  useImmersiveMode();

  useEffect(() => {
    warmUpBackends();
  }, []);

  return (
    <SafeAreaProvider>
      <NetworkProvider>
        <ThemeProvider>
          <NotificationsProvider>
            <View style={{ flex: 1 }}>
              <StatusBar hidden={Platform.OS === 'android'} />
              <OfflineBanner />
              <AppInner />
            </View>
          </NotificationsProvider>
        </ThemeProvider>
      </NetworkProvider>
    </SafeAreaProvider>
  );
}

function AppInner() {
  const { colors } = useTheme();
  const { refreshRecipient } = useNotifications();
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
    const keys = ['jwt_token', 'user_role', 'user_id', 'user_school_id', 'user_email', 'user_username', 'parent_id', 'student_id'];
    for (const key of keys) await SecureStore.deleteItemAsync(key);
    setUser(null);
    setAuthScreen('login');
  }, []);

  useEffect(() => {
    if (!user) return;
    registerForPushNotificationsAsync();
    refreshRecipient();
  }, [user, refreshRecipient]);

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
      <Tab.Screen name="Alerts" component={NotificationsScreen} />
      <Tab.Screen name="Profile">{() => <TeacherProfileScreen onLogout={handleLogout} />}</Tab.Screen>
    </ThemedTabNavigator>
  );

  if (user.role === 'STUDENT') return (
    <ThemedTabNavigator>
      <Tab.Screen name="Home" component={StudentDashboardScreen} />
      <Tab.Screen name="Exeat" component={StudentExeatScreen} />
      <Tab.Screen name="Alerts" component={NotificationsScreen} />
      <Tab.Screen name="Profile">{() => <StudentProfileScreen onLogout={handleLogout} />}</Tab.Screen>
    </ThemedTabNavigator>
  );

  if (user.role === 'ADMIN') return (
    <ThemedTabNavigator>
      <Tab.Screen name="Dashboard" component={AdminDashboardScreen} />
      <Tab.Screen name="Students" component={AdminStudentsScreen} />
      <Tab.Screen name="Teachers" component={AdminTeachersScreen} />
      <Tab.Screen name="Parents" component={AdminParentsScreen} />
      <Tab.Screen name="Actions" component={AdminActionsStack} />
      <Tab.Screen name="Reports" component={AdminReportsScreen} />
      <Tab.Screen name="Alerts" component={NotificationsScreen} />
      <Tab.Screen name="Profile">{() => <AdminProfileScreen onLogout={handleLogout} />}</Tab.Screen>
    </ThemedTabNavigator>
  );

  // PARENT
  return (
    <ThemedTabNavigator>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="Exeats" component={ParentExeatScreen} />
      <Tab.Screen name="Alerts" component={NotificationsScreen} />
      <Tab.Screen name="Results" component={ResultsScreen} />
      <Tab.Screen name="Profile">{() => <ProfileScreen onLogout={handleLogout} />}</Tab.Screen>
    </ThemedTabNavigator>
  );
}
