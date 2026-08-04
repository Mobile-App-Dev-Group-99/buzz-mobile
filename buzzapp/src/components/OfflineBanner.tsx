import React from 'react';
import { View, Text, Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme, SPACING, FONT } from '../context/ThemeContext';
import { useNetwork } from '../context/NetworkContext';

export function OfflineBanner() {
  const { colors } = useTheme();
  const { isOnline } = useNetwork();

  if (isOnline) return null;

  return (
    <View
      style={{
        backgroundColor: '#DC2626',
        paddingTop: Platform.OS === 'ios' ? 54 : 8,
        paddingBottom: 6,
        paddingHorizontal: SPACING.xl,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
      }}
    >
      <Ionicons name="cloud-offline-outline" size={14} color="#FFFFFF" />
      <Text style={{ color: '#FFFFFF', fontSize: FONT.xs, fontWeight: '600' }}>
        You're offline — showing saved data
      </Text>
    </View>
  );
}
