import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { tokens } from '@/theme/tokens';
import { CircleButton } from './Buttons';

interface ScreenHeaderProps {
  title: string;
  eyebrow?: string;
  caption?: string;
  showBack?: boolean;
  right?: React.ReactNode;
}

/** In-page header: optional back circle, small muted eyebrow and Fraunces display title. */
export function ScreenHeader({ title, eyebrow, caption, showBack, right }: ScreenHeaderProps) {
  const router = useRouter();
  return (
    <View style={styles.wrap}>
      {showBack || right ? (
        <View style={styles.topRow}>
          {showBack ? (
            <CircleButton
              icon="back"
              accessibilityLabel="Go back"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            />
          ) : (
            <View />
          )}
          {right ?? <View />}
        </View>
      ) : null}
      <View style={styles.titleBlock}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 22,
  },
  topRow: {
    height: tokens.size.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleBlock: {
    gap: 8,
  },
  eyebrow: {
    ...tokens.typography.small,
    color: tokens.colors.muted,
  },
  title: {
    ...tokens.typography.displayXL,
    color: tokens.colors.ink,
  },
  caption: {
    ...tokens.typography.small,
    color: tokens.colors.muted,
  },
});
