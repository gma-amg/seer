import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

interface HandNoteProps {
  text: string;
  arrow?: boolean;
  style?: StyleProp<ViewStyle>;
  size?: number;
}

/** Cobalt Caveat Brush note. One per screen max. */
export function HandNote({ text, arrow = false, style, size = 21 }: HandNoteProps) {
  return (
    <View style={[styles.row, style]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Text style={[styles.text, { fontSize: size, lineHeight: size * 1.15 }]}>{text}</Text>
      {arrow ? (
        <Svg width={30} height={26} viewBox="0 0 30 26" style={styles.arrow}>
          <Path d="M3 4c12 0 20 6 22 17" fill="none" stroke={tokens.colors.cobalt} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M20 17l5 5 3-6" fill="none" stroke={tokens.colors.cobalt} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  text: {
    fontFamily: tokens.fonts.hand,
    color: tokens.colors.cobalt,
  },
  arrow: {
    marginBottom: -12,
  },
});
