import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle, Rect } from 'react-native-svg';
import { PressScale } from '@/components/ui/Buttons';
import { EyeE } from '@/components/ui/EyeE';
import { RisoTile } from '@/components/ui/Riso';
import { SPRING_EASE, useReduceMotion } from '@/components/ui/Motion';
import { LineIcon } from '@/components/flow/FlowParts';
import { previewLink, SAMPLE_LINKS, SaveKind } from '@/services/mockSave';
import { detectPlatform } from '@/services/reelPipeline';
import { tokens } from '@/theme/tokens';

const NATIVE = Platform.OS !== 'web';
const webOnly = (style: Record<string, unknown>) => (Platform.OS === 'web' ? (style as ViewStyle) : null);

const PLATFORM_TAG: Record<SaveKind, { bg: string; ink: string }> = {
  recipe: { bg: '#FCE4E8', ink: '#A3263A' },
  trip: { bg: '#DCE3F5', ink: tokens.colors.cobalt },
};

/** DESIGN.md 4.3 — "Paste a link" bottom sheet over a dimmed, blurred Home. */
interface SaveSheetProps {
  initialUrl?: string;
  onClose: () => void;
  /** Dev toggle: which sample link the mock pipeline reads. */
  devKind: SaveKind;
  setDevKind: (kind: SaveKind) => void;
}

