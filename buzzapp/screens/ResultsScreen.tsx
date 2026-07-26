import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../src/services/api';
import { useTheme } from '../src/context/ThemeContext';

const TERMS = ['Term 1', 'Term 2', 'Term 3'];

export default function ResultsScreen() {
  const { colors } = useTheme();
  const [selectedTerm, setSelectedTerm] = useState(1);
  const [childName, setChildName] = useState('Your child');
  const [loading, setLoading] = useState(true);
  const [hasResults, setHasResults] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const childId = await SecureStore.getItemAsync('user_id');
        const username = await SecureStore.getItemAsync('user_username');
        if (username) setChildName(username);
        if (childId) {
          const res = await attendanceApi.get(`/api/student/me`);
          if (res.data) {
            setChildName(`${res.data.firstName || ''} ${res.data.lastName || ''}`.trim() || username || 'Your child');
          }
        }
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const s = styles(colors);

  return (
    <View style={s.root}>
      <View style={s.header}>
        <View style={s.headerTop}>
          <Text style={s.headerTitle}>Results</Text>
          <Text style={s.headerSub}>Parent View</Text>
        </View>
        <View style={s.termRow}>
          {TERMS.map((t, i) => (
            <TouchableOpacity
              key={t}
              style={[s.termTab, selectedTerm === i && s.termTabActive]}
              onPress={() => setSelectedTerm(i)}
            >
              <Text style={selectedTerm === i ? s.termTabActiveText : s.termTabText}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <ScrollView style={s.body} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.green} style={{ marginTop: 40 }} />
        ) : !hasResults ? (
          <View style={s.emptyState}>
            <Text style={s.emptyIcon}>#</Text>
            <Text style={s.emptyTitle}>No Results Available</Text>
            <Text style={s.emptySub}>
              {childName}'s exam results will appear here once teachers submit grades. Results include subject scores, class position, and teacher remarks.
            </Text>
            <View style={s.infoCard}>
              <Text style={s.infoTitle}>What to expect</Text>
              <Text style={s.infoItem}>Subject-by-subject scores and grades</Text>
              <Text style={s.infoItem}>Class position and average</Text>
              <Text style={s.infoItem}>Teacher remarks and comments</Text>
              <Text style={s.infoItem}>Downloadable report cards</Text>
            </View>
          </View>
        ) : null}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

function styles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { backgroundColor: colors.headerBg, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 18 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: colors.white },
    headerSub: { fontSize: 12, color: colors.textSecondary },
    termRow: { flexDirection: 'row', gap: 8 },
    termTab: { paddingVertical: 5, paddingHorizontal: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)' },
    termTabActive: { backgroundColor: colors.green },
    termTabText: { fontSize: 12, color: colors.textSecondary, fontWeight: '500' },
    termTabActiveText: { fontSize: 12, color: colors.white, fontWeight: '600' },
    body: { flex: 1, paddingHorizontal: 14, paddingTop: 14 },
    emptyState: { alignItems: 'center', paddingTop: 40 },
    emptyIcon: { fontSize: 36, color: colors.border, marginBottom: 12 },
    emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
    emptySub: { fontSize: 12, color: colors.textSecondary, textAlign: 'center', lineHeight: 20, paddingHorizontal: 20 },
    infoCard: { backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.border, padding: 16, marginTop: 20, width: '100%' },
    infoTitle: { fontSize: 11, fontWeight: '700', color: colors.textPrimary, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
    infoItem: { fontSize: 12, color: colors.textSecondary, marginBottom: 8, paddingLeft: 12 },
  });
}
