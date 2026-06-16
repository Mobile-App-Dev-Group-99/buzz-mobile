import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';

const COLORS = {
  green: '#1D9E75',
  greenLight: '#E1F5EE',
  greenDark: '#0F6E56',
  dark: '#1a1a18',
  amber: '#BA7517',
  amberLight: '#FAEEDA',
  red: '#A32D2D',
  redLight: '#FCEBEB',
  blue: '#185FA5',
  blueLight: '#E6F1FB',
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#888888',
};

const NOTIFICATIONS = [
  {
    id: '1',
    group: 'Today',
    items: [
      { id: 'a', type: 'arrived', icon: '🚶', title: 'Kofi arrived at school', sub: 'Gate 1 · Prempeh Academy · 7:24 AM', time: '07:24', unread: true },
      { id: 'b', type: 'arrived', icon: '🚶', title: 'Abena arrived at school', sub: 'Gate 2 · Prempeh Academy · 7:31 AM', time: '07:31', unread: true },
    ],
  },
  {
    id: '2',
    group: 'Yesterday',
    items: [
      { id: 'c', type: 'exeat', icon: '🚪', title: 'Kofi granted exeat', sub: 'Departure: Fri 2:00 PM · Return: Sun 6:00 PM', time: '16:02', unread: false },
      { id: 'd', type: 'late', icon: '⏰', title: 'Abena arrived late', sub: 'Gate 1 · 8:52 AM — 82 minutes after bell', time: '08:52', unread: false },
      { id: 'e', type: 'results', icon: '📋', title: 'New results available', sub: 'Term 2 results for Kofi are ready to view', time: '14:00', unread: false },
    ],
  },
  {
    id: '3',
    group: 'Earlier',
    items: [
      { id: 'f', type: 'absent', icon: '❌', title: 'Abena absent — no scan by 9:00 AM', sub: 'Please contact school if unexpected', time: 'Wed', unread: false },
      { id: 'g', type: 'arrived', icon: '🚶', title: 'Kofi arrived at school', sub: 'Gate 1 · Prempeh Academy · 7:18 AM', time: 'Tue', unread: false },
    ],
  },
];

function getIconBg(type: string) {
  if (type === 'arrived') return COLORS.greenLight;
  if (type === 'late') return COLORS.amberLight;
  if (type === 'absent') return COLORS.redLight;
  if (type === 'exeat') return COLORS.blueLight;
  return COLORS.greenLight;
}

export default function NotificationsScreen() {
  return (
    <View style={styles.root}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        <Text style={styles.headerSub}>All alerts</Text>
      </View>

      {/* List */}
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {NOTIFICATIONS.map((group) => (
          <View key={group.id}>
            {/* Group label */}
            <View style={styles.groupLabel}>
              <Text style={styles.groupText}>{group.group}</Text>
            </View>

            {/* Items */}
            <View style={styles.groupCard}>
              {group.items.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.notifRow,
                    index < group.items.length - 1 && styles.notifRowBorder,
                  ]}
                >
                  {/* Unread dot */}
                  <View style={styles.unreadWrap}>
                    {item.unread && <View style={styles.unreadDot} />}
                  </View>

                  {/* Icon */}
                  <View style={[styles.iconWrap, { backgroundColor: getIconBg(item.type) }]}>
                    <Text style={styles.iconText}>{item.icon}</Text>
                  </View>

                  {/* Text */}
                  <View style={styles.notifBody}>
                    <Text style={styles.notifTitle}>{item.title}</Text>
                    <Text style={styles.notifSub}>{item.sub}</Text>
                  </View>

                  {/* Time */}
                  <Text style={styles.notifTime}>{item.time}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },

  // Header
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  headerSub: { fontSize: 12, color: '#666' },

  // Body
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },

  // Group
  groupLabel: { paddingVertical: 6, paddingHorizontal: 4, marginBottom: 4 },
  groupText: { fontSize: 10, fontWeight: '700', color: '#bbb', textTransform: 'uppercase', letterSpacing: 0.6 },
  groupCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', marginBottom: 14, overflow: 'hidden' },

  // Notif row
  notifRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  notifRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#F7F6F2' },
  unreadWrap: { width: 10, alignItems: 'center' },
  unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.green },
  iconWrap: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  iconText: { fontSize: 16 },
  notifBody: { flex: 1 },
  notifTitle: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, lineHeight: 18 },
  notifSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1, lineHeight: 16 },
  notifTime: { fontSize: 10, color: '#ccc', flexShrink: 0 },
});