export function SaveSheet({ initialUrl, onClose, devKind, setDevKind }: SaveSheetProps) {
  const router = useRouter();
  const reduce = useReduceMotion();
  const [url, setUrl] = useState(initialUrl?.trim() || SAMPLE_LINKS[devKind].url);
  const preview = useMemo(() => previewLink(url, devKind), [url, devKind]);
  const tag = PLATFORM_TAG[preview?.kind ?? devKind];

  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) {
      v.setValue(1);
      return;
    }
    Animated.timing(v, { toValue: 1, duration: 420, easing: SPRING_EASE, useNativeDriver: NATIVE }).start();
  }, [reduce, v]);

  const close = () => {
    if (reduce) return onClose();
    Animated.timing(v, { toValue: 0, duration: 200, useNativeDriver: NATIVE }).start(() => onClose());
  };

  const pickSample = (kind: SaveKind) => {
    setDevKind(kind);
    setUrl(SAMPLE_LINKS[kind].url);
  };

  const save = () => {
    if (!preview) return;
    onClose();
    const isSampleMock =
      preview.url === SAMPLE_LINKS.recipe.url ||
      preview.url === SAMPLE_LINKS.trip.url;
    const supportedReelPlatform = detectPlatform(preview.url);
    if (isSampleMock || !supportedReelPlatform) {
      router.push({ pathname: '/reading', params: { kind: preview.kind, url: preview.url } });
      return;
    }
    router.push({ pathname: '/analyze', params: { url: preview.url, platform: supportedReelPlatform } });
  };

  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [620, 0] });
  const dim = v.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      <Pressable
        onPress={close}
        accessibilityRole="button"
        accessibilityLabel="Close"
        style={StyleSheet.absoluteFill}
      >
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, { opacity: dim }]} />
      </Pressable>

      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]} accessibilityLabel="Save something">
        <View style={styles.grabber} />
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.titleRow}>
            <Text style={styles.title} accessibilityRole="header">
              Save something
            </Text>
            <Text style={styles.cancel} onPress={close} accessibilityRole="button">
              Cancel
            </Text>
          </View>

          <View style={styles.input}>
            <TextInput
              value={url}
              onChangeText={setUrl}
              onSubmitEditing={save}
              placeholder="Paste a link you love…"
              placeholderTextColor={tokens.colors.placeholder}
              style={[styles.inputText, webOnly({ outlineStyle: 'none' })]}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="go"
              autoFocus={!url}
              accessibilityLabel="Link to save"
            />
            {url ? (
              <PressScale onPress={() => setUrl('')} style={styles.clear} accessibilityRole="button" accessibilityLabel="Clear link">
                <LineIcon name="close" size={14} width={2} />
              </PressScale>
            ) : null}
          </View>

          {preview ? (
            <View style={styles.card}>
              <View style={styles.thumb}>
                <RisoTile art={preview.art} width={74} height={92} />
                <View style={styles.play}>
                  <LineIcon name="play" size={14} width={1} fill={tokens.colors.ink} />
                </View>
              </View>
              <View style={styles.cardText}>
                <View style={[styles.tag, { backgroundColor: tag.bg }]}>
                  <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
                    <Rect x={3} y={3} width={18} height={18} rx={5} stroke={tag.ink} strokeWidth={2} />
                    <Circle cx={12} cy={12} r={4} stroke={tag.ink} strokeWidth={2} />
                  </Svg>
                  <Text style={[styles.tagText, { color: tag.ink }]}>
                    {preview.platform} · {preview.duration}
                  </Text>
                </View>
                <Text style={styles.caption} numberOfLines={2}>
                  “{preview.caption}”
                </Text>
                <Text style={styles.meta}>
                  {preview.creator} · {preview.likes}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={styles.hint}>Works with TikTok, Instagram, YouTube and websites.</Text>
          )}

          <View style={styles.explain}>
            <EyeE size={34} motion="glance" catchlight />
            <Text style={styles.explainText}>
              Seer will watch the video, listen to the audio and read the caption, then turn it into something you can use.
            </Text>
          </View>

          <View style={styles.saveTo}>
            <Text style={styles.saveToLabel}>Save to</Text>
            <View style={styles.collection}>
              <Text style={styles.collectionText}>Seer will pick a collection</Text>
            </View>
          </View>

          <PressScale
            onPress={save}
            disabled={!preview}
            style={[styles.cta, !preview && styles.ctaDisabled]}
            accessibilityRole="button"
            accessibilityLabel="Save it"
          >
            <LineIcon name="plus" size={18} width={2.2} color={tokens.colors.white} />
            <Text style={styles.ctaText}>Save it</Text>
          </PressScale>

          <View style={styles.dev} accessibilityLabel="Developer toggle: sample link">
            <Text style={styles.devLabel}>DEV</Text>
            {(['recipe', 'trip'] as const).map((kind) => {
              const on = (preview?.kind ?? devKind) === kind;
              return (
                <PressScale
                  key={kind}
                  onPress={() => pickSample(kind)}
                  style={[styles.devOption, on && styles.devOptionOn]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                >
                  <Text style={[styles.devText, on && styles.devTextOn]}>{kind === 'recipe' ? 'Recipe link' : 'Travel link'}</Text>
                </PressScale>
              );
            })}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { backgroundColor: 'rgba(43,33,29,0.28)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 268,
    backgroundColor: tokens.colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
    boxShadow: '0px -10px 40px rgba(43,33,29,0.12)',
  },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 999, backgroundColor: '#E2DDD6' },
  body: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28, gap: 16 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontFamily: tokens.fonts.display, fontSize: 28, lineHeight: 32, letterSpacing: -0.56, color: tokens.colors.ink },
  cancel: { fontFamily: tokens.fonts.uiMedium, fontSize: 14, color: tokens.colors.ink, paddingVertical: 12, paddingLeft: 12 },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: tokens.colors.white,
    borderWidth: 1.5,
    borderColor: tokens.colors.ink,
    borderRadius: 999,
    paddingVertical: 6,
    paddingRight: 6,
    paddingLeft: 18,
  },
  inputText: { flex: 1, minWidth: 0, height: 44, fontFamily: tokens.fonts.ui, fontSize: 15, color: tokens.colors.ink },
  clear: { width: 32, height: 32, borderRadius: 999, backgroundColor: '#F3F0EB', alignItems: 'center', justifyContent: 'center' },
  card: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: tokens.colors.white,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: 20,
    padding: 10,
  },
  thumb: { width: 74, height: 92, borderRadius: 12, overflow: 'hidden' },
  play: {
    position: 'absolute',
    left: 23,
    top: 32,
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: { flex: 1, minWidth: 0, gap: 6 },
  tag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
    paddingLeft: 6,
    paddingRight: 9,
    borderRadius: 999,
  },
  tagText: { fontFamily: tokens.fonts.uiMedium, fontSize: 11, lineHeight: 14 },
  caption: { fontFamily: tokens.fonts.uiMedium, fontSize: 15, lineHeight: 20, color: tokens.colors.ink },
  meta: { fontFamily: tokens.fonts.ui, fontSize: 12, lineHeight: 16, color: tokens.colors.muted },
  hint: { fontFamily: tokens.fonts.ui, fontSize: 13, lineHeight: 18, color: tokens.colors.muted, paddingHorizontal: 4 },
  explain: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingHorizontal: 4, paddingTop: 4 },
  explainText: { flex: 1, marginTop: 2, fontFamily: tokens.fonts.ui, fontSize: 14, lineHeight: 20, color: tokens.colors.ink },
  saveTo: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
  saveToLabel: { fontFamily: tokens.fonts.ui, fontSize: 12, lineHeight: 16, color: tokens.colors.muted, paddingVertical: 6 },
  collection: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderStyle: 'dashed', borderColor: '#CFC8BE' },
  collectionText: { fontFamily: tokens.fonts.uiMedium, fontSize: 12, lineHeight: 16, color: tokens.colors.muted },
  cta: {
    marginTop: 6,
    height: 56,
    borderRadius: 999,
    backgroundColor: tokens.colors.tomato,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: '0px 10px 22px rgba(216,69,43,0.28)',
  },
  ctaDisabled: { opacity: 0.45, boxShadow: 'none' },
  ctaText: { fontFamily: tokens.fonts.uiMedium, fontSize: 16, color: tokens.colors.white },
  dev: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CFC8BE',
  },
  devLabel: { fontFamily: tokens.fonts.uiBold, fontSize: 10, letterSpacing: 1, color: tokens.colors.muted, paddingHorizontal: 8 },
  devOption: { height: 32, paddingHorizontal: 12, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  devOptionOn: { backgroundColor: tokens.colors.ink },
  devText: { fontFamily: tokens.fonts.uiMedium, fontSize: 13, color: tokens.colors.cobalt },
  devTextOn: { color: tokens.colors.white },
});
