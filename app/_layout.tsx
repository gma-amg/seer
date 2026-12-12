import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileFrame } from '@/components/MobileFrame';
import { ReelsProvider } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';
import { useFonts } from 'expo-font';
import { Text, View } from 'react-native';
import { EyeE } from '@/components/Brand';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces: require('../src/assets/fonts/Fraunces-400.ttf'),
    FrauncesBrand: require('../src/assets/fonts/Fraunces-600.ttf'),
    DMSans: require('../src/assets/fonts/DMSans-400.ttf'),
    DMSansMedium: require('../src/assets/fonts/DMSans-500.ttf'),
    DMSansBold: require('../src/assets/fonts/DMSans-700.ttf'),
    CaveatBrush: require('../src/assets/fonts/CaveatBrush.ttf'),
  });
  if (!fontsLoaded && !fontError)
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: tokens.colors.background,
        }}
      >
        <EyeE size={64} />
      </View>
    );
  if (fontError)
    return (
      <View style={{ padding: 24 }}>
        <Text>Seer could not load its fonts. Please reopen the app.</Text>
      </View>
    );
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <ReelsProvider>
        <MobileFrame>
          <Stack
            screenOptions={{
              headerShown: false,
              headerTitleStyle: {
                fontFamily: tokens.fonts.display,
                fontSize: 24,
              },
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
                headerTitle: 'Your world',
                headerShadowVisible: false,
                headerStyle: { backgroundColor: tokens.colors.surface },
                headerTintColor: tokens.colors.textPrimary,
              }}
            />
            <Stack.Screen
              name="reel/[id]"
              options={{
                headerShown: true,
                headerTitle: 'Your save',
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
