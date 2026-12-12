import React from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { tokens } from '@/theme/tokens';

interface MobileFrameProps {
  children: React.ReactNode;
}

/**
 * Renders the app inside a centered 390 px phone frame on desktop browsers,
 * and edge-to-edge on actual phones.
 */
export function MobileFrame({ children }: MobileFrameProps) {
  const { width } = useWindowDimensions();
  const isDesktopWeb =
    Platform.OS === 'web' && width > tokens.layout.mobileFrameWidth + 48;

  if (!isDesktopWeb) {
    return <View style={styles.nativeContainer}>{children}</View>;
  }

  return (
    <View style={styles.desktopBackdrop}>
      <View style={styles.phoneShell}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  nativeContainer: {
    flex: 1,
    backgroundColor: tokens.colors.bg,
  },
  desktopBackdrop: {
    flex: 1,
    backgroundColor: tokens.colors.backdrop,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  phoneShell: {
    width: tokens.layout.mobileFrameWidth,
    flex: 1,
    maxHeight: tokens.layout.mobileFrameMaxHeight,
    backgroundColor: tokens.colors.bg,
    borderRadius: 44,
    overflow: 'hidden',
    boxShadow: '0px 30px 80px rgba(43,33,29,0.18)',
  },
});
