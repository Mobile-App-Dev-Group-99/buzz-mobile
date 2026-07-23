import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../src/services/api';

const COLORS = {
  green: '#1D9E75', greenLight: '#E1F5EE', greenDark: '#0F6E56',
  dark: '#1a1a18', amber: '#854F0B', amberLight: '#FAEEDA',
  red: '#791F1F', redLight: '#FCEBEB', gray: '#F7F6F2',
  white: '#ffffff', textPrimary: '#1a1a18', textSecondary: '#5F5E5A',
  border: '#D8D5CC',
};

export default function ProfileScreen({ onLogout }: { onLogout?: () => void }) {
  const [parent, setParent] = useState<any>(null);
  const [children, setChildren] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const storedEmail = await SecureStore.getItemAsync('user_email');
        setEmail(storedEmail || '');
        const res = await attendanceApi.get('/api/parent/me/children');
        const data = res.data;
        setParent(data.parent || null);
        setChildren(data.children || []);
      } catch (e) { }
      setLoading(false);
    })();
  }, []);

  const parentName = parent ? `${parent.firstName || ''} ${parent.lastName || ''}`.trim() : 'Parent';
  const initials = parentName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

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
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || '?'}</Text>
          </View>
          <View style={styles.avatarBadge}>
            <Text style={styles.avatarBadgeText}>✓</Text>
          </View>
        </View>
        <Text style={styles.parentName}>{parentName}</Text>
        <Text style={styles.parentSchool}>{email}</Text>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoVal}>{children.length}</Text>
            <Text style={styles.infoLabel}>Children</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoVal}>{children.length > 0 ? '—' : '—'}</Text>
            <Text style={styles.infoLabel}>Avg Attendance</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoVal}>—</Text>
            <Text style={styles.infoLabel}>Day Streak</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>✉</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Email</Text>
              <Text style={styles.cardVal}>{email || '—'}</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.cardRow}>
            <Text style={styles.cardIcon}>◎</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardLabel}>Name</Text>
              <Text style={styles.cardVal}>{parentName}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>MY CHILDREN</Text>
        <View style={styles.card}>
          {children.length === 0 ? (
            <View style={styles.cardRow}>
              <Text style={styles.cardVal}>No children linked</Text>
            </View>
          ) : children.map((child: any, index: number) => (
            <View key={child.id || index}>
              <View style={styles.childRow}>
                <View style={styles.childAvatar}>
                  <Text style={styles.childAvatarText}>
                    {((child.firstName || 'S')[0] + (child.lastName || '')[0]).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.childBody}>
                  <Text style={styles.childName}>{child.firstName} {child.lastName}</Text>
                  <Text style={styles.childClass}>{child.className || '—'}</Text>
                </View>
              </View>
              {index < children.length - 1 && <View style={styles.cardDivider} />}
            </View>
          ))}
        </View>

        <Text style={styles.sectionLabel}>SETTINGS</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('Notification Settings', 'Manage which alerts you receive for your children\u2019s attendance, exeats, and absences.')}>
            <Text style={styles.menuIcon}>!</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>Notification Settings</Text>
              <Text style={styles.menuSub}>Manage your alert preferences</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('Change Password', 'Please contact your school administrator to change your password.')}>
            <Text style={styles.menuIcon}>#</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>Change Password</Text>
              <Text style={styles.menuSub}>Update your account password</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('SMS Fallback', 'SMS alerts for parents without internet will be available in a future update.')}>
            <Text style={styles.menuIcon}>→</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>SMS Fallback</Text>
              <Text style={styles.menuSub}>Enable SMS alerts for no internet</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('Language', 'English\n\nAdditional languages will be supported in a future update.')}>
            <Text style={styles.menuIcon}>≡</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>Language</Text>
              <Text style={styles.menuSub}>English</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('Help & Support', 'BuzzApp v1.5\nGroup 99 · CodeQuest 2026\n\nFor support, contact your school administrator.')}>
            <Text style={styles.menuIcon}>?</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>Help & Support</Text>
              <Text style={styles.menuSub}>Contact your school admin</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert('Terms & Privacy Policy', 'By using BuzzApp, your data is handled in accordance with FERPA and local data protection regulations.\n\nFull policy coming soon.')}>
            <Text style={styles.menuIcon}>≡</Text>
            <View style={styles.menuBody}>
              <Text style={styles.menuTitle}>Terms & Privacy Policy</Text>
              <Text style={styles.menuSub}>Read our policies</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutIcon}>✕</Text>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>BuzzApp v1.5 · Group 99 · CodeQuest 2026</Text>
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray },
  header: { backgroundColor: COLORS.dark, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 18, alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '600', color: '#666', alignSelf: 'flex-start', marginBottom: 16 },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatar: { width: 72, height: 72, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, fontWeight: '700', color: COLORS.white },
  avatarBadge: { position: 'absolute', bottom: 0, right: 0, width: 22, height: 22, borderRadius: 8, backgroundColor: COLORS.green, borderWidth: 2, borderColor: COLORS.dark, alignItems: 'center', justifyContent: 'center' },
  avatarBadgeText: { fontSize: 10, color: COLORS.white, fontWeight: '700' },
  parentName: { fontSize: 18, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  parentSchool: { fontSize: 12, color: '#888', marginBottom: 16 },
  infoRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 14, width: '100%' },
  infoItem: { flex: 1, alignItems: 'center' },
  infoVal: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  infoLabel: { fontSize: 10, color: '#666', marginTop: 2 },
  infoDivider: { width: 0.5, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 8 },
  body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#bbb', letterSpacing: 0.6, marginBottom: 8, marginLeft: 4 },
  card: { backgroundColor: COLORS.white, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, marginBottom: 20, overflow: 'hidden' },
  cardRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  cardIcon: { fontSize: 20 },
  cardBody: { flex: 1 },
  cardLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  cardVal: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary, marginTop: 2 },
  cardDivider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 14 },
  childRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  childAvatar: { width: 40, height: 40, borderRadius: 8, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  childAvatarText: { fontSize: 14, fontWeight: '700', color: COLORS.greenDark },
  childBody: { flex: 1 },
  childName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  childClass: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  menuRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  menuIcon: { fontSize: 20 },
  menuBody: { flex: 1 },
  menuTitle: { fontSize: 13, fontWeight: '500', color: COLORS.textPrimary },
  menuSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  menuArrow: { fontSize: 20, color: '#ccc' },
  logoutBtn: { backgroundColor: COLORS.redLight, borderRadius: 6, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 },
  logoutIcon: { fontSize: 18 },
  logoutText: { fontSize: 14, fontWeight: '600', color: COLORS.red },
  version: { fontSize: 11, color: '#ccc', textAlign: 'center', marginBottom: 8 },
});
