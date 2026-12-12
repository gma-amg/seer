import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { OrianeDataPreview } from '@/components/OrianeDataPreview';
import { SaveCard } from '@/components/SaveCard';
import { PressScale, PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { Chip } from '@/components/ui/Chip';
import { EyeE } from '@/components/ui/EyeE';
import { HandNote } from '@/components/ui/HandNote';
import { Icon } from '@/components/ui/Icon';
import { RisoArt, RisoTile } from '@/components/ui/Riso';
import { SaveBar } from '@/components/ui/SaveBar';
import { Tag } from '@/components/ui/Tag';
import { useReelsStore } from '@/context/ReelsContext';
import {
  createFallbackReel,
  detectPlatform,
  PipelineStep,
  processReelUrl,
  SAMPLE_DEMO_URLS,
  validateReelUrl,
} from '@/services/reelPipeline';
import { COLLECTION_META, COLLECTION_ORDER } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import { ReelCategory, ReelItem, ReelPlatform } from '@/types/reel';
import { platformLabel } from '@/utils/format';

type ScreenMode =
  | { kind: 'paste' }
  | { kind: 'reading'; step: PipelineStep; url: string }
  | { kind: 'ready'; reel: ReelItem }
  | { kind: 'needs_input'; url: string; platform: ReelPlatform }
  | { kind: 'failed'; url: string; message: string };

function sampleArt(badge: string): RisoArt | 'pending' {
  if (/place/i.test(badge)) return 'coffee';
  if (/food/i.test(badge)) return 'pasta';
  if (/trip/i.test(badge)) return 'torii';
  if (/ocr/i.test(badge)) return 'plant';
  return 'pending';
}

const READING_STEPS: { key: PipelineStep; label: string }[] = [
  { key: 'oriane', label: 'Watching the video' },
  { key: 'classify', label: 'Working out what it is' },
  { key: 'enrich', label: 'Adding prices & map pins' },
];

function stepIndex(step: PipelineStep): number {
  if (step === 'oriane') return 0;
  if (step === 'classify') return 1;
  if (step === 'enrich') return 2;
  return 3;
}

const OPEN_LABEL: Record<ReelCategory, string> = {
  recipe: 'Open recipe',
  place: 'Open place',
  itinerary: 'Open trip',
  course: 'Open course',
};

export default function SaveScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ url?: string }>();
  const { addReel } = useReelsStore();
  const { width: windowWidth } = useWindowDimensions();

  const [url, setUrl] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [mode, setMode] = useState<ScreenMode>({ kind: 'paste' });
  const [suggested, setSuggested] = useState<ReelCategory | null>(null);

  const [fallbackCategory, setFallbackCategory] = useState<ReelCategory>('place');
  const [fallbackTitle, setFallbackTitle] = useState('');
  const [fallbackNotes, setFallbackNotes] = useState('');

  const cardWidth = Math.min(windowWidth, tokens.layout.mobileFrameWidth) - tokens.screenMargin * 2 - 40;
  const detectedPlatform = useMemo(() => detectPlatform(url), [url]);

  const handleAnalyze = useCallback(
    async (candidate: string) => {
      const check = validateReelUrl(candidate);
      if (!check.valid) {
        setValidationError(check.error);
        return;
      }
      setValidationError(null);
      setMode({ kind: 'reading', step: 'oriane', url: check.url });

      const result = await processReelUrl(check.url, check.platform, (step) => {
        setMode({ kind: 'reading', step, url: check.url });
      });

      if (result.ok) {
        addReel(result.reel);
        setSuggested(result.reel.category);
        setMode({ kind: 'ready', reel: result.reel });
        setUrl('');
      } else if (result.reason === 'error') {
        setMode({
          kind: 'failed',
          url: result.url,
          message: result.message ?? 'Seer could not read that link.',
        });
      } else {
        setFallbackTitle('');
        setFallbackNotes('');
        setFallbackCategory('place');
        setMode({ kind: 'needs_input', url: result.url, platform: result.platform });
      }
    },
    [addReel],
  );

  useEffect(() => {
    if (typeof params.url === 'string' && params.url.length > 0) {
      const incoming = params.url;
      router.setParams({ url: undefined });
      setUrl(incoming);
      handleAnalyze(incoming);
    }
  }, [params.url, router, handleAnalyze]);

  const handleSaveFallback = () => {
    if (mode.kind !== 'needs_input') return;
    const item = createFallbackReel({
      url: mode.url,
      platform: mode.platform,
      category: fallbackCategory,
      title: fallbackTitle,
      notes: fallbackNotes,
    });
    addReel(item);
    setSuggested(item.category);
    setMode({ kind: 'ready', reel: item });
    setUrl('');
  };

  const reset = () => {
    setMode({ kind: 'paste' });
    setValidationError(null);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.sheet}>
        <View style={styles.grabber} />
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {mode.kind === 'paste' ? (
            <View style={styles.block}>
              <Text style={styles.title} accessibilityRole="header">
                Save something
              </Text>
              <SaveBar
                value={url}
                onChangeText={(text) => {
                  setUrl(text);
                  if (validationError) setValidationError(null);
                }}
                onSubmit={() => handleAnalyze(url)}
                autoFocus={false}
              />
              {detectedPlatform ? (
                <Tag label={`Looks like ${platformLabel(detectedPlatform)}`} />
              ) : null}
              {validationError ? <Text style={styles.error}>{validationError}</Text> : null}

              <View style={styles.samples}>
                <Text style={styles.label}>Or try one of these</Text>
                {SAMPLE_DEMO_URLS.map((sample) => (
                  <PressScale
                    key={sample.url}
                    onPress={() => {
                      setUrl(sample.url);
                      handleAnalyze(sample.url);
                    }}
                    style={styles.sampleRow}
                    accessibilityRole="button"
                    accessibilityLabel={`Try ${sample.label}`}
                  >
                    <View style={styles.sampleArt}>
                      <RisoTile art={sampleArt(sample.badge)} width={44} height={44} />
                    </View>
                    <View style={styles.sampleCopy}>
                      <Text style={styles.sampleTitle}>{sample.label}</Text>
                      <Text style={styles.sampleUrl} numberOfLines={1}>
                        {sample.url}
                      </Text>
                    </View>
                    <Tag label={sample.badge} />
                  </PressScale>
                ))}
              </View>
            </View>
          ) : null}

          {mode.kind === 'reading' ? (
            <View style={[styles.block, styles.centered]}>
              <View style={styles.linkThumb}>
                <Icon name="external" size={16} color={tokens.colors.muted} />
                <Text style={styles.linkText} numberOfLines={1}>
                  {mode.url.replace(/^https?:\/\/(www\.)?/, '')}
                </Text>
              </View>
              <EyeE size={72} motion="scan" />
              <Text style={styles.readingTitle}>Seer is reading your save…</Text>
              <View style={styles.steps}>
                {READING_STEPS.map((s, idx) => {
                  const current = stepIndex(mode.step);
                  const done = idx < current;
                  const active = idx === current;
                  return (
                    <View key={s.key} style={[styles.stepRow, !done && !active && styles.stepPending]}>
                      <View style={[styles.stepCheck, done && styles.stepCheckDone]}>
                        {done ? <Icon name="check" size={13} color={tokens.colors.white} strokeWidth={2} /> : null}
                      </View>
                      <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>{s.label}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : null}

          {mode.kind === 'ready' ? (
            <View style={[styles.block, styles.centered]}>
              <View style={styles.readyHead}>
                <EyeE size={56} motion="wink" />
                <HandNote text="got it!" size={30} style={styles.gotIt} />
              </View>
              <SaveCard
                reel={mode.reel}
                width={cardWidth}
                onPress={(reel) => router.push(`/reel/${reel.id}`)}
              />
              <View style={styles.suggestRow}>
                <Text style={styles.label}>Saving to</Text>
                <View style={styles.suggestChips}>
                  {COLLECTION_ORDER.map((category) => (
                    <Chip
                      key={category}
                      label={COLLECTION_META[category].title}
                      active={(suggested ?? mode.reel.category) === category}
                      onPress={() => setSuggested(category)}
                    />
                  ))}
                </View>
              </View>
              <View style={styles.actions}>
                <PrimaryButton
                  label={OPEN_LABEL[mode.reel.category]}
                  onPress={() => router.push(`/reel/${mode.reel.id}`)}
                  style={styles.flex}
                />
                <SecondaryButton label="Done" onPress={reset} />
              </View>
              {mode.reel.orianeData ? (
                <View style={styles.fullWidth}>
                  <OrianeDataPreview data={mode.reel.orianeData} creatorHandle={mode.reel.creatorHandle} />
                </View>
              ) : null}
            </View>
          ) : null}

          {mode.kind === 'needs_input' ? (
            <View style={styles.block}>
              <EyeE size={56} motion="glance" />
              <Text style={styles.title}>Help Seer out?</Text>
              <Text style={styles.body}>
                This one isn&apos;t readable yet. Pick a collection and add a quick note so it&apos;s still saved.
              </Text>
              <Text style={styles.label}>Collection</Text>
              <View style={styles.suggestChips}>
                {COLLECTION_ORDER.map((category) => (
                  <Chip
                    key={category}
                    label={COLLECTION_META[category].title}
                    active={fallbackCategory === category}
                    onPress={() => setFallbackCategory(category)}
                  />
                ))}
              </View>
              <Text style={styles.label}>Title</Text>
              <TextInput
                value={fallbackTitle}
                onChangeText={setFallbackTitle}
                placeholder="e.g. New ramen spot in DIFC"
                placeholderTextColor={tokens.colors.placeholder}
                style={styles.field}
              />
              <Text style={styles.label}>Note (optional)</Text>
              <TextInput
                value={fallbackNotes}
                onChangeText={setFallbackNotes}
                placeholder="A dish, a takeaway, a reminder…"
                placeholderTextColor={tokens.colors.placeholder}
                style={[styles.field, styles.textArea]}
                multiline
              />
              <View style={styles.actions}>
                <PrimaryButton label="Add manually" onPress={handleSaveFallback} style={styles.flex} />
                <SecondaryButton label="Cancel" onPress={reset} />
              </View>
            </View>
          ) : null}

          {mode.kind === 'failed' ? (
            <View style={[styles.block, styles.centered]}>
              <EyeE size={64} motion="glance" />
              <Text style={[styles.title, styles.textCenter]}>Something went sideways.</Text>
              <Text style={[styles.body, styles.textCenter]}>{mode.message}</Text>
              <View style={styles.actions}>
                <PrimaryButton label="Try again" onPress={() => handleAnalyze(mode.url)} style={styles.flex} />
                <SecondaryButton
                  label="Add manually"
                  onPress={() => {
                    const platform = detectPlatform(mode.url) ?? 'instagram';
                    setMode({ kind: 'needs_input', url: mode.url, platform });
                  }}
                />
              </View>
            </View>
          ) : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.surface2,
  },
  sheet: {
    flex: 1,
    marginTop: 18,
    backgroundColor: tokens.colors.surface1,
    borderTopLeftRadius: tokens.radius.lg,
    borderTopRightRadius: tokens.radius.lg,
    borderTopWidth: 1,
    borderColor: tokens.colors.hairline,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: tokens.colors.hairline,
    marginTop: 10,
  },
  content: {
    paddingHorizontal: tokens.screenMargin,
    paddingTop: 22,
    paddingBottom: tokens.layout.navClearance,
  },
  block: {
    gap: 16,
  },
  centered: {
    alignItems: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  title: {
    ...tokens.typography.section,
    color: tokens.colors.ink,
  },
  textCenter: {
    textAlign: 'center',
  },
  body: {
    ...tokens.typography.small,
    color: tokens.colors.muted,
  },
  label: {
    ...tokens.typography.captionMedium,
    color: tokens.colors.muted,
  },
  error: {
    ...tokens.typography.helper,
    color: tokens.colors.tomato,
    marginLeft: 20,
  },
  samples: {
    marginTop: 12,
    gap: 10,
  },
  sampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: tokens.radius.card,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface1,
  },
  sampleArt: {
    width: 44,
    height: 44,
    borderRadius: 8,
    overflow: 'hidden',
  },
  sampleCopy: {
    flex: 1,
    gap: 2,
  },
  sampleTitle: {
    ...tokens.typography.cardTitle,
    color: tokens.colors.ink,
  },
  sampleUrl: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
  linkThumb: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.colors.surface2,
  },
  linkText: {
    flex: 1,
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
  readingTitle: {
    ...tokens.typography.title,
    color: tokens.colors.ink,
  },
  steps: {
    alignSelf: 'stretch',
    gap: 12,
    paddingHorizontal: 24,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepPending: {
    opacity: 0.4,
  },
  stepCheck: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.pill,
    borderWidth: 1.4,
    borderColor: tokens.colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCheckDone: {
    backgroundColor: tokens.colors.ink,
  },
  stepLabel: {
    ...tokens.typography.small,
    color: tokens.colors.muted,
  },
  stepLabelActive: {
    color: tokens.colors.ink,
  },
  readyHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  gotIt: {
    transform: [{ rotate: '-6deg' }],
  },
  suggestRow: {
    alignSelf: 'stretch',
    gap: 8,
  },
  suggestChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actions: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  flex: {
    flex: 1,
  },
  field: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.surface1,
    ...tokens.typography.body,
    color: tokens.colors.ink,
  },
  textArea: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
});
