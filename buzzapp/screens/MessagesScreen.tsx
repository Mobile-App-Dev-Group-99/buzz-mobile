import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';

const COLORS = {
  green: '#1D9E75',
  greenLight: '#E1F5EE',
  greenDark: '#0F6E56',
  dark: '#1a1a18',
  amber: '#BA7517',
  amberLight: '#FAEEDA',
  red: '#A32D2D',
  gray: '#F7F6F2',
  white: '#ffffff',
  textPrimary: '#1a1a18',
  textSecondary: '#888888',
};

const MESSAGES = [
  {
    id: '1',
    sender: 'School Announcement',
    avatar: 'PA',
    avatarBg: COLORS.greenLight,
    avatarColor: COLORS.greenDark,
    preview: 'End of Term Exam Schedule — Please note that end-of-term exams begin on...',
    time: '2 Jun',
    unread: true,
  },
  {
    id: '2',
    sender: 'Mr. Kweku (Form Master)',
    avatar: 'MK',
    avatarBg: '#E6F1FB',
    avatarColor: '#0C447C',
    preview: 'Kofi missed the Math assignment on Wednesday. Please remind him to submit...',
    time: '28 May',
    unread: false,
  },
  {
    id: '3',
    sender: 'Prize Giving Day — 20 Jun',
    avatar: 'PA',
    avatarBg: COLORS.greenLight,
    avatarColor: COLORS.greenDark,
    preview: 'We are pleased to invite all parents to our annual Prize Giving Day...',
    time: '25 May',
    unread: false,
  },
  {
    id: '4',
    sender: 'You — Excuse Note',
    avatar: 'ME',
    avatarBg: COLORS.amberLight,
    avatarColor: '#633806',
    preview: 'Abena was sick on Wednesday, she had a fever and could not attend school...',
    time: '20 May',
    unread: false,
    sent: true,
    sentStatus: 'Received',
  },
];

const COMPOSE_OPTIONS = [
  { id: '1', icon: '📝', title: 'Send Excuse Note', sub: 'Explain an absence or late arrival' },
  { id: '2', icon: '🚪', title: 'Early Departure Request', sub: 'Request early pickup for your child' },
  { id: '3', icon: '❓', title: 'General Enquiry', sub: 'Send a message to the school' },
];

export default function MessagesScreen() {
  return (
    <View style={styles.root}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Messages</Text>
          <Text style={styles.headerSub}>Prempeh Academy</Text>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {/* Compose section */}
        <Text style={styles.sectionLabel}>SEND A MESSAGE</Text>
        <View style={styles.composeCard}>
          {COMPOSE_OPTIONS.map((option, index) => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.composeRow,
                index < COMPOSE_OPTIONS.length - 1 && styles.composeRowBorder,
              ]}
            >
              <Text style={styles.composeIcon}>{option.icon}</Text>
              <View style={styles.composeBody}>
                <Text style={styles.composeTitle}>{option.title}</Text>
                <Text style={styles.composeSub}>{option.sub}</Text>
              </View>
              <Text style={styles.composeArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Inbox */}
        <Text style={styles.sectionLabel}>INBOX</Text>
        <View style={styles.inboxCard}>
          {MESSAGES.map((msg, index) => (
            <TouchableOpacity
              key={msg.id}
              style={[
                styles.msgRow,
                index < MESSAGES.length - 1 && styles.msgRowBorder,
                msg.sent && styles.msgRowSent,
              ]}
            >
              {/* Avatar */}
              <View style={[styles.avatar, { backgroundColor: msg.avatarBg }]}>
                <Text style={[styles.avatarText, { color: msg.avatarColor }]}>{msg.avatar}</Text>
              </View>

              {/* Body */}
              <View style={styles.msgBody}>
                <View style={styles.msgTopRow}>
                  <Text style={[styles.msgSender, msg.unread && styles.msgSenderUnread]}>
                    {msg.sender}
                  </Text>
                  <Text style={styles.msgTime}>{msg.time}</Text>
                </View>
                <Text style={styles.msgPreview} numberOfLines={2}>{msg.preview}</Text>
                {msg.sent && (
                  <View style={styles.sentBadge}>
                    <Text style={styles.sentBadgeText}>✓ {msg.sentStatus}</Text>
                  </View>
                )}
              </View>

              {/* Unread dot */}
              {msg.unread && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },

  // Header
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  headerSub: { fontSize: 12, color: '#666' },

  // Body
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },

  // Compose
  composeCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', marginBottom: 20, overflow: 'hidden' },
  composeRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  composeRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#F7F6F2' },
  composeIcon: { fontSize: 22 },
  composeBody: { flex: 1 },
  composeTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  composeSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  composeArrow: { fontSize: 20, color: '#ccc', fontWeight: '300' },

  // Inbox
  inboxCard: { backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 0.5, borderColor: '#E0DDD5', marginBottom: 14, overflow: 'hidden' },
  msgRow: { flexDirection: 'row', alignItems: 'flex-start', padding: 14, gap: 10 },
  msgRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#F7F6F2' },
  msgRowSent: { backgroundColor: '#FAFAF8' },
  avatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { fontSize: 12, fontWeight: '700' },
  msgBody: { flex: 1 },
  msgTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  msgSender: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary, flex: 1 },
  msgSenderUnread: { fontWeight: '700' },
  msgTime: { fontSize: 11, color: '#bbb', marginLeft: 8 },
  msgPreview: { fontSize: 11, color: COLORS.textSecondary, lineHeight: 16 },
  sentBadge: { marginTop: 4 },
  sentBadgeText: { fontSize: 10, fontWeight: '600', color: COLORS.green },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.green, marginTop: 4, flexShrink: 0 },
});