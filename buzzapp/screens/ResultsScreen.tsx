import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { attendanceApi } from '../src/services/api';
import { useTheme, ACCENT, SPACING, RADIUS, FONT, shadowStyle, BOTTOM_NAV_CLEARANCE } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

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

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgApp }}>
      <View style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl, paddingBottom: SPACING.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ fontSize: FONT.title, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 }}>Results</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, marginTop: SPACING.xs }}>Parent View</Text>
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: SPACING.xl, marginBottom: SPACING.xl }}>
        <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
          {TERMS.map((t, i) => {
            const isActive = selectedTerm === i;
            return (
              <TouchableOpacity
                key={t}
                style={{ paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg, borderRadius: RADIUS.pill, backgroundColor: isActive ? colors.dark : colors.bgInput }}
                onPress={() => setSelectedTerm(i)}
              >
                <Text style={{ fontSize: FONT.sm, fontWeight: isActive ? '600' : '500', color: isActive ? '#FFFFFF' : colors.textSecondary }}>{t}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: SPACING.xl, paddingBottom: BOTTOM_NAV_CLEARANCE }} showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.dark} style={{ marginTop: 40 }} />
        ) : !hasResults ? (
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            <View style={{ width: 72, height: 72, borderRadius: RADIUS.xxl, backgroundColor: colors.bgInput, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.xl }}>
              <Ionicons name="document-text-outline" size={36} color={colors.textMuted} />
            </View>
            <Text style={{ fontSize: FONT.lg, fontWeight: '700', color: colors.textPrimary, marginBottom: SPACING.sm }}>No Results Available</Text>
            <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, textAlign: 'center', lineHeight: 20, paddingHorizontal: SPACING.xl }}>
              {childName}'s exam results will appear here once teachers submit grades.
            </Text>

            <View style={{ backgroundColor: colors.bgCard, borderRadius: RADIUS.xxl, borderWidth: 1, borderColor: colors.borderCard, padding: SPACING.xl, marginTop: SPACING.xl, width: '100%', ...shadowStyle(colors, 'sm') }}>
              <Text style={{ fontSize: FONT.xs, fontWeight: '700', color: colors.textPrimary, marginBottom: SPACING.lg, textTransform: 'uppercase', letterSpacing: 0.5 }}>What to expect</Text>
              {[
                { icon: 'school-outline' as const, label: 'Subject-by-subject scores and grades' },
                { icon: 'trending-up-outline' as const, label: 'Class position and average' },
                { icon: 'chatbubble-outline' as const, label: 'Teacher remarks and comments' },
                { icon: 'download-outline' as const, label: 'Downloadable report cards' },
              ].map((item, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: i < 3 ? SPACING.md : 0 }}>
                  <View style={{ width: 28, height: 28, borderRadius: RADIUS.sm, backgroundColor: ACCENT.blue.tint, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={item.icon} size={14} color={ACCENT.blue.color} />
                  </View>
                  <Text style={{ fontSize: FONT.sm, color: colors.textSecondary, flex: 1 }}>{item.label}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
