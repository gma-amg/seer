import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressScale } from '@/components/ui/Buttons';
import { Icon } from '@/components/ui/Icon';
import { tokens } from '@/theme/tokens';

/** Round kit checkbox: ink ring, ink fill + white tick when done. */
export function CheckCircle({ done }: { done: boolean }) {
  return (
    <View style={[kit.checkbox, done && kit.checkboxDone]}>
      {done ? <Icon name="check" size={12} color={tokens.colors.white} strokeWidth={2} /> : null}
    </View>
  );
}

/** Small outlined pill that opens an external link (store, app search, resource). */
export function LinkPill({ label, best, onPress }: { label: string; best?: boolean; onPress: () => void }) {
  return (
    <PressScale
      onPress={onPress}
      accessibilityRole="link"
      style={[kit.linkPill, best && kit.linkPillBest]}
    >
      <Text style={[kit.linkPillText, best && kit.linkPillTextBest]} numberOfLines={1}>
        {label}
      </Text>
      <Icon name="external" size={11} color={best ? tokens.colors.sage : tokens.colors.muted} />
    </PressScale>
  );
}

/** Tinted label pill with the same metrics as the kit Tag. */
export function TintPill({ label, bg, color }: { label: string; bg: string; color: string }) {
  return (
    <View style={[kit.tintPill, { backgroundColor: bg }]}>
      <Text style={[kit.tintPillText, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <View style={kit.bulletRow}>
      <View style={kit.bulletDot} />
      <Text style={kit.body}>{children}</Text>
    </View>
  );
}

export const kit = StyleSheet.create({
  section: { marginTop: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10 },
  hairlineTop: { borderTopWidth: 1, borderTopColor: tokens.colors.hairline },
  flex: { flex: 1 },
  card: {
    backgroundColor: tokens.colors.surface1,
    borderRadius: tokens.radius.card,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.pill,
    borderWidth: 1.4,
    borderColor: tokens.colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: tokens.colors.ink },
  name: { ...tokens.typography.body, fontSize: 15, lineHeight: 21, color: tokens.colors.ink },
  struck: { textDecorationLine: 'line-through', color: tokens.colors.muted },
  muted: { color: tokens.colors.muted },
  caption: { ...tokens.typography.caption, color: tokens.colors.muted },
  helper: { ...tokens.typography.helper, color: tokens.colors.muted },
  body: { flex: 1, ...tokens.typography.body, color: tokens.colors.ink },
  price: { ...tokens.typography.smallMedium, color: tokens.colors.ink },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  linkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(43,33,29,0.14)',
    backgroundColor: tokens.colors.white,
  },
  linkPillBest: { borderColor: tokens.colors.sage, backgroundColor: '#EEF4EC' },
  linkPillText: { ...tokens.typography.tag, fontSize: 12, color: tokens.colors.ink, maxWidth: 220 },
  linkPillTextBest: { color: '#3F6A3C' },
  tintPill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: tokens.radius.pill },
  tintPillText: { ...tokens.typography.tag },
  bulletRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 6 },
  bulletDot: { width: 7, height: 7, borderRadius: 999, backgroundColor: tokens.colors.tomato, marginTop: 9 },
  stepRow: { flexDirection: 'row', gap: 14, paddingVertical: 8 },
  stepNum: {
    fontFamily: tokens.fonts.displayMedium,
    fontSize: 20,
    lineHeight: 24,
    color: tokens.colors.tomato,
    width: 22,
  },
  quoteCard: {
    backgroundColor: tokens.colors.surface1,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    padding: 14,
    gap: 6,
    marginBottom: 10,
  },
  input: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: tokens.fonts.ui,
    fontSize: 15,
    color: tokens.colors.ink,
  },
  inkButton: {
    height: 56,
    borderRadius: 999,
    backgroundColor: tokens.colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  inkButtonText: { fontFamily: tokens.fonts.uiMedium, fontSize: 16, color: tokens.colors.white },
});
