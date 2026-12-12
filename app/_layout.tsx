import React, { useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileFrame } from '@/components/MobileFrame';
import { Splash } from '@/components/Splash';
import { ReelsProvider } from '@/context/ReelsContext';
import { SaveFlowProvider } from '@/context/SaveFlowContext';
import { useSeerFonts } from '@/theme/fonts';
import { RisoDefs } from '@/components/ui/Riso';
import { tokens } from '@/theme/tokens';

export default function RootLayout() {
  const fontsReady = useSeerFonts();
  const [showSplash, setShowSplash] = useState(true);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <ReelsProvider>
        <MobileFrame>
          <RisoDefs />
          {fontsReady ? (
            <SaveFlowProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: tokens.colors.bg },
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
              <Stack.Screen name="folder/[category]" />
              <Stack.Screen name="reel/[id]" />
              <Stack.Screen name="analyze" />
              <Stack.Screen name="must-try" />
              <Stack.Screen name="itinerary-builder" />
              <Stack.Screen name="reading" options={{ animation: 'fade', gestureEnabled: false }} />
              <Stack.Screen name="result/recipe" options={{ animation: 'fade' }} />
              <Stack.Screen name="result/trip" options={{ animation: 'fade' }} />
            </Stack>
            </SaveFlowProvider>
          ) : (
            <View style={{ flex: 1, backgroundColor: tokens.colors.surface1 }} />
          )}
          {fontsReady && showSplash ? <Splash onDone={() => setShowSplash(false)} /> : null}
        </MobileFrame>
      </ReelsProvider>
    </SafeAreaProvider>
  );
}
