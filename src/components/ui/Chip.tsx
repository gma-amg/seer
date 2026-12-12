import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { tokens } from '@/theme/tokens';
import { PressScale } from './Buttons';

interface ChipProps {
  label: string;
  active?: boolean;
  onPress: () => void;
}

/** Filter pill: white with hairline, ink fill when selected. */
export function Chip({ label, active, onPress }: ChipProps) {
  return (
    <PressScale
      onPress={onPress}
      style={[styles.chip, active && styles.active]}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
    >
      <Text style={[styles.label, active && styles.activeLabel]}>{label}</Text>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {
    backgroundColor: tokens.colors.ink,
    borderColor: tokens.colors.ink,
  },
  label: {
    ...tokens.typography.smallMedium,
    fontSize: 13,
    color: tokens.colors.ink,
  },
  activeLabel: {
    color: tokens.colors.white,
  },
});
