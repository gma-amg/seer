import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { EyeE } from '@/components/ui/EyeE';
import { HandNote } from '@/components/ui/HandNote';
import { Icon } from '@/components/ui/Icon';
import { PressScale } from '@/components/ui/Buttons';
import { RisoTile } from '@/components/ui/Riso';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useReels } from '@/hooks/useReels';
import { COLLECTION_META, COLLECTION_ORDER } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { setOnboarded } from '@/utils/onboarding';

const TOOLS = [
  { href: '/must-try', title: 'Must-try dishes', art: 'burger' },
  { href: '/itinerary-builder', title: 'Plan a day from saved places', art: 'suitcase' },
] as const;

export default function ProfileScreen() {
  const router = useRouter();
  const { reels, categoryCounts } = useReels();
  const indexed = reels.filter((r) => r.orianeIndexed).length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader eyebrow="Profile" title="Sara" caption="Dubai · prices in AED" />

        <View style={styles.statsCard}>
          <EyeE size={44} motion="glance" />
          <View style={styles.statsCopy}>
            <Text style={styles.statsNumber}>{reels.length} saves</Text>
            <Text style={styles.statsCaption}>{indexed} read by Seer</Text>
          </View>
          <HandNote text="nice taste!" size={20} style={styles.note} />
        </View>

        <View style={styles.list}>
          {COLLECTION_ORDER.map((category, idx) => (
            <PressScale
              key={category}
              onPress={() => router.push(`/folder/${category}`)}
              style={[styles.row, idx > 0 && styles.rowDivider]}
              accessibilityRole="button"
            >
              <View style={styles.dot}>
                <RisoTile art={COLLECTION_META[category].art} width={36} height={36} />
              </View>
              <Text style={styles.rowTitle}>{COLLECTION_META[category].title}</Text>
              <Text style={styles.rowCount}>{categoryCounts[category]}</Text>
              <Icon name="chevronRight" size={16} color={tokens.colors.muted} />
            </PressScale>
          ))}
        </View>

        <View style={styles.list}>
          {TOOLS.map((tool, idx) => (
            <PressScale
              key={tool.href}
              onPress={() => router.push(tool.href)}
              style={[styles.row, idx > 0 && styles.rowDivider]}
              accessibilityRole="button"
            >
              <View style={styles.dot}>
                <RisoTile art={tool.art} width={36} height={36} />
              </View>
              <Text style={styles.rowTitle}>{tool.title}</Text>
              <Icon name="chevronRight" size={16} color={tokens.colors.muted} />
            </PressScale>
          ))}
        </View>

        <View style={styles.list}>
          <PressScale
            onPress={() => {
              setOnboarded(false);
              router.push('/onboarding');
            }}
            style={styles.row}
            accessibilityRole="button"
          >
            <View style={styles.dot}>
              <EyeE size={36} motion="none" />
            </View>
            <Text style={styles.rowTitle}>Replay the intro</Text>
            <Icon name="chevronRight" size={16} color={tokens.colors.muted} />
          </PressScale>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.bg,
  },
  content: {
    paddingHorizontal: tokens.screenMargin,
    paddingTop: 20,
    paddingBottom: tokens.layout.navClearance,
    gap: 24,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: tokens.radius.card,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface1,
  },
  statsCopy: {
    flex: 1,
    gap: 2,
  },
  statsNumber: {
    ...tokens.typography.section,
    color: tokens.colors.ink,
  },
  statsCaption: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
  note: {
    transform: [{ rotate: '-6deg' }],
  },
  list: {
    borderRadius: tokens.radius.card,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface1,
    paddingHorizontal: 16,
  },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: tokens.colors.hairline,
  },
  dot: {
    width: 36,
    height: 36,
    borderRadius: 8,
    overflow: 'hidden',
  },
  rowTitle: {
    flex: 1,
    ...tokens.typography.body,
    color: tokens.colors.ink,
  },
  rowCount: {
    ...tokens.typography.small,
    color: tokens.colors.muted,
  },
});
