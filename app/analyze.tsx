import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useReelsStore } from '@/context/ReelsContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CircleButton } from '@/components/ui/Buttons';
import {
  createFallbackReel,
  PipelineStep,
  processReelUrl,
  validateReelUrl,
} from '@/services/reelPipeline';
import { tokens } from '@/theme/tokens';
import { CATEGORY_LABELS, ReelCategory, ReelPlatform } from '@/types/reel';

const PIPELINE_STEPS: { key: PipelineStep; label: string; detail: string }[] = [
  {
    key: 'oriane',
    label: 'Fetching from Oriane',
    detail: 'Caption, transcript, on-screen text, comments & frames',
  },
  {
    key: 'classify',
    label: 'Classifying reel',
    detail: 'Sorting into Recipes, Courses, Places, Itineraries, Inspiration or Other',
  },
  {
    key: 'enrich',
    label: 'Enriching with live data',
    detail: 'Google Places photos, amenities, menu highlights & AED estimates',
  },
];

const CATEGORIES: ReelCategory[] = [
  'place',
  'recipe',
  'course',
  'resource',
  'itinerary',
  'inspiration',
  'other',
];

function stepIndex(step: PipelineStep): number {
  if (step === 'oriane') return 0;
  if (step === 'classify') return 1;
  if (step === 'enrich') return 2;
  return 3;
}

type AnalyzeState =
  | { kind: 'processing'; step: PipelineStep }
  | { kind: 'not_indexed'; url: string; platform: ReelPlatform; detail?: string }
  | { kind: 'error'; message: string };

