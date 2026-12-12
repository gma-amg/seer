import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { tokens } from '@/theme/tokens';
import { EyeE, EyeMotion } from './EyeE';

interface SeerLogoProps {
  size?: number;
  ink?: string;
  sclera?: string;
  pupil?: string;
  motion?: EyeMotion;
}

/** Wordmark: "s" + eye-e + eye-e + "r" in Fraunces 600. Eyes blink and glance by default (static with reduced motion). */
export function SeerLogo({
  size = 32,
  ink = tokens.colors.ink,
  sclera = tokens.colors.white,
  pupil = tokens.colors.ink,
  motion = 'glance',
}: SeerLogoProps) {
  const eye = Math.round(size * 0.52);
  const eyeProps = {
    size: eye,
    ink,
    sclera,
    pupil,
    motion,
    catchlight: size >= 32,
    style: { marginHorizontal: size * 0.015, marginBottom: size * 0.07 },
  };
  const letter = [styles.letter, { fontSize: size, lineHeight: size * 1.1, color: ink }];
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Seer"
    >
      <Text style={letter}>s</Text>
      <EyeE {...eyeProps} />
      <EyeE {...eyeProps} />
      <Text style={letter}>r</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  letter: {
    fontFamily: tokens.fonts.displaySemiBold,
    letterSpacing: -0.6,
    includeFontPadding: false,
  },
});
