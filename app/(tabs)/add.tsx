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
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { PrimaryButton } from '@/components/ui/Buttons';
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
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          eyebrow="Save a reel"
          title="Drop a link"
          caption="Paste any Instagram or TikTok reel. Seer analyzes it and turns it into an actionable card."
        />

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
                  color={tokens.colors.ink}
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
              color={tokens.colors.muted}
            />
            <TextInput
              value={url}
              onChangeText={(text) => {
                setUrl(text);
                if (validationError) setValidationError(null);
              }}
              placeholder="https://www.instagram.com/reel/..."
              placeholderTextColor={tokens.colors.placeholder}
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
                  color={tokens.colors.muted}
                />
              </Pressable>
            ) : null}
          </View>

          {validationError ? (
            <Text style={styles.errorText}>{validationError}</Text>
          ) : null}

          <PrimaryButton
            label="Analyze & Save Reel"
            onPress={() => handleAnalyze()}
          />
        </View>

        <View style={styles.samplesCard}>
          <Text style={styles.sectionTitle}>Try a live sample reel</Text>
          <Text style={styles.helperText}>
            Tap any sample to jump straight into the live Oriane + Groq AI +
            Google Places analysis flow.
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
    backgroundColor: tokens.colors.bg,
  },
  scrollContent: {
    paddingHorizontal: tokens.screenMargin,
    paddingTop: 12,
    gap: 20,
    paddingBottom: tokens.layout.navClearance,
  },
  inputCard: {
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: tokens.radius.card,
    padding: 18,
    gap: 14,
  },
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    ...tokens.typography.captionMedium,
    color: tokens.colors.ink,
  },
  platformBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surface2,
  },
  platformBadgeText: {
    ...tokens.typography.tag,
    color: tokens.colors.ink,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: tokens.radius.md,
    paddingHorizontal: 14,
    height: 48,
    backgroundColor: tokens.colors.bg,
  },
  input: {
    flex: 1,
    ...tokens.typography.small,
    color: tokens.colors.ink,
    paddingVertical: 0,
  },
  errorText: {
    ...tokens.typography.caption,
    color: tokens.colors.tomato,
  },
  samplesCard: {
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: tokens.radius.card,
    padding: 18,
    gap: 12,
  },
  sectionTitle: {
    ...tokens.typography.title,
    color: tokens.colors.ink,
  },
  helperText: {
    ...tokens.typography.helper,
    color: tokens.colors.muted,
  },
  samplesList: {
    gap: 10,
  },
  sampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 14,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.bg,
  },
  sampleRowPressed: {
    backgroundColor: tokens.colors.surface2,
  },
  sampleBody: {
    flex: 1,
    gap: 2,
  },
  sampleLabel: {
    ...tokens.typography.cardTitle,
    color: tokens.colors.ink,
  },
  sampleUrl: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
  sampleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surface2,
  },
  sampleBadgeText: {
    ...tokens.typography.tag,
    color: tokens.colors.ink,
  },
});