export default function AnalyzeReelScreen() {
  const params = useLocalSearchParams<{ url?: string; platform?: string }>();
  const router = useRouter();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const { addReel } = useReelsStore();

  const rawUrl = typeof params.url === 'string' ? params.url : '';
  const [state, setState] = useState<AnalyzeState>({
    kind: 'processing',
    step: 'oriane',
  });
  const [fallbackCategory, setFallbackCategory] =
    useState<ReelCategory>('inspiration');
  const [fallbackTitle, setFallbackTitle] = useState('');
  const [fallbackNotes, setFallbackNotes] = useState('');
  const startedRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const runAnalysis = useCallback(async () => {
    const check = validateReelUrl(rawUrl);
    if (!check.valid) {
      if (isMountedRef.current) {
        setState({ kind: 'error', message: check.error });
      }
      return;
    }

    setState({ kind: 'processing', step: 'oriane' });
    const result = await processReelUrl(check.url, check.platform, (step) => {
      if (isMountedRef.current) {
        setState({ kind: 'processing', step });
      }
    });

    if (!isMountedRef.current) return;

    if (result.ok) {
      addReel(result.reel);
      router.replace({
        pathname: '/reel/[id]',
        params: { id: result.reel.id, fresh: '1' },
      });
    } else if (result.reason === 'error') {
      setState({
        kind: 'error',
        message: result.message ?? 'Could not analyze this reel right now.',
      });
    } else {
      setFallbackTitle('');
      setFallbackNotes('');
      setFallbackCategory('other');
      setState({
        kind: 'not_indexed',
        url: result.url,
        platform: result.platform,
        detail: result.message,
      });
    }
  }, [addReel, rawUrl, router]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    runAnalysis();
  }, [runAnalysis]);

  const handleSaveFallback = () => {
    if (state.kind !== 'not_indexed') return;
    const item = createFallbackReel({
      url: state.url,
      platform: state.platform,
      category: fallbackCategory,
      title: fallbackTitle,
      notes: fallbackNotes,
    });
    addReel(item);
    router.replace({
      pathname: '/reel/[id]',
      params: { id: item.id, fresh: '1' },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <CircleButton icon="back" accessibilityLabel="Go back" onPress={goBack} />
      </View>
      <Stack.Screen
        options={{
          headerTitle:
            state.kind === 'processing'
              ? 'Analyzing Reel'
              : state.kind === 'not_indexed'
                ? 'Save Manually'
                : 'Analysis Error',
        }}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {state.kind === 'processing' ? (
          <View style={styles.thinkingCard}>
            <View style={styles.spinnerBadge}>
              <ActivityIndicator size="large" color={tokens.colors.accent} />
            </View>
            <Text style={styles.thinkingTitle}>Thinking & Analyzing…</Text>
            <Text style={styles.thinkingUrl} numberOfLines={2}>
              {rawUrl}
            </Text>
            <Pressable style={styles.secondaryBtn} onPress={goBack} accessibilityRole="button">
              <Text style={styles.secondaryBtnText}>Cancel</Text>
            </Pressable>

            <View style={styles.stepList}>
              {PIPELINE_STEPS.map((s, idx) => {
                const current = stepIndex(state.step);
                const done = idx < current;
                const active = idx === current;
                return (
                  <View
                    key={s.key}
                    style={[
                      styles.stepRow,
                      active && styles.stepRowActive,
                    ]}
                  >
                    <View style={styles.stepIconWrap}>
                      {done ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color={tokens.colors.success}
                        />
                      ) : active ? (
                        <ActivityIndicator
                          size="small"
                          color={tokens.colors.accent}
                        />
                      ) : (
                        <Ionicons
                          name="ellipse-outline"
                          size={18}
                          color={tokens.colors.textMuted}
                        />
                      )}
                    </View>
                    <View style={styles.stepBody}>
                      <Text
                        style={[
                          styles.stepLabel,
                          (done || active) && styles.stepLabelActive,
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

        {state.kind === 'error' ? (
          <View style={styles.card}>
            <Ionicons
              name="alert-circle-outline"
              size={32}
              color={tokens.colors.danger}
            />
            <Text style={styles.cardTitle}>Could not analyze reel</Text>
            <Text style={styles.bodyText}>{state.message}</Text>
            <View style={styles.actionRow}>
              <Pressable
                style={styles.primaryBtn}
                onPress={() => {
                  runAnalysis();
                }}
              >
                <Text style={styles.primaryBtnText}>Try Again</Text>
              </Pressable>
              <Pressable
                style={styles.secondaryBtn}
                onPress={goBack}
              >
                <Text style={styles.secondaryBtnText}>Go back</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {state.kind === 'not_indexed' ? (
          <View style={styles.card}>
            <View style={styles.fallbackBadge}>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color={tokens.colors.textPrimary}
              />
              <Text style={styles.fallbackBadgeText}>
                Not in Oriane index yet
              </Text>
            </View>
            <Text style={styles.cardTitle}>Quick Manual Save</Text>
            <Text style={styles.bodyText}>
              Pick a folder and add a quick note so this reel still lives in
              your Vault.
            </Text>

            <Text style={styles.fieldLabel}>Folder</Text>
            <View style={styles.categoryWrap}>
              {CATEGORIES.map((cat) => {
                const selected = fallbackCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    style={[
                      styles.catChip,
                      selected && styles.catChipSelected,
                    ]}
                    onPress={() => setFallbackCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        selected && styles.catChipTextSelected,
                      ]}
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
              placeholder="e.g. Morning 5K mindset quote"
              placeholderTextColor={tokens.colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Notes</Text>
            <TextInput
              value={fallbackNotes}
              onChangeText={setFallbackNotes}
              placeholder="Key takeaway, quote, place name, or dish..."
              placeholderTextColor={tokens.colors.textMuted}
              style={[styles.input, styles.textArea]}
              multiline
            />

            <Pressable style={styles.primaryBtn} onPress={handleSaveFallback}>
              <Text style={styles.primaryBtnText}>Save to Vault</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.bg,
  },
  topBar: {
    paddingHorizontal: tokens.spacing.lg,
    paddingTop: tokens.spacing.sm,
  },
  scrollContent: {
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  thinkingCard: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.xl,
    alignItems: 'center',
    gap: tokens.spacing.md,
  },
  spinnerBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: tokens.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thinkingTitle: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
    textAlign: 'center',
  },
  thinkingUrl: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
    textAlign: 'center',
  },
  stepList: {
    width: '100%',
    gap: tokens.spacing.sm,
    marginTop: tokens.spacing.sm,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: tokens.spacing.md,
    padding: tokens.spacing.md,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    backgroundColor: tokens.colors.background,
  },
  stepRowActive: {
    borderColor: tokens.colors.accent,
    backgroundColor: tokens.colors.surface,
  },
  stepIconWrap: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepBody: {
    flex: 1,
    gap: 2,
  },
  stepLabel: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textMuted,
  },
  stepLabelActive: {
    color: tokens.colors.textPrimary,
  },
  stepDetail: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.md,
  },
  cardTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  bodyText: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
  },
  fallbackBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  fallbackBadgeText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
  },
  fieldLabel: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
    fontWeight: '600',
  },
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.xs,
  },
  catChip: {
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 7,
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    backgroundColor: tokens.colors.surface,
  },
  catChipSelected: {
    backgroundColor: tokens.colors.accent,
    borderColor: tokens.colors.accent,
  },
  catChipText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  catChipTextSelected: {
    color: tokens.colors.textOnAccent,
  },
  input: {
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 10,
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    backgroundColor: tokens.colors.background,
  },
  textArea: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  actionRow: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
  },
  primaryBtn: {
    backgroundColor: tokens.colors.accent,
    paddingHorizontal: tokens.spacing.lg,
    paddingVertical: 12,
    borderRadius: tokens.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textOnAccent,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    paddingHorizontal: tokens.spacing.lg,
    paddingVertical: 12,
    borderRadius: tokens.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
  },
});
