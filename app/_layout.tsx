import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileFrame } from '@/components/MobileFrame';
import { ReelsProvider } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <ReelsProvider>
        <MobileFrame>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: tokens.colors.background },
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="folder/[category]"
              options={{
                headerShown: true,
                headerTitle: 'Folder',
                headerShadowVisible: false,
                headerStyle: { backgroundColor: tokens.colors.surface },
                headerTintColor: tokens.colors.textPrimary,
              }}
            />
            <Stack.Screen
              name="map"
              options={{
                headerShown: true,
                headerTitle: 'Saved Places Map',
                headerShadowVisible: false,
                headerStyle: { backgroundColor: tokens.colors.surface },
                headerTintColor: tokens.colors.textPrimary,
              }}
            />
            <Stack.Screen
              name="reel/[id]"
              options={{
                headerShown: true,
                headerTitle: 'Reel Detail',
                headerShadowVisible: false,
                headerStyle: { backgroundColor: tokens.colors.surface },
                headerTintColor: tokens.colors.textPrimary,
              }}
            />
          </Stack>
        </MobileFrame>
      </ReelsProvider>
    </SafeAreaProvider>
  );
}
