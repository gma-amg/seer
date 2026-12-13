import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { SeerLogo } from '@/components/Brand';
import { useReels } from '@/hooks/useReels';
import { tokens } from '@/theme/tokens';

export default function ProfileScreen() {
  const router = useRouter();
  const { reels } = useReels();
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <SeerLogo size={48} />
        <Text style={styles.title}>Your little world.</Text>
        <Text style={styles.body}>
          A place for the things that catch your eye.
        </Text>
        <View style={styles.card}>
          <Text style={styles.number}>{reels.length}</Text>
          <Text style={styles.body}>saves in your scrapbook</Text>
        </View>
        <Pressable
          onPress={() => router.push('/library')}
          style={styles.button}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>Explore your library</Text>
        </Pressable>
        <Text style={styles.caption}>
          This preview keeps your saves for this session. Account sync is not
          connected yet.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.colors.background },
  content: {
    padding: 24,
    paddingTop: 54,
    paddingBottom: tokens.layout.scrollBottom,
    gap: 24,
  },
  title: { ...tokens.typography.title, color: tokens.colors.textPrimary },
  body: { ...tokens.typography.body, color: tokens.colors.textSecondary },
  card: {
    padding: 24,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: 20,
    backgroundColor: tokens.colors.surface,
    gap: 8,
  },
  number: { ...tokens.typography.title, color: tokens.colors.textPrimary },
  button: {
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: 99,
    padding: 16,
    alignItems: 'center',
    backgroundColor: tokens.colors.surface,
  },
  buttonText: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  caption: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
});
