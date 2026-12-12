import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import { OrianeDataPreview } from '@/components/OrianeDataPreview';
import { ReelCard } from '@/components/ReelCard';
import { useReelsStore } from '@/context/ReelsContext';
import {
  createFallbackReel,
  detectPlatform,
  PipelineStep,
  processReelUrl,
  SAMPLE_DEMO_URLS,
  validateReelUrl,
} from '@/services/reelPipeline';
import { tokens } from '@/theme/tokens';
import {
  CATEGORY_LABELS,
  ReelCategory,
  ReelItem,
  ReelPlatform,
} from '@/types/reel';

type ScreenMode =
  | { kind: 'idle' }
  | { kind: 'processing'; step: PipelineStep }
  | { kind: 'success'; reel: ReelItem }
  | { kind: 'not_indexed'; url: string; platform: ReelPlatform };

const PIPELINE_STEPS: { key: PipelineStep; label: string; detail: string }[] = [
  {
    key: 'oriane',
    label: 'Fetching from Oriane',
    detail: 'Transcript, on-screen text, caption & frames',
  },
  {
    key: 'classify',
    label: 'Classifying reel',
    detail: 'Sorting into Recipe, Courses, Place, or Itinerary',
  },
  {
    key: 'enrich',
    label: 'Adding UAE (AED) layer',
    detail: 'Prices, links, map pins & structured notes',
  },
];

const CATEGORIES: ReelCategory[] = ['recipe', 'course', 'place', 'itinerary'];

function stepIndex(step: PipelineStep): number {
  if (step === 'oriane') return 0;
  if (step === 'classify') return 1;
  if (step === 'enrich') return 2;
  return 3;
}

