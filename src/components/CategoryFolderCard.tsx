import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '@/theme/tokens';
import { ReelCategory } from '@/types/reel';
import { LineArt } from './LineArt';

export const FOLDER_META: Record<
  ReelCategory,
  {
    title: string;
    subtitle: string;
    icon: React.ComponentProps<typeof Ionicons>['name'];
  }
> = {
  recipe: {
    title: 'Food & recipes',
    subtitle: 'Recipes',
    icon: 'restaurant-outline',
  },
  place: {
    title: 'Places to go',
    subtitle: 'Places',
    icon: 'location-outline',
  },
  itinerary: {
    title: 'Trips & itineraries',
    subtitle: 'Trips',
    icon: 'trail-sign-outline',
  },
  course: {
    title: 'Courses & skills',
    subtitle: 'Learning',
    icon: 'school-outline',
  },
};

export function CategoryFolderCard({
  category,
  count,
  onPress,
}: {
  category: ReelCategory;
  count: number;
  onPress: (category: ReelCategory) => void;
}) {
  const meta = FOLDER_META[category];
  const palette = tokens.colors.category[category];
  return (
    <Pressable
      onPress={() => onPress(category)}
      style={({ pressed }) => [
        styles.card,
        pressed && { transform: [{ scale: 0.97 }] },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${meta.title}, ${count} saves`}
    >
      <View style={styles.folder}>
        <View style={[styles.tab, { backgroundColor: palette.bg }]} />
        <View style={[styles.back, { backgroundColor: palette.bg }]} />
        <View style={styles.thumbOne}>
          <LineArt category={category} width={86} height={66} />
        </View>
        <View style={styles.thumbTwo}>
          <LineArt category={category} alternate width={66} height={52} />
        </View>
        <View style={[styles.glow, { backgroundColor: palette.glow }]} />
        <View
          style={[
            styles.glow,
            styles.glowTwo,
            { backgroundColor: palette.glow2 },
          ]}
        />
        <View style={styles.front}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{meta.subtitle}</Text>
          </View>
        </View>
        {category === 'recipe' && <View style={styles.paperclip} />}
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{meta.title}</Text>
        <Text style={styles.count}>
          {count} {count === 1 ? 'save' : 'saves'}
        </Text>
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 0, gap: 10 },
  folder: { height: 156 },
  tab: {
    position: 'absolute',
    left: 0,
    top: 14,
    width: 58,
    height: 22,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  back: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 26,
    bottom: 0,
    borderRadius: 20,
  },
  thumbOne: {
    position: 'absolute',
    left: 16,
    top: 4,
    width: 86,
    height: 66,
    backgroundColor: tokens.colors.surface,
    borderRadius: 10,
    transform: [{ rotate: '-5deg' }],
    boxShadow: '0 4px 12px rgba(43,33,29,0.08)',
  },
  thumbTwo: {
    position: 'absolute',
    right: 12,
    top: 12,
    width: 66,
    height: 52,
    backgroundColor: tokens.colors.surface,
    borderRadius: 10,
    transform: [{ rotate: '6deg' }],
    boxShadow: '0 4px 12px rgba(43,33,29,0.08)',
  },
  glow: {
    position: 'absolute',
    left: 22,
    top: 72,
    width: 70,
    height: 70,
    borderRadius: 99,
    opacity: 0.6,
    filter: 'blur(22px)',
  },
  glowTwo: { left: undefined, right: 14, top: 92, width: 56, height: 56 },
  front: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 54,
    bottom: 0,
    borderRadius: 20,
    backgroundColor: tokens.colors.glass,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    padding: 12,
    boxShadow: '0 12px 28px rgba(43,33,29,0.06)',
    ...Platform.select({ web: { backdropFilter: 'blur(14px)' } }),
  },
  tag: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(43,33,29,0.14)',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  tagText: { ...tokens.typography.micro, color: tokens.colors.textPrimary },
  copy: { paddingLeft: 4, gap: 2 },
  title: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  count: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  paperclip: {
    position: 'absolute',
    right: 20,
    top: 46,
    width: 7,
    height: 22,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: tokens.colors.textSecondary,
  },
});
