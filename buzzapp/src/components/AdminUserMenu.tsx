import { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Modal, ScrollView, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useTheme, SPACING, RADIUS, FONT, CATEGORY, shadowStyle } from '../context/ThemeContext';
import { GlassCard, Avatar, resolveIcon } from './UIComponents';

export interface UserInfo {
  title: string;
  rows: { label: string; value: string }[];
}

// ─── Overflow menu (three-dot) with dropdown ───
export function OverflowMenu({
  onView,
  onDelete,
  tint,
}: {
  onView: () => void;
  onDelete: () => void;
  tint?: string;
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<View>(null);
  const [position, setPosition] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const { width: screenW } = useWindowDimensions();

  const measure = () => {
    wrapRef.current?.measure((x, y, w, h, pageX, pageY) => {
      setPosition({ x: pageX, y: pageY, w, h });
    });
  };

  // Close when tapping outside
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      setOpen(false);
    }, 120000);
    return () => clearTimeout(timer);
  }, [open]);

  const menuRight = position ? Math.max(8, screenW - (position.x + position.w) - 8) : 16;
  const menuTop = position ? position.y + position.h + 6 : 0;
  const menuW = 180;
  const menuX = position ? Math.max(8, Math.min(position.x, screenW - menuW - 8)) : 0;

  return (
    <View ref={wrapRef} collapsable={false}>
      <TouchableOpacity
        onPress={() => {
          measure();
          setOpen(v => !v);
        }}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityRole="button"
        accessibilityLabel="More options"
        style={styles.trigger}
      >
        {(() => { const Ic = resolveIcon('more-vertical'); return <Ic size={20} color={tint || colors.textSecondary} />; })()}
      </TouchableOpacity>

      {open && position && (
        <Modal transparent animationType="none" visible={open} onRequestClose={() => setOpen(false)}>
          <TouchableOpacity
            style={styles.menuOverlay}
            onPress={() => setOpen(false)}
            activeOpacity={1}
            accessibilityLabel="Close menu"
          >
            <View
              style={[
                styles.menu,
                shadowStyle(colors, 'lg'),
                { backgroundColor: colors.bgCard, position: 'absolute', top: menuTop, right: menuRight, width: menuW },
              ]}
              collapsable={false}
            >
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => { setOpen(false); onView(); }}
                accessibilityRole="menuitem"
              >
                {(() => { const Ic = resolveIcon('eye-outline'); return <Ic size={18} color={colors.textPrimary} />; })()}
                <Text style={[styles.menuItemText, { color: colors.textPrimary }]}>View More Information</Text>
              </TouchableOpacity>
              <View style={[styles.menuDivider, { backgroundColor: colors.divider }]} />
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => { setOpen(false); onDelete(); }}
                accessibilityRole="menuitem"
              >
                {(() => { const Ic = resolveIcon('trash-outline'); return <Ic size={18} color={CATEGORY.negative.icon} />; })()}
                <Text style={[styles.menuItemText, { color: CATEGORY.negative.icon }]}>Delete User</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
}

// ─── User detail modal ───
export function UserDetailModal({
  visible,
  user,
  onClose,
}: {
  visible: boolean;
  user: UserInfo | null;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  if (!user) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
        <GlassCard style={{ ...styles.detailCard, maxHeight: '80%' }}>
          <View style={styles.detailHeader}>
            <Avatar name={user.title} size={48} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.detailTitle, { color: colors.textPrimary }]} numberOfLines={1}>{user.title}</Text>
              <Text style={[styles.detailSub, { color: colors.textSecondary }]}>Full profile</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={[styles.closeBtn, { backgroundColor: colors.bgInput }]}
            >
              {(() => { const Ic = resolveIcon('close-outline'); return <Ic size={18} color={colors.textSecondary} />; })()}
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: SPACING.md }}>
            <Text style={[styles.sectionHeading, { color: colors.labelMuted }]}>INFORMATION</Text>
            <GlassCard noPadding>
              {user.rows.map((row, i) => (
                <View
                  key={row.label}
                  style={[
                    styles.detailRow,
                    { borderBottomWidth: i < user.rows.length - 1 ? 1 : 0, borderBottomColor: colors.divider },
                  ]}
                >
                  <Text style={[styles.detailRowLabel, { color: colors.labelMuted }]}>{row.label}</Text>
                  <Text style={[styles.detailRowValue, { color: colors.textPrimary }]}>{row.value}</Text>
                </View>
              ))}
            </GlassCard>
          </ScrollView>
        </GlassCard>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  trigger: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuOverlay: { flex: 1 },
  menu: {
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.xs,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  menuItemText: { fontSize: FONT.sm, fontWeight: '500' },
  menuDivider: { height: 1, marginHorizontal: SPACING.lg },
  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  detailCard: {
    width: '100%',
    padding: SPACING.lg,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  detailTitle: { fontSize: FONT.lg, fontWeight: '700' },
  detailSub: { fontSize: FONT.xs, marginTop: 2 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeading: {
    fontSize: FONT.cardLabel,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  detailRowLabel: { fontSize: FONT.sm, fontWeight: '500' },
  detailRowValue: { fontSize: FONT.sm, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
});