import React from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { tokens } from '@/theme/tokens';

interface MobileFrameProps {
  children: React.ReactNode;
}

/**
 * Renders the app inside a centered mobile viewport on desktop browsers
 * so judges and designers see mobile proportions immediately, while
 * rendering edge-to-edge on actual phones.
 */
export function MobileFrame({ children }: MobileFrameProps) {
  const { width } = useWindowDimensions();
  const isDesktopWeb =
    Platform.OS === 'web' && width > tokens.layout.mobileFrameMaxWidth + 48;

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
    backgroundColor: tokens.colors.background,
  },
  desktopBackdrop: {
    flex: 1,
    backgroundColor: tokens.colors.canvasOuter,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: tokens.spacing.lg,
  },
  phoneShell: {
    width: tokens.layout.mobileFrameMaxWidth,
    flex: 1,
    maxHeight: 860,
    backgroundColor: tokens.colors.background,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    overflow: 'hidden',
  },
});
