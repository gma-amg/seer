import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StateView } from '@/components/StateView';
import { tokens } from '@/theme/tokens';

export default function AddReelPlaceholderScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.content}>
        <StateView
          variant="empty"
          title="Screen 2: Add & Process Reel"
          description="Coming next — paste an Instagram or TikTok URL, fetch video context from Oriane, classify, and enrich."
          actionLabel="Back to Vault"
          onAction={() => router.replace('/')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  content: {
    flex: 1,
    padding: tokens.spacing.lg,
    justifyContent: 'center',
  },
});
