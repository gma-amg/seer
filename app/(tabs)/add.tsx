import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  detectPlatform,
  SAMPLE_DEMO_URLS,
  validateReelUrl,
} from '@/services/reelPipeline';
import { tokens } from '@/theme/tokens';

export default function AddReelScreen() {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const detectedPlatform = useMemo(() => detectPlatform(url), [url]);

  const handleAnalyze = (overrideUrl?: string) => {
    const candidate = overrideUrl ?? url;
    const check = validateReelUrl(candidate);
    if (!check.valid) {
      setValidationError(check.error);
      return;
    }

    setValidationError(null);
    setUrl('');
    router.push({
      pathname: '/analyze',
      params: { url: check.url, platform: check.platform },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Add Reel</Text>
          <Text style={styles.subtitle}>
            Paste any Instagram or TikTok link. Seer analyzes it on a dedicated
            screen and opens your enriched card.
          </Text>
        </View>

        <View style={styles.inputCard}>
          <View style={styles.inputLabelRow}>
            <Text style={styles.label}>Reel URL</Text>
            {detectedPlatform ? (
              <View style={styles.platformBadge}>
                <Ionicons
                  name={
                    detectedPlatform === 'instagram'
                      ? 'logo-instagram'
                      : 'logo-tiktok'
                  }
                  size={12}
                  color={tokens.colors.textPrimary}
                />
                <Text style={styles.platformBadgeText}>
                  {detectedPlatform === 'instagram' ? 'Instagram' : 'TikTok'}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.inputBar}>
            <Ionicons
              name="link-outline"
              size={18}
              color={tokens.colors.textMuted}
            />
            <TextInput
              value={url}
              onChangeText={(text) => {
                setUrl(text);
                if (validationError) setValidationError(null);
              }}
              placeholder="https://www.instagram.com/reel/..."
              placeholderTextColor={tokens.colors.textMuted}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="go"
              onSubmitEditing={() => handleAnalyze()}
            />
            {url.length > 0 ? (
              <Pressable
                onPress={() => setUrl('')}
                hitSlop={8}
                accessibilityLabel="Clear URL"
              >
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={tokens.colors.textMuted}
                />
              </Pressable>
            ) : null}
          </View>

          {validationError ? (
            <Text style={styles.errorText}>{validationError}</Text>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.analyzeBtn,
              pressed && styles.analyzeBtnPressed,
            ]}
            onPress={() => handleAnalyze()}
          >
            <Ionicons
              name="sparkles-outline"
              size={16}
              color={tokens.colors.textOnAccent}
            />
            <Text style={styles.analyzeBtnText}>Analyze & Save Reel</Text>
          </Pressable>
        </View>

        <View style={styles.samplesCard}>
          <Text style={styles.sectionTitle}>Try a Live Sample Reel</Text>
          <Text style={styles.helperText}>
            Tap any sample to jump straight into the live Oriane + Google Places
            analysis flow.
          </Text>

          <View style={styles.samplesList}>
            {SAMPLE_DEMO_URLS.map((sample) => (
              <Pressable
                key={sample.url}
                style={({ pressed }) => [
                  styles.sampleRow,
                  pressed && styles.sampleRowPressed,
                ]}
                onPress={() => handleAnalyze(sample.url)}
              >
                <View style={styles.sampleBody}>
                  <Text style={styles.sampleLabel}>{sample.label}</Text>
                  <Text style={styles.sampleUrl} numberOfLines={1}>
                    {sample.url}
                  </Text>
                </View>
                <View style={styles.sampleBadge}>
                  <Text style={styles.sampleBadgeText}>{sample.badge}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  scrollContent: {
    padding: tokens.spacing.lg,
    gap: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xxl,
  },
  header: {
    gap: tokens.spacing.xs,
  },
  title: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
  },
  subtitle: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
  },
  inputCard: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    ...tokens.typography.caption,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  platformBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  platformBadgeText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md,
    height: 46,
    backgroundColor: tokens.colors.background,
  },
  input: {
    flex: 1,
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    paddingVertical: 0,
  },
  errorText: {
    ...tokens.typography.caption,
    color: tokens.colors.danger,
  },
  analyzeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.accent,
    borderRadius: tokens.radius.md,
    paddingVertical: 13,
  },
  analyzeBtnPressed: {
    opacity: 0.85,
  },
  analyzeBtnText: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textOnAccent,
  },
  samplesCard: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  sectionTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  helperText: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  samplesList: {
    gap: tokens.spacing.sm,
  },
  sampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing.sm,
    padding: tokens.spacing.md,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    backgroundColor: tokens.colors.background,
  },
  sampleRowPressed: {
    backgroundColor: tokens.colors.surfaceMuted,
  },
  sampleBody: {
    flex: 1,
    gap: 2,
  },
  sampleLabel: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  sampleUrl: {
    ...tokens.typography.micro,
    color: tokens.colors.textMuted,
  },
  sampleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  sampleBadgeText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
});
