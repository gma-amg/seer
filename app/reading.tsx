import React, { useEffect, useState } from 'react';
import { Animated, Image, Platform, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';
import { NIGHT, LineIcon, Skeleton } from '@/components/flow/FlowParts';
import { PressScale } from '@/components/ui/Buttons';
import { EyeE } from '@/components/ui/EyeE';
import { RisoArt, RisoTile } from '@/components/ui/Riso';
import { FloatLoop, Pulse, Sway, Twinkle, useArrive, useReduceMotion } from '@/components/ui/Motion';
import { readyReel, useSaveFlow } from '@/context/SaveFlowContext';
import { useReelsStore } from '@/context/ReelsContext';
import { COLLECTION_META, COLLECTION_ORDER } from '@/theme/categories';
import { tokens } from '@/theme/tokens';
import type { ReelCategory } from '@/types/reel';
import { artForReel } from '@/utils/saveArt';

const webOnly = (style: Record<string, unknown>) => (Platform.OS === 'web' ? (style as ViewStyle) : null);

const PCT = [6, 30, 57, 84, 100];
const LOOK: [number, number][] = [[0, 0], [-9, -1], [7, -2], [-5, 3], [9, 2], [0, -3]];
const WAVE = [6, 12, 18, 9, 20, 14, 7, 16, 22, 10, 5, 13, 19, 8, 15, 11];

type LookKey = ReelCategory | 'pending';

/** Art direction per kind of save (reference/reading-recipe.html, reading-trip.html); `pending` until Seer knows. */
const LOOKS: Record<LookKey, { glow: string; band: string; hit: StickerKey; ink: string }> = {
  pending: { glow: '#F5CE5A', band: '#ECE8E2', hit: 'pin', ink: tokens.colors.ink },
  recipe: { glow: '#F6A6B8', band: '#C9B8F0', hit: 'pot', ink: tokens.colors.tomato },
  itinerary: { glow: '#9CC7F0', band: '#9CC7F0', hit: 'plane', ink: tokens.colors.cobalt },
  place: { glow: '#CFE3C8', band: '#CFE3C8', hit: 'cup', ink: '#3E7A4E' },
  course: { glow: '#FBD3A5', band: '#FBD3A5', hit: 'book', ink: tokens.colors.cocoa },
  resource: { glow: '#C9B8F0', band: '#C9B8F0', hit: 'book', ink: tokens.colors.cobalt },
  inspiration: { glow: '#F6A6B8', band: '#F6A6B8', hit: 'pin', ink: tokens.colors.tomato },
  other: { glow: '#ECE8E2', band: '#ECE8E2', hit: 'pin', ink: tokens.colors.ink },
};

/** The scripted demo's cards, copied from the references. */
const SAMPLE_CARDS = {
  recipe: { back: 'torii' as RisoArt, backBg: '#F5CE5A', front: 'pasta' as RisoArt, frontBg: '#F6A6B8', quote: '“20 minutes, 4 things, no excuses.”' },
  trip: { back: 'pasta' as RisoArt, backBg: '#F6A6B8', front: 'torii' as RisoArt, frontBg: '#F5CE5A', quote: '“5 days in Tokyo on a budget”' },
};

type StickerKey = 'pot' | 'cup' | 'plane' | 'book' | 'pin';
const STICKERS: { key: StickerKey; left: number; top: number; size: number; bg: string; rotate: number; light: boolean; loop: number; paths: string[]; dot?: boolean }[] = [
  { key: 'pot', left: 34, top: 96, size: 52, bg: '#D8452B', rotate: -6, light: true, loop: 0, paths: ['M4 11h16v2a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z', 'M2 11h20', 'M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4'] },
  { key: 'cup', left: 304, top: 176, size: 46, bg: '#2F4DB0', rotate: 8, light: true, loop: 1, paths: ['M5 8h11v6a5 5 0 0 1-10 0z', 'M16 9h1.5a2.5 2.5 0 0 1 0 5H16', 'M9 3v2M12 3v2'] },
  { key: 'plane', left: 36, top: 262, size: 48, bg: '#F5CE5A', rotate: 4, light: false, loop: 2, paths: ['M3 11l18-7-7 18-3-8z'] },
  { key: 'book', left: 298, top: 282, size: 44, bg: '#A9D6DB', rotate: -8, light: false, loop: 3, paths: ['M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z', 'M4 21V5'] },
  { key: 'pin', left: 236, top: 6, size: 38, bg: '#6F9A6B', rotate: 6, light: true, loop: 1, paths: ['M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z'], dot: true },
];
const SPARKLE = 'M12 2 C 12.6 8, 16 11.4, 22 12 C 16 12.6, 12.6 16, 12 22 C 11.4 16, 8 12.6, 2 12 C 8 11.4, 11.4 8, 12 2 Z';
const TWINKLES = [
  { left: 306, top: 70, size: 22, slow: false },
  { left: 54, top: 300, size: 18, slow: true },
  { left: 292, top: 330, size: 16, slow: false },
  { left: 110, top: 40, size: 14, slow: true },
];

/** DESIGN.md 4.4 — Seer reading a save. Follows the save job in SaveFlowContext (real Oriane read, or the scripted demo for sample links). */
export default function ReadingScreen() {
  const router = useRouter();
  const reduce = useReduceMotion();
  const { openSave, job, cancelSave, retrySave, resolveManual, clearSave } = useSaveFlow();
  const { addReel } = useReelsStore();

  const leaving = React.useRef(false);
  useEffect(() => {
    if (!job && !leaving.current) router.replace('/');
  }, [job, router]);

  const reel = readyReel(job);
  const result = job?.done;
  const outcome = result?.outcome;
  const ready = outcome?.type === 'ready';
  const done = !!result;
  const sample = job?.sample;
  const lookKey: LookKey = outcome?.type === 'ready' ? outcome.category : sample ? (sample === 'trip' ? 'itinerary' : 'recipe') : 'pending';
  const look = LOOKS[lookKey];
  const labels = job?.labels ?? [];
  const completed = job?.completed ?? 0;
  const pct = ready ? 100 : PCT[Math.min(completed, PCT.length - 2)];
  const stepText = done ? result!.headline.replace(/^./, (c) => c.toUpperCase()) : labels[completed] ?? '';

  const cards = sample
    ? SAMPLE_CARDS[sample]
    : { back: 'pending' as const, backBg: look.glow, front: reel ? artForReel(reel) : ('pending' as const), frontBg: undefined, quote: '' };
  const thumb = reel?.orianeData?.thumbnailMediaUrl;
  const captionText = sample ? cards.quote : reel ? `“${(reel.orianeData?.caption || reel.title).slice(0, 60).trim()}”` : '';
  const seconds = reel?.orianeData?.durationSeconds;
  const duration = job?.preview.duration || (seconds ? `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}` : '');
  const source = job ? (duration ? `${job.preview.platform} · ${duration}` : job.preview.platform) : '';

  const [lookIndex, setLookIndex] = useState(0);
  useEffect(() => {
    if (done || reduce) return;
    const t = setInterval(() => setLookIndex((i) => (i + 1) % LOOK.length), 420);
    return () => clearInterval(t);
  }, [done, reduce]);
  const eyeLook: [number, number] = done ? [0, 0] : LOOK[lookIndex];

  const reveal = useArrive(done);
  const progress = useArrive(true);
  const [barW, setBarW] = useState(0);
  const bar = React.useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.timing(bar, { toValue: (pct / 100) * barW, duration: reduce ? 0 : 600, useNativeDriver: false });
    anim.start();
    return () => anim.stop();
  }, [pct, barW, reduce, bar]);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReelCategory>('recipe');

  if (!job) return <View style={styles.screen} />;

  const cancel = () => {
    const url = job.url;
    cancelSave();
    router.back();
    openSave(url);
  };
  const keepBrowsing = () => {
    if (router.canDismiss()) router.dismissTo('/');
    else router.replace('/');
  };
  const next = () => {
    if (sample) return router.replace(sample === 'recipe' ? '/result/recipe' : '/result/trip');
    if (!reel) return;
    const d = reel.details;
    if (d.kind === 'recipe' && d.ingredients.length) return router.replace('/result/recipe');
    if (d.kind === 'itinerary' && d.stops.length > 1) return router.replace('/result/trip');
    leaving.current = true;
    addReel(reel);
    router.replace(`/reel/${reel.id}`);
    clearSave();
  };

  return (
    <View style={styles.screen}>
      <View style={styles.frame}>
        {/* live status island */}
        <View style={styles.island} accessibilityRole="text" aria-live="polite" accessibilityLiveRegion="polite">
          <View style={styles.islandTop}>
            <Text style={styles.islandMeta}>{source}</Text>
            <Text style={styles.islandMeta}>{pct}%</Text>
          </View>
          <View style={styles.islandStep}>
            <EyeE size={22} sclera={NIGHT} ink={tokens.colors.white} pupil={tokens.colors.white} catchlight={false} look={eyeLook} />
            <Text style={styles.islandText} numberOfLines={1}>
              {stepText}
            </Text>
          </View>
          <View style={styles.track} onLayout={(e) => setBarW(e.nativeEvent.layout.width)}>
            <Animated.View style={[styles.fill, { width: bar }]} />
          </View>
        </View>

        {/* stage */}
        <Animated.View style={[styles.stage, { opacity: progress }]} aria-hidden importantForAccessibility="no-hide-descendants">
          <View style={[styles.glow, { backgroundColor: look.glow }, webOnly({ filter: 'blur(40px)' })]} />
          <Sway from={-16} to={-11} style={[styles.backCard]}>
            {thumb ? (
              <Image source={{ uri: thumb }} style={{ width: 110, height: 140 }} resizeMode="cover" />
            ) : (
              <RisoTile art={cards.back} bg={cards.backBg} width={110} height={140} />
            )}
          </Sway>
          <Sway from={11} to={15} phase={900} style={styles.captionCard}>
            <Text style={styles.captionLabel}>CAPTION</Text>
            {captionText ? (
              <Text style={styles.captionQuote} numberOfLines={4}>
                {captionText}
              </Text>
            ) : (
              <View style={{ gap: 6 }}>
                <Skeleton width="90%" height={9} />
                <Skeleton width="70%" height={9} />
                <Skeleton width="80%" height={9} />
              </View>
            )}
            <View style={styles.wave}>
              {WAVE.map((h, i) => (
                <View key={i} style={[styles.waveBar, { height: h }]} />
              ))}
            </View>
          </Sway>
          <Sway from={-3} to={2} phase={1800} style={styles.frontCard}>
            <View style={[styles.band, { backgroundColor: look.band }]}>
              <Text style={styles.bandText}>{duration ? `${sample === 'recipe' ? 'Reel' : job.preview.platform.replace(' reel', '')} · ${duration}` : job.preview.platform}</Text>
            </View>
            <RisoTile art={cards.front} bg={cards.frontBg} width={128} height={136} />
          </Sway>
          <View style={styles.eye}>
            <EyeE size={84} look={eyeLook} />
          </View>

          {STICKERS.map((st) => {
            const hit = ready && st.key === look.hit;
            const scale = reveal.interpolate({ inputRange: [0, 1], outputRange: [1, hit ? 1.35 : 1] });
            const opacity = reveal.interpolate({ inputRange: [0, 1], outputRange: [1, hit ? 1 : 0.25], extrapolate: 'clamp' });
            const ink = st.light ? tokens.colors.white : tokens.colors.ink;
            const icon = st.size * 0.45;
            return (
              <FloatLoop key={st.key} loop={st.loop} style={{ position: 'absolute', left: st.left, top: st.top, width: st.size, height: st.size }}>
                <Animated.View style={[styles.sticker, { backgroundColor: st.bg, opacity, transform: [{ rotate: `${st.rotate}deg` }, { scale }] }]}>
                  <Svg width={icon} height={icon} viewBox="0 0 24 24" fill="none">
                    {st.paths.map((d) => (
                      <Path key={d} d={d} stroke={ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                    ))}
                    {st.dot ? <Circle cx={12} cy={9} r={2.5} stroke={ink} strokeWidth={1.8} /> : null}
                  </Svg>
                </Animated.View>
              </FloatLoop>
            );
          })}

          {TWINKLES.map((t, i) => (
            <Twinkle key={i} slow={t.slow} style={{ position: 'absolute', left: t.left, top: t.top }}>
              <Svg width={t.size} height={t.size} viewBox="0 0 24 24">
                <Path d={SPARKLE} fill="#FFFFFF" stroke={tokens.colors.ink} strokeWidth={1.4} strokeLinejoin="round" />
              </Svg>
            </Twinkle>
          ))}
          <Pulse style={[styles.pulseDot, { left: 252, top: 64, width: 9, height: 9, backgroundColor: tokens.colors.sage }]} />
          <Pulse style={[styles.pulseDot, { left: 40, top: 230, width: 7, height: 7, backgroundColor: tokens.colors.tomato }]} />
        </Animated.View>

        {/* title */}
        <View style={styles.titleBox}>
          {done ? (
            <Animated.View style={{ opacity: reveal, alignItems: 'center' }}>
              <Text style={[styles.reveal, { color: look.ink }, result!.headline.length > 20 && styles.revealLong]} numberOfLines={1} accessibilityRole="header">
                {result!.headline}
              </Text>
              <Text style={styles.sub} numberOfLines={2}>
                {result!.summary}
              </Text>
            </Animated.View>
          ) : (
            <>
              <Text style={styles.title} accessibilityRole="header">
                Reading your save…
              </Text>
              <Text style={styles.sub}>Usually about 10 seconds</Text>
            </>
          )}
        </View>

        {outcome?.type === 'needs_input' ? (
          /* DESIGN.md 4.7 "Needs your input": ask for a title and type. */
          <View style={styles.ask}>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="What is it? e.g. Garlicky green beans"
              placeholderTextColor={tokens.colors.placeholder}
              style={[styles.askInput, webOnly({ outlineStyle: 'none' })]}
              accessibilityLabel="Title"
              autoFocus
            />
            <View style={styles.askChips} accessibilityRole="radiogroup">
              {COLLECTION_ORDER.map((c) => {
                const on = c === category;
                return (
                  <PressScale key={c} onPress={() => setCategory(c)} style={[styles.askChip, on && styles.askChipOn]} accessibilityRole="radio" accessibilityState={{ selected: on }}>
                    <Text style={[styles.askChipText, on && styles.askChipTextOn]}>{COLLECTION_META[c].singular}</Text>
                  </PressScale>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={styles.list} accessibilityRole="list">
            {labels.map((label, k) => {
              const isDone = k < completed;
              const active = k === completed && !done;
              return (
                <View key={label} style={[styles.row, { opacity: !isDone && !active ? 0.45 : 1 }]} accessibilityLabel={`${label}${isDone ? ', done' : active ? ', in progress' : ''}`}>
                  {isDone ? (
                    <View style={styles.tick}>
                      <LineIcon name="tick" size={13} width={2.4} color={tokens.colors.white} />
                    </View>
                  ) : active ? (
                    <View style={styles.ring}>
                      <Pulse style={styles.ringDot} />
                    </View>
                  ) : (
                    <View style={styles.pending} />
                  )}
                  <Text style={[styles.rowLabel, active && styles.rowActive]}>{label}</Text>
                  <Text style={styles.rowDetail} numberOfLines={1}>
                    {isDone ? job.details[k] : ''}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {/* action */}
      <View style={styles.action}>
        {ready ? (
          <PressScale onPress={next} style={styles.cta} accessibilityRole="button">
            <Text style={styles.ctaText}>{result!.cta}</Text>
            <LineIcon name="arrow" size={18} width={2} color={tokens.colors.white} />
          </PressScale>
        ) : outcome?.type === 'needs_input' ? (
          <PressScale onPress={() => resolveManual(title.trim(), category)} disabled={!title.trim()} style={[styles.cta, !title.trim() && { opacity: 0.4 }]} accessibilityRole="button">
            <Text style={styles.ctaText}>Save it</Text>
          </PressScale>
        ) : outcome?.type === 'failed' ? (
          <View style={styles.split}>
            <PressScale onPress={retrySave} style={[styles.cta, { flex: 1 }]} accessibilityRole="button">
              <Text style={styles.ctaText}>Try again</Text>
            </PressScale>
            <PressScale onPress={cancel} style={[styles.ghost, { paddingHorizontal: 24 }]} accessibilityRole="button">
              <Text style={styles.cancelText}>Cancel</Text>
            </PressScale>
          </View>
        ) : (
          <View style={styles.split}>
            <PressScale onPress={cancel} style={[styles.ghost, { flex: 1 }]} accessibilityRole="button">
              <LineIcon name="close" size={16} width={2} />
              <Text style={styles.cancelText}>Cancel</Text>
            </PressScale>
            <PressScale onPress={keepBrowsing} style={[styles.ghost, { flex: 1 }]} accessibilityRole="button">
              <Text style={styles.cancelText}>Keep browsing</Text>
              <LineIcon name="arrow" size={16} width={2} />
            </PressScale>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.bg, overflow: 'hidden' },
  frame: { width: 390, alignSelf: 'center', flex: 1 },
  island: {
    position: 'absolute',
    left: 40,
    right: 40,
    top: 0,
    backgroundColor: NIGHT,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingTop: 44,
    paddingHorizontal: 20,
    paddingBottom: 14,
    boxShadow: '0px 12px 30px rgba(14,11,10,0.25)',
    zIndex: 2,
  },
  islandTop: { flexDirection: 'row', justifyContent: 'space-between' },
  islandMeta: { fontFamily: tokens.fonts.ui, fontSize: 13, lineHeight: 18, color: '#9A928B' },
  islandStep: { marginTop: 4, flexDirection: 'row', alignItems: 'center', gap: 8 },
  islandText: { fontFamily: tokens.fonts.uiMedium, fontSize: 17, lineHeight: 22, color: tokens.colors.white },
  track: { marginTop: 10, height: 3, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.15)', overflow: 'hidden' },
  fill: { height: 3, backgroundColor: tokens.riso.inks.yellow },
  stage: { position: 'absolute', left: 0, right: 0, top: 150, height: 370 },
  glow: { position: 'absolute', left: 70, top: 120, width: 250, height: 200, borderRadius: 999, opacity: 0.55 },
  backCard: {
    position: 'absolute',
    left: 86,
    top: 112,
    width: 116,
    height: 146,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: tokens.colors.white,
    boxShadow: '0px 10px 24px rgba(43,33,29,0.16)',
  },
  captionCard: {
    position: 'absolute',
    left: 190,
    top: 122,
    width: 116,
    height: 146,
    borderRadius: 14,
    backgroundColor: tokens.colors.white,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    boxShadow: '0px 10px 24px rgba(43,33,29,0.14)',
    padding: 12,
    gap: 6,
  },
  captionLabel: { fontFamily: tokens.fonts.uiBold, fontSize: 9, letterSpacing: 0.9, color: tokens.colors.muted },
  captionQuote: { fontFamily: tokens.fonts.display, fontSize: 13, lineHeight: 16, color: tokens.colors.ink },
  wave: { marginTop: 'auto', flexDirection: 'row', gap: 2, alignItems: 'flex-end', height: 22 },
  waveBar: { width: 3, borderRadius: 2, backgroundColor: tokens.colors.ink, opacity: 0.7 },
  frontCard: {
    position: 'absolute',
    left: 128,
    top: 96,
    width: 134,
    height: 172,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: tokens.colors.white,
    borderWidth: 3,
    borderColor: tokens.colors.white,
    boxShadow: '0px 14px 30px rgba(43,33,29,0.2)',
  },
  band: { height: 30, justifyContent: 'center', paddingHorizontal: 10 },
  bandText: { fontFamily: tokens.fonts.uiBold, fontSize: 12, color: tokens.colors.ink },
  eye: { position: 'absolute', left: 153, top: 14 },
  sticker: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    borderWidth: 3,
    borderColor: tokens.colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 8px 18px rgba(43,33,29,0.14)',
  },
  pulseDot: { position: 'absolute', borderRadius: 999 },
  titleBox: { position: 'absolute', left: 20, right: 20, top: 530, height: 60, alignItems: 'center' },
  title: { fontFamily: tokens.fonts.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.6, color: tokens.colors.ink, textAlign: 'center' },
  reveal: { fontFamily: tokens.fonts.hand, fontSize: 44, lineHeight: 48, transform: [{ rotate: '-3deg' }], textAlign: 'center' },
  revealLong: { fontSize: 32, lineHeight: 40 },
  sub: { marginTop: 6, fontFamily: tokens.fonts.ui, fontSize: 13, lineHeight: 18, color: tokens.colors.muted, textAlign: 'center' },
  list: { position: 'absolute', left: 28, right: 28, top: 610, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 32 },
  tick: { width: 22, height: 22, borderRadius: 999, backgroundColor: tokens.colors.sage, alignItems: 'center', justifyContent: 'center' },
  ring: { width: 22, height: 22, borderRadius: 999, borderWidth: 2, borderColor: tokens.colors.ink, alignItems: 'center', justifyContent: 'center' },
  ringDot: { width: 8, height: 8, borderRadius: 999, backgroundColor: tokens.colors.ink },
  pending: { width: 22, height: 22, borderRadius: 999, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#CFC8BE' },
  rowLabel: { flex: 1, fontFamily: tokens.fonts.ui, fontSize: 15, lineHeight: 20, color: tokens.colors.ink },
  rowActive: { fontFamily: tokens.fonts.uiMedium },
  rowDetail: { fontFamily: tokens.fonts.ui, fontSize: 12, lineHeight: 16, color: tokens.colors.muted },
  action: { position: 'absolute', left: 20, right: 20, bottom: 30, height: 56 },
  cta: {
    height: 56,
    borderRadius: 999,
    backgroundColor: tokens.colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: { fontFamily: tokens.fonts.uiMedium, fontSize: 16, color: tokens.colors.white },
  ghost: {
    height: 56,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(43,33,29,0.18)',
    backgroundColor: tokens.colors.white,
    boxShadow: '0 2px 8px rgba(43,33,29,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cancelText: { fontFamily: tokens.fonts.uiMedium, fontSize: 15, color: tokens.colors.ink },
  split: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  ask: { position: 'absolute', left: 20, right: 20, top: 610, gap: 12 },
  askInput: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.white,
    paddingHorizontal: 16,
    fontFamily: tokens.fonts.ui,
    fontSize: 16,
    color: tokens.colors.ink,
  },
  askChips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  askChip: { height: 40, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1.5, borderColor: 'rgba(43,33,29,0.18)', backgroundColor: tokens.colors.white, justifyContent: 'center' },
  askChipOn: { backgroundColor: tokens.colors.ink, borderColor: tokens.colors.ink },
  askChipText: { fontFamily: tokens.fonts.uiMedium, fontSize: 14, color: tokens.colors.ink },
  askChipTextOn: { color: tokens.colors.white },
});