export default function AddReelScreen() {
  const router = useRouter();
  const { addReel } = useReelsStore();

  const [url, setUrl] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [mode, setMode] = useState<ScreenMode>({ kind: 'idle' });

  // Fallback form state (when a reel isn't in Oriane's index yet)
  const [fallbackCategory, setFallbackCategory] =
    useState<ReelCategory>('place');
  const [fallbackTitle, setFallbackTitle] = useState('');
  const [fallbackNotes, setFallbackNotes] = useState('');

  const detectedPlatform = useMemo(() => detectPlatform(url), [url]);

  const handleAnalyze = async (overrideUrl?: string) => {
    const candidate = overrideUrl ?? url;
    const check = validateReelUrl(candidate);
    if (!check.valid) {
      setValidationError(check.error);
      return;
    }

    setValidationError(null);
    setMode({ kind: 'processing', step: 'oriane' });

    const result = await processReelUrl(check.url, check.platform, (step) => {
      setMode({ kind: 'processing', step });
    });

    if (result.ok) {
      addReel(result.reel);
      setMode({ kind: 'success', reel: result.reel });
      setUrl('');
    } else if (result.reason === 'error') {
      setValidationError(result.message ?? 'Oriane API request failed.');
      setMode({ kind: 'idle' });
    } else {
      setFallbackTitle('');
      setFallbackNotes('');
      setFallbackCategory('place');
      setMode({
        kind: 'not_indexed',
        url: result.url,
        platform: result.platform,
      });
    }
  };

  const handleSaveFallback = () => {
    if (mode.kind !== 'not_indexed') return;
    const item = createFallbackReel({
      url: mode.url,
      platform: mode.platform,
      category: fallbackCategory,
      title: fallbackTitle,
      notes: fallbackNotes,
    });
    addReel(item);
    setMode({ kind: 'success', reel: item });
    setUrl('');
  };

  const resetScreen = () => {
    setMode({ kind: 'idle' });
    setValidationError(null);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Add Reel</Text>
        <Text style={styles.headerSubtitle}>
          Paste an Instagram or TikTok link to extract & sort
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.labelRow}>
            <Text style={styles.fieldLabel}>Reel URL</Text>
            {detectedPlatform ? (
              <View style={styles.platformBadge}>
                <Text style={styles.platformBadgeText}>
                  {detectedPlatform === 'instagram' ? 'Instagram' : 'TikTok'}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.inputRow}>
            <TextInput
              value={url}
              onChangeText={(text) => {
                setUrl(text);
                if (validationError) setValidationError(null);
                if (mode.kind === 'not_indexed') setMode({ kind: 'idle' });
              }}
              placeholder="https://www.instagram.com/reel/..."
              placeholderTextColor={tokens.colors.textMuted}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              editable={mode.kind !== 'processing'}
            />
            {url.length > 0 && mode.kind !== 'processing' ? (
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
            onPress={() => handleAnalyze()}
            disabled={mode.kind === 'processing'}
            style={({ pressed }) => [
              styles.primaryButton,
              mode.kind === 'processing' && styles.primaryButtonDisabled,
              pressed && styles.buttonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Analyze Reel"
          >
            <Text style={styles.primaryButtonText}>
              {mode.kind === 'processing' ? 'Processing...' : 'Analyze Reel'}
            </Text>
          </Pressable>
        </View>

        {mode.kind === 'processing' ? (
          <View style={styles.card}>
            <Text style={styles.sectionHeading}>Processing pipeline</Text>
            <View style={styles.stepsList}>
              {PIPELINE_STEPS.map((s, idx) => {
                const currentIdx = stepIndex(mode.step);
                const isDone = idx < currentIdx;
                const isActive = idx === currentIdx;
                return (
                  <View key={s.key} style={styles.stepRow}>
                    <View style={styles.stepIconWrap}>
                      {isDone ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={18}
                          color={tokens.colors.success}
                        />
                      ) : isActive ? (
                        <ActivityIndicator
                          size="small"
                          color={tokens.colors.accent}
                        />
                      ) : (
                        <View style={styles.stepDot} />
                      )}
                    </View>
                    <View style={styles.stepCopy}>
                      <Text
                        style={[
                          styles.stepTitle,
                          isActive && styles.stepTitleActive,
                        ]}
                      >
                        {s.label}
                      </Text>
                      <Text style={styles.stepDetail}>{s.detail}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {mode.kind === 'not_indexed' ? (
          <View style={styles.card}>
            <View style={styles.fallbackBanner}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color={tokens.colors.textPrimary}
              />
              <Text style={styles.fallbackBannerText}>
                Not in Oriane&apos;s index yet. Pick a folder and add a quick
                note so you can still save it.
              </Text>
            </View>

            <Text style={styles.fieldLabel}>Folder</Text>
            <View style={styles.categoryPickerRow}>
              {CATEGORIES.map((cat) => {
                const active = fallbackCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setFallbackCategory(cat)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {CATEGORY_LABELS[cat]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Title</Text>
            <TextInput
              value={fallbackTitle}
              onChangeText={setFallbackTitle}
              placeholder="e.g. New ramen spot in DIFC"
              placeholderTextColor={tokens.colors.textMuted}
              style={styles.textField}
            />

            <Text style={styles.fieldLabel}>Notes (optional)</Text>
            <TextInput
              value={fallbackNotes}
              onChangeText={setFallbackNotes}
              placeholder="Key takeaway, dish, or reminder..."
              placeholderTextColor={tokens.colors.textMuted}
              style={[styles.textField, styles.textArea]}
              multiline
            />

            <View style={styles.actionRow}>
              <Pressable
                onPress={resetScreen}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveFallback}
                style={[styles.primaryButton, styles.flexButton]}
              >
                <Text style={styles.primaryButtonText}>Save to Vault</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {mode.kind === 'success' ? (
          <View style={styles.successBlock}>
            <View style={styles.successBanner}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={tokens.colors.success}
              />
              <Text style={styles.successBannerText}>
                Saved to {CATEGORY_LABELS[mode.reel.category]} folder
                {mode.reel.category === 'place' ||
                mode.reel.category === 'itinerary'
                  ? ' & pinned on Vault Map'
                  : ''}
              </Text>
            </View>

            <ReelCard
              reel={mode.reel}
              onPress={(item) => router.push(`/reel/${item.id}`)}
            />

            {mode.reel.orianeData ? (
              <OrianeDataPreview
                data={mode.reel.orianeData}
                creatorHandle={mode.reel.creatorHandle}
              />
            ) : null}

            <View style={styles.actionRow}>
              <Pressable
                onPress={resetScreen}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Add Another</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push(`/reel/${mode.reel.id}`)}
                style={[styles.primaryButton, styles.flexButton]}
              >
                <Text style={styles.primaryButtonText}>Open Card</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {mode.kind === 'idle' ? (
          <View style={styles.samplesSection}>
            <Text style={styles.sectionLabel}>Try a sample reel</Text>
            <View style={styles.samplesList}>
              {SAMPLE_DEMO_URLS.map((sample) => (
                <Pressable
                  key={sample.url}
                  onPress={() => {
                    setUrl(sample.url);
                    handleAnalyze(sample.url);
                  }}
                  style={({ pressed }) => [
                    styles.sampleRow,
                    pressed && styles.sampleRowPressed,
                  ]}
                  accessibilityRole="button"
                >
                  <View style={styles.sampleCopy}>
                    <Text style={styles.sampleTitle}>{sample.label}</Text>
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
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  header: {
    paddingHorizontal: tokens.spacing.lg,
    paddingTop: tokens.spacing.md,
    paddingBottom: tokens.spacing.md,
    backgroundColor: tokens.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border,
  },
  headerTitle: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
  },
  headerSubtitle: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
    marginTop: 2,
  },
  scrollContent: {
    padding: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xxl,
    gap: tokens.spacing.lg,
  },
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldLabel: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  platformBadge: {
    backgroundColor: tokens.colors.surfaceMuted,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 2,
    borderRadius: tokens.radius.pill,
  },
  platformBadgeText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md,
    height: 44,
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
  primaryButton: {
    backgroundColor: tokens.colors.accent,
    borderRadius: tokens.radius.md,
    paddingVertical: 12,
    paddingHorizontal: tokens.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  primaryButtonText: {
    ...tokens.typography.heading,
    fontSize: 14,
    color: tokens.colors.textOnAccent,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radius.md,
    paddingVertical: 12,
    paddingHorizontal: tokens.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
  },
  flexButton: {
    flex: 1,
  },
  sectionHeading: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  stepsList: {
    gap: tokens.spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: tokens.spacing.md,
  },
  stepIconWrap: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: tokens.radius.pill,
    borderWidth: 1.5,
    borderColor: tokens.colors.borderStrong,
  },
  stepCopy: {
    flex: 1,
    gap: 2,
  },
  stepTitle: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textSecondary,
  },
  stepTitleActive: {
    color: tokens.colors.textPrimary,
  },
  stepDetail: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
  },
  fallbackBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.surfaceMuted,
    padding: tokens.spacing.md,
    borderRadius: tokens.radius.md,
  },
  fallbackBannerText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
    flex: 1,
  },
  categoryPickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.sm,
  },
  chip: {
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 6,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surface,
  },
  chipActive: {
    backgroundColor: tokens.colors.accent,
    borderColor: tokens.colors.accent,
  },
  chipText: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  chipTextActive: {
    color: tokens.colors.textOnAccent,
  },
  textField: {
    backgroundColor: tokens.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
  },
  textArea: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  successBlock: {
    gap: tokens.spacing.md,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.successBg,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.md,
  },
  successBannerText: {
    ...tokens.typography.caption,
    color: tokens.colors.success,
    flex: 1,
  },
  samplesSection: {
    gap: tokens.spacing.sm,
  },
  sectionLabel: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  samplesList: {
    gap: tokens.spacing.sm,
  },
  sampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing.md,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.md,
  },
  sampleRowPressed: {
    backgroundColor: tokens.colors.surfaceMuted,
  },
  sampleCopy: {
    flex: 1,
    gap: 2,
  },
  sampleTitle: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  sampleUrl: {
    ...tokens.typography.micro,
    color: tokens.colors.textMuted,
  },
  sampleBadge: {
    backgroundColor: tokens.colors.surfaceMuted,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 4,
    borderRadius: tokens.radius.sm,
  },
  sampleBadgeText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
});
