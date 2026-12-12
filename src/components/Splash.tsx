import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { HandNote } from '@/components/ui/HandNote';
import { SeerLogo } from '@/components/ui/SeerLogo';
import { tokens } from '@/theme/tokens';

interface SplashProps {
  onDone: () => void;
}

/** White splash: animated wordmark (eyes blink once) + "your saves, seen.", then Home after 1.2 s. */
export function Splash({ onDone }: SplashProps) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: tokens.motion.base,
        useNativeDriver: true,
      }).start(() => onDone());
    }, 1200);
    return () => clearTimeout(timer);
  }, [onDone, opacity]);

  return (
    <Animated.View style={[styles.container, { opacity }]} accessibilityLabel="Seer">
      <SeerLogo size={88} motion="blink" />
      <HandNote text="your saves, seen." size={24} style={styles.note} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: tokens.colors.surface1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  note: {
    marginTop: 14,
  },
});
