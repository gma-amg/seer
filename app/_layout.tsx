import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileFrame } from '@/components/MobileFrame';
import { ReelsProvider } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';

function HeaderBackButton() {
  const router = useRouter();
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <Pressable
      onPress={handleBack}
      style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={8}
    >
      <Ionicons
        name="chevron-back"
        size={18}
        color={tokens.colors.textPrimary}
      />
      <Text style={styles.backText}>Back</Text>
    </Pressable>
  );
}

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
                headerLeft: () => <HeaderBackButton />,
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
                headerLeft: () => <HeaderBackButton />,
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
                headerLeft: () => <HeaderBackButton />,
                headerShadowVisible: false,
                headerStyle: { backgroundColor: tokens.colors.surface },
                headerTintColor: tokens.colors.textPrimary,
              }}
            />
            <Stack.Screen
              name="analyze"
              options={{
                headerShown: true,
                headerTitle: 'Analyzing Reel',
                headerLeft: () => <HeaderBackButton />,
                headerShadowVisible: false,
                headerStyle: { backgroundColor: tokens.colors.surface },
                headerTintColor: tokens.colors.textPrimary,
              }}
            />
            <Stack.Screen
              name="must-try"
              options={{
                headerShown: true,
                headerTitle: 'Must-Try Dishes',
                headerLeft: () => <HeaderBackButton />,
                headerShadowVisible: false,
                headerStyle: { backgroundColor: tokens.colors.surface },
                headerTintColor: tokens.colors.textPrimary,
              }}
            />
            <Stack.Screen
              name="itinerary-builder"
              options={{
                headerShown: true,
                headerTitle: 'Auto-Itinerary Builder',
                headerLeft: () => <HeaderBackButton />,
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

const styles = StyleSheet.create({
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginLeft: 4,
  },
  backBtnPressed: {
    opacity: 0.65,
  },
  backText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
    fontWeight: '600',
  },
});
