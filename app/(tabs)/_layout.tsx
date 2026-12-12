import React from 'react';
import { Redirect, Tabs } from 'expo-router';
import { FloatingNav } from '@/components/FloatingNav';
import { tokens } from '@/theme/tokens';
import { hasOnboarded } from '@/utils/onboarding';

export default function TabsLayout() {
  if (!hasOnboarded()) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      tabBar={(props) => <FloatingNav {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: tokens.colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="map" options={{ title: 'Map' }} />
      <Tabs.Screen name="add" options={{ title: 'Save' }} />
      <Tabs.Screen name="library" options={{ title: 'Library' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
