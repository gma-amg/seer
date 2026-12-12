import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { tokens } from '@/theme/tokens';

export function OpenStatus({ open }: { open: boolean }) {
  return (
    <View style={[styles.pill, open ? styles.open : styles.closed]}>
      <View style={[styles.dot, { backgroundColor: open ? tokens.colors.sage : tokens.colors.muted }]} />
      <Text style={styles.label}>{open ? 'Open now' : 'Closed'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
  },
  open: {
    borderColor: tokens.colors.sage,
    backgroundColor: tokens.colors.white,
  },
  closed: {
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    ...tokens.typography.tag,
    color: tokens.colors.ink,
  },
});
