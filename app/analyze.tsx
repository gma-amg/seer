import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { kit } from '@/components/details/Kit';
import { CircleButton, PressScale, PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { Chip } from '@/components/ui/Chip';
import { EyeE } from '@/components/ui/EyeE';
import { Icon } from '@/components/ui/Icon';
import { Tag } from '@/components/ui/Tag';
import { useReelsStore } from '@/context/ReelsContext';
import {
  createFallbackReel,
  PipelineStep,
  processReelUrl,
  validateReelUrl,
} from '@/services/reelPipeline';
import { COLLECTION_META } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { ReelCategory, ReelPlatform } from '@/types/reel';

const PIPELINE_STEPS: { key: PipelineStep; label: string; detail: string }[] = [
  {
    key: 'oriane',
    label: 'Watching the reel',
    detail: 'Caption, transcript, on-screen text, comments & frames',
  },
  {
    key: 'classify',
    label: 'Working out what it is',
    detail: 'Sorting into Recipes, Courses, Places, Itineraries, Inspiration or Other',
  },
  {
    key: 'enrich',
    label: 'Adding the useful bits',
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
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.topBar}>
        <CircleButton icon="back" accessibilityLabel="Go back" onPress={goBack} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {state.kind === 'processing' ? (
          <View>
            <View style={styles.eyeWrap}>
              <EyeE size={88} motion="scan" />
            </View>
            <Tag label="READING…" variant="reading" style={styles.centerTag} />
            <Text style={styles.title}>Seer is reading your link</Text>
            <Text style={styles.url} numberOfLines={2}>
              {rawUrl}
            </Text>

            <View style={[kit.card, styles.steps]}>
              {PIPELINE_STEPS.map((s, idx) => {
                const current = stepIndex(state.step);
                const done = idx < current;
                const active = idx === current;
                return (
                  <View key={s.key} style={[styles.stepRow, idx > 0 && kit.hairlineTop]}>
                    {done ? (
                      <View style={styles.tick}>
                        <Icon name="check" size={12} color={tokens.colors.white} strokeWidth={2} />
                      </View>
                    ) : active ? (
                      <View style={styles.ring}>
                        <View style={styles.ringDot} />
                      </View>
                    ) : (
                      <View style={styles.pending} />
                    )}
                    <View style={kit.flex}>
                      <Text style={[styles.stepLabel, active && styles.stepLabelActive, !done && !active && kit.muted]}>
                        {s.label}
                      </Text>
                      <Text style={kit.caption}>{s.detail}</Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <SecondaryButton label="Cancel" icon="close" onPress={goBack} style={styles.cancel} />
          </View>
        ) : null}

        {state.kind === 'error' ? (
          <View>
            <View style={styles.eyeWrap}>
              <EyeE size={72} motion="blink" />
            </View>
            <Text style={styles.title}>Couldn't read that one</Text>
            <Text style={styles.message}>{state.message}</Text>
            <View style={styles.actions}>
              <PressScale style={kit.inkButton} onPress={() => runAnalysis()} accessibilityRole="button">
                <Text style={kit.inkButtonText}>Try again</Text>
              </PressScale>
              <SecondaryButton label="Go back" icon="back" onPress={goBack} />
            </View>
          </View>
        ) : null}

        {state.kind === 'not_indexed' ? (
          <View>
            <Tag label="Needs your input" variant="reading" size="md" />
            <Text style={[styles.title, styles.left]}>Help me out?</Text>
            <Text style={[styles.message, styles.left]}>
              Seer couldn't watch this one yet. Give it a title and a folder and it still lands in your scrapbook.
            </Text>

            <Text style={styles.label}>Folder</Text>
            <View style={styles.chips}>
              {CATEGORIES.map((cat) => (
                <Chip
                  key={cat}
                  label={COLLECTION_META[cat].tag}
                  active={fallbackCategory === cat}
                  onPress={() => setFallbackCategory(cat)}
                />
              ))}
            </View>

            <Text style={styles.label}>Title</Text>
            <TextInput
              value={fallbackTitle}
              onChangeText={setFallbackTitle}
              placeholder="e.g. Green beans with chilli oil"
              placeholderTextColor={tokens.colors.placeholder}
              style={kit.input}
              accessibilityLabel="Title"
            />

            <Text style={styles.label}>Notes</Text>
            <TextInput
              value={fallbackNotes}
              onChangeText={setFallbackNotes}
              placeholder="A quote, a place name, a dish…"
              placeholderTextColor={tokens.colors.placeholder}
              style={[kit.input, styles.textArea]}
              multiline
              accessibilityLabel="Notes"
            />

            <PrimaryButton label="Save it" icon="check" onPress={handleSaveFallback} style={styles.save} />
            <SecondaryButton label="Cancel" icon="close" onPress={goBack} style={styles.cancelSmall} />
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.bg },
  topBar: { paddingHorizontal: 20, paddingTop: 8 },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 60 },
  eyeWrap: { alignItems: 'center', marginTop: 12, marginBottom: 16 },
  centerTag: { alignSelf: 'center' },
  title: { ...tokens.typography.displayL, color: tokens.colors.ink, textAlign: 'center', marginTop: 12 },
  left: { textAlign: 'left' },
  url: { ...tokens.typography.helper, color: tokens.colors.muted, textAlign: 'center', marginTop: 6 },
  message: { ...tokens.typography.body, color: tokens.colors.muted, textAlign: 'center', marginTop: 8 },
  steps: { marginTop: 24 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  tick: { width: 22, height: 22, borderRadius: 999, backgroundColor: tokens.colors.sage, alignItems: 'center', justifyContent: 'center' },
  ring: { width: 22, height: 22, borderRadius: 999, borderWidth: 2, borderColor: tokens.colors.ink, alignItems: 'center', justifyContent: 'center' },
  ringDot: { width: 8, height: 8, borderRadius: 999, backgroundColor: tokens.colors.ink },
  pending: { width: 22, height: 22, borderRadius: 999, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#CFC8BE' },
  stepLabel: { fontFamily: tokens.fonts.ui, fontSize: 15, lineHeight: 20, color: tokens.colors.ink },
  stepLabelActive: { fontFamily: tokens.fonts.uiMedium },
  cancel: { marginTop: 24, alignSelf: 'center' },
  actions: { gap: 12, marginTop: 28 },
  label: { ...tokens.typography.captionMedium, color: tokens.colors.muted, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 22, marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  textArea: { minHeight: 96, textAlignVertical: 'top' },
  save: { marginTop: 28 },
  cancelSmall: { marginTop: 12 },
});
