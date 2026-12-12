import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { tokens } from '@/theme/tokens';

interface GlassPanelProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'glass' | 'nav';
  radius?: number;
}

/** Frosted glass. Only for folder fronts, the floating nav and the shopping-bag summary. */
export function GlassPanel({ children, style, variant = 'glass', radius = tokens.radius.card }: GlassPanelProps) {
  const isNav = variant === 'nav';
  const blur = isNav ? tokens.blur.nav : tokens.blur.glass;
  const webBlur =
    Platform.OS === 'web'
      ? ({
          backdropFilter: `blur(${blur}px) saturate(1.1)`,
          WebkitBackdropFilter: `blur(${blur}px) saturate(1.1)`,
        } as unknown as ViewStyle)
      : null;

  return (
    <View
      style={[
        styles.base,
        {
          borderRadius: radius,
          backgroundColor: isNav ? tokens.colors.glassNav : tokens.colors.glass,
          borderColor: isNav ? tokens.colors.hairline : 'rgba(255,255,255,0.9)',
          boxShadow: isNav ? tokens.shadow.nav : tokens.shadow.folder,
        },
        webBlur,
        style,
      ]}
    >
      {Platform.OS !== 'web' ? (
        <BlurView
          intensity={isNav ? 40 : 30}
          tint="light"
          style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
        />
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
  },
});
