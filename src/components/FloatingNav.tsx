import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressScale, RoundSaveButton } from '@/components/ui/Buttons';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Icon, IconName } from '@/components/ui/Icon';
import { useSaveFlow } from '@/context/SaveFlowContext';
import { tokens } from '@/theme/tokens';

const ITEMS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Home', icon: 'home' },
  map: { label: 'Map', icon: 'map' },
  library: { label: 'Library', icon: 'bookmark' },
  profile: { label: 'Profile', icon: 'profile' },
};

/** Floating glass pill nav: Home, Map, round tomato +, Library, Profile. */
export function FloatingNav({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { openSave } = useSaveFlow();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: Math.max(28, insets.bottom + 12) }]}
    >
      <GlassPanel variant="nav" radius={tokens.radius.pill} style={styles.nav}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          if (route.name === 'add') {
            return (
              <RoundSaveButton
                key={route.key}
                onPress={() => openSave()}
                shadow
                accessibilityLabel="Save something new"
              />
            );
          }

          const item = ITEMS[route.name];
          if (!item) return null;

          if (focused) {
            return (
              <PressScale
                key={route.key}
                onPress={onPress}
                style={styles.active}
                accessibilityRole="tab"
                accessibilityState={{ selected: true }}
                accessibilityLabel={item.label}
              >
                <Icon name={item.icon} size={19} color={tokens.colors.white} />
                <Text style={styles.activeLabel}>{item.label}</Text>
              </PressScale>
            );
          }

          return (
            <PressScale
              key={route.key}
              onPress={onPress}
              style={styles.item}
              accessibilityRole="tab"
              accessibilityState={{ selected: false }}
              accessibilityLabel={item.label}
            >
              <Icon name={item.icon} />
            </PressScale>
          );
        })}
      </GlassPanel>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 20,
    right: 20,
  },
  nav: {
    height: tokens.size.navHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  item: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeLabel: {
    ...tokens.typography.smallMedium,
    color: tokens.colors.white,
  },
});
