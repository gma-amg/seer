import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '@/theme/tokens';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tokens.colors.accent,
        tabBarInactiveTintColor: tokens.colors.textMuted,
        tabBarStyle: {
          backgroundColor: tokens.colors.surface,
          borderTopColor: tokens.colors.border,
          height: tokens.layout.tabBarHeight,
          paddingBottom: tokens.spacing.sm,
          paddingTop: tokens.spacing.xs,
        },
        tabBarLabelStyle: {
          ...tokens.typography.micro,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Vault',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="albums-outline"
              size={size}
              color={focused ? tokens.colors.accent : tokens.colors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add Reel',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="add-circle-outline"
              size={size}
              color={focused ? tokens.colors.accent : tokens.colors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Map',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="map-outline"
              size={size}
              color={focused ? tokens.colors.accent : tokens.colors.textMuted}
            />
          ),
        }}
      />
    </Tabs>
  );
}
