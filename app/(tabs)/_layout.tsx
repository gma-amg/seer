import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '@/theme/tokens';

export default function TabsLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, emitter, navigateToTab }) => {
        const selected = state.routes[state.index].name;
        const items = [
          { name: 'index', label: 'Home', icon: 'home-outline' as const },
          { name: 'map', label: 'Map', icon: 'map-outline' as const },
          { name: 'add', label: 'Save something', icon: 'add' as const },
          {
            name: 'library',
            label: 'Library',
            icon: 'bookmark-outline' as const,
          },
          {
            name: 'profile',
            label: 'Profile',
            icon: 'person-outline' as const,
          },
        ];
        return (
          <View
            pointerEvents="box-none"
            style={[styles.wrapper, { bottom: Math.max(insets.bottom, 28) }]}
          >
            <View style={styles.bar}>
              {items.map((item) => {
                const active = selected === item.name;
                const save = item.name === 'add';
                return (
                  <Pressable
                    key={item.name}
                    onPress={() => {
                      if (item.name === 'map') {
                        router.push('/map');
                        return;
                      }
                      const route = state.routes.find(
                        (route) => route.name === item.name,
                      );
                      if (!route) return;
                      const event = emitter.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                      });
                      if (!event.defaultPrevented)
                        navigateToTab(route.key);
                    }}
                    accessibilityRole="tab"
                    accessibilityLabel={item.label}
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [
                      styles.item,
                      active && !save && styles.active,
                      save && styles.save,
                      pressed && { transform: [{ scale: 0.97 }] },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={save ? 27 : 21}
                      color={
                        save || active
                          ? tokens.colors.surface
                          : tokens.colors.textPrimary
                      }
                    />
                    {active && !save && width >= 360 && (
                      <Text style={styles.label}>{item.label}</Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="add" options={{ title: 'Save something' }} />
      <Tabs.Screen name="library" options={{ title: 'Library' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 20, right: 20 },
  bar: {
    minHeight: 64,
    padding: 5,
    gap: 3,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    backgroundColor: tokens.colors.glassNav,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 16px 36px rgba(43,33,29,0.10)',
    ...Platform.select({ web: { backdropFilter: 'blur(18px)' } }),
  },
  item: {
    minWidth: 44,
    height: 48,
    borderRadius: 99,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { backgroundColor: tokens.colors.textPrimary, paddingHorizontal: 8 },
  save: {
    width: 52,
    height: 52,
    backgroundColor: tokens.colors.accent,
    boxShadow: '0 8px 18px rgba(216,69,43,0.20)',
  },
  label: {
    fontFamily: tokens.fonts.medium,
    fontSize: 14,
    color: tokens.colors.surface,
  },
});
