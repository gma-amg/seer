import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { Chip, ResultHeader, Skeleton } from '@/components/flow/FlowParts';
import { TOKYO_MAP_MARKUP, TOKYO_STICKERS } from '@/components/flow/art';
import { MAP_STICKERS, PAPERCUT_MAP_MARKUP } from '@/components/ui/riso/art';
import { readyReel, useSaveFlow } from '@/context/SaveFlowContext';
import { PressScale } from '@/components/ui/Buttons';
import { RawSvg } from '@/components/ui/RawSvg';
import { Arrive, FloatLoop } from '@/components/ui/Motion';
import { useEventStream } from '@/hooks/useEventStream';
import { useFinishSave } from '@/hooks/useFinishSave';
import { TripEvent, TripPin, TripStop, tripStream } from '@/services/mockSave';
import { tripMapFor, tripStreamFromReel } from '@/services/savePipeline';
import { tokens } from '@/theme/tokens';

const webOnly = (style: Record<string, unknown>) => (Platform.OS === 'web' ? (style as ViewStyle) : null);
const DAY_INK = [tokens.colors.tomato, tokens.colors.cobalt, tokens.riso.inks.green];

interface TripState {
  title?: Extract<TripEvent, { type: 'title' }>;
  pins: TripPin[];
  dayTitle?: string;
  stops: (TripStop & { day: number })[];
  dayRange?: string;
  total?: string;
  budgetFinal: boolean;
  done: boolean;
}

const INITIAL: TripState = { pins: [], stops: [], budgetFinal: false, done: false };

function reduceTrip(s: TripState, e: TripEvent): TripState {
  switch (e.type) {
    case 'title':
      return { ...s, title: e };
    case 'pin':
      return { ...s, pins: [...s.pins, e.pin] };
    case 'stop':
      return { ...s, dayTitle: s.dayTitle ?? e.dayTitle, stops: [...s.stops, { ...e.stop, day: e.day }] };
    case 'budget':
      return { ...s, dayRange: e.dayRange, total: e.total ?? s.total, budgetFinal: e.final };
    case 'done':
      return { ...s, done: true };
  }
}

function statusFor(s: TripState): string {
  if (s.done) return 'Ready';
  if (s.budgetFinal) return 'Pricing your days';
  if (s.stops.length) return 'Planning Day 1';
  if (s.title) return `Pinning places · ${s.pins.length} of ${s.title.expectedPins}`;
  return 'Reading the trip';
}

const pinMarkup = (n: number, fill: string) =>
  `<path d="M15 37 C 15 37, 2 22, 2 14 A13 13 0 0 1 28 14 C 28 22, 15 37, 15 37 Z" fill="${fill}" stroke="#FFFFFF" stroke-width="2.5"/><circle cx="15" cy="14" r="8.5" fill="#FFFFFF"/><text x="15" y="18.5" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="12" font-weight="700" fill="#2B211D">${n}</text>`;

/** Dotted route segment between two pin tips (control point 24px above the higher pin). */
function routePath(a: TripPin, b: TripPin) {
  const ax = a.left + 15;
  const ay = a.top + 34;
  const bx = b.left + 15;
  const by = b.top + 34;
  return `M${ax} ${ay} Q ${(ax + bx) / 2} ${Math.min(ay, by) - 24} ${bx} ${by}`;
}

/** DESIGN.md 4.6 — trip fills in from the `tripStream` events. */
export default function TripResult() {
  const router = useRouter();
  const finish = useFinishSave();
  const reel = readyReel(useSaveFlow().job);
  const s = useEventStream((signal) => (reel ? tripStreamFromReel(reel, signal) : tripStream(signal)), reduceTrip, INITIAL, reel?.id ?? 'sample');
  const t = s.title;
  const map = tripMapFor(t?.city ?? (reel?.details.kind === 'itinerary' ? reel.details.destination : 'Tokyo'));
  const pins = s.pins.length;
  const expectedPins = t?.expectedPins ?? 5;
  const maxDay = s.pins.reduce((m, p) => Math.max(m, p.day), 1);
  const mapNote = pins < expectedPins ? `Pinning stops · ${pins} of ${expectedPins}` : `${t?.city ?? ''} · ${pins} stops on Day 1–${maxDay}`;
  const stopSlots = Array.from({ length: Math.max(t?.expectedStops ?? 3, s.stops.length) }, (_, k) => s.stops[k]);

  const saveTrip = () =>
    reel
      ? finish({ kind: 'reel', reel })
      : finish({ kind: 'trip', title: t?.title ?? 'Trip', city: t?.city ?? '', creator: t?.creator ?? '', days: t?.days ?? 1, stops: s.stops });

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ResultHeader status={statusFor(s)} ready={s.done} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} action={{ icon: 'share', label: 'Share trip' }} />

        <View style={styles.titleBox}>
          {t ? (
            <Arrive on from={8}>
              <Text style={styles.title} accessibilityRole="header">
                {t.title}
              </Text>
              <Text style={styles.source}>
                from {t.creator} · {t.platform} · <Text style={styles.link}>open original</Text>
              </Text>
            </Arrive>
          ) : (
            <>
              <Skeleton width={230} height={30} radius={8} />
              <Skeleton width={180} height={13} style={{ marginTop: 10 }} />
            </>
          )}
        </View>

        <View style={styles.chips}>
          {t ? (
            <>
              <Chip label={`${t.days} days`} />
              <Chip label={pins ? `${s.pins[pins - 1].placesFound} places` : 'Finding places…'} />
              <Chip label={s.total ?? 'Pricing…'} />
            </>
          ) : (
            [70, 104, 84].map((w, i) => <Skeleton key={i} width={w} height={30} radius={999} />)
          )}
        </View>

        <View style={styles.map}>
          {map === 'tokyo' ? (
            <>
              <RawSvg markup={TOKYO_MAP_MARKUP} viewBox="0 0 410 320" width={480} height={375} style={styles.mapArt} />
              {TOKYO_STICKERS.map((st, i) => (
                <FloatLoop key={i} loop={st.float - 1} style={{ position: 'absolute', left: st.left, top: st.top }}>
                  <RawSvg
                    markup={st.markup}
                    viewBox={st.viewBox}
                    width={st.width}
                    height={st.height}
                    overflowVisible
                    style={[{ transform: [{ rotate: `${st.rotate}deg` }] }, webOnly({ filter: 'drop-shadow(0px 5px 5px rgba(43,33,29,0.22))' })]}
                  />
                </FloatLoop>
              ))}
            </>
          ) : (
            <>
              <RawSvg markup={PAPERCUT_MAP_MARKUP} viewBox="0 0 400 300" width={470} height={352} style={styles.mapArtCity} />
              {map === 'dubai'
                ? Object.values(MAP_STICKERS).map((st, i) => (
                    <FloatLoop key={i} loop={i} style={{ position: 'absolute', left: st.left, top: st.top + 16 }}>
                      <RawSvg
                        markup={st.markup}
                        viewBox={st.viewBox}
                        width={st.width}
                        height={st.height}
                        overflowVisible
                        style={[{ transform: [{ rotate: `${st.rotate}deg` }] }, webOnly({ filter: 'drop-shadow(0px 5px 5px rgba(43,33,29,0.22))' })]}
                      />
                    </FloatLoop>
                  ))
                : null}
            </>
          )}
          {s.pins.slice(1).map((p, k) => (
            <Arrive key={`r${p.n}`} on style={StyleSheet.absoluteFill}>
              <Svg width={350} height={262} viewBox="0 0 350 262" style={{ overflow: 'visible' }}>
                <Path d={routePath(s.pins[k], p)} fill="none" stroke={tokens.colors.ink} strokeWidth={2.2} strokeLinecap="round" strokeDasharray="1 6" />
              </Svg>
            </Arrive>
          ))}
          {s.pins.map((p) => (
            <Arrive key={p.n} on from={-26} style={{ position: 'absolute', left: p.left, top: p.top }}>
              <RawSvg
                markup={pinMarkup(p.n, DAY_INK[(p.day - 1) % DAY_INK.length])}
                viewBox="0 0 30 38"
                width={30}
                height={38}
                style={webOnly({ filter: 'drop-shadow(0px 4px 4px rgba(43,33,29,0.25))' })}
              />
            </Arrive>
          ))}
          <View style={[styles.mapNote, webOnly({ backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' })]}>
            <Text style={styles.mapNoteText}>{mapNote}</Text>
          </View>
        </View>

        <View style={styles.tabs} accessibilityRole="tablist">
          {t
            ? Array.from({ length: t.days }, (_, d) => (
                <Arrive key={d} on from={8}>
                  <View style={[styles.tab, d === 0 && styles.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: d === 0 }}>
                    <Text style={[styles.tabText, d === 0 && styles.tabTextOn]}>Day {d + 1}</Text>
                  </View>
                </Arrive>
              ))
            : [64, 64, 64, 64].map((w, i) => <Skeleton key={i} width={w} height={36} radius={999} />)}
        </View>

        <View style={styles.stops}>
          {s.dayTitle ? <Text style={styles.dayTitle}>{s.dayTitle}</Text> : <Skeleton width={220} height={16} style={{ marginVertical: 4 }} />}
          {stopSlots.map((stop, k) =>
            stop ? (
              <Arrive key={`s${k}`} on from={10} style={styles.stopRow}>
                <View style={[styles.stopNum, { backgroundColor: DAY_INK[(stop.day - 1) % DAY_INK.length] }]}>
                  <Text style={styles.stopNumText}>{stop.n}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.stopName}>{stop.name}</Text>
                  <Text style={styles.stopMeta}>{stop.meta}</Text>
                </View>
                <Text style={styles.stopTime}>{stop.time}</Text>
              </Arrive>
            ) : (
              <View key={`k${k}`} style={styles.stopRow}>
                <Skeleton width={28} height={28} radius={999} />
                <View style={{ flex: 1 }}>
                  <Skeleton width="60%" height={13} />
                  <Skeleton width="40%" height={10} style={{ marginTop: 7 }} />
                </View>
              </View>
            ),
          )}
        </View>
      </ScrollView>

      <View style={[styles.bar, webOnly({ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' })]}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.barLabel}>Day 1 estimate</Text>
          <Text style={styles.barValue}>{s.dayRange ?? '—'}</Text>
        </View>
        {s.done ? (
          <Arrive on scale={0.9}>
            <PressScale onPress={saveTrip} style={styles.save} accessibilityRole="button">
              <Text style={styles.saveText}>Save trip</Text>
            </PressScale>
          </Arrive>
        ) : (
          <View style={styles.planning}>
            <Text style={styles.planningText}>Planning…</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.bg },
  content: { paddingHorizontal: 20, paddingTop: 54, paddingBottom: 120 },
  titleBox: { marginTop: 16, height: 62 },
  title: { fontFamily: tokens.fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.8, color: tokens.colors.ink },
  source: { marginTop: 4, fontFamily: tokens.fonts.ui, fontSize: 13, lineHeight: 18, color: tokens.colors.muted },
  link: { color: tokens.colors.ink, textDecorationLine: 'underline' },
  chips: { marginTop: 10, height: 30, flexDirection: 'row', gap: 8 },
  map: {
    marginTop: 14,
    height: 262,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#F4F1EC',
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
  },
  mapArt: {
    position: 'absolute',
    left: -64,
    top: -78,
    transformOrigin: '50% 70%',
    transform: [{ perspective: 700 }, { rotateX: '30deg' }, { rotateZ: '-6deg' }],
  },
  mapArtCity: {
    position: 'absolute',
    left: -58,
    top: -54,
    transformOrigin: '50% 70%',
    transform: [{ perspective: 700 }, { rotateX: '30deg' }, { rotateZ: '-6deg' }],
  },
  mapNote: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  mapNoteText: { fontFamily: tokens.fonts.uiMedium, fontSize: 12, lineHeight: 16, color: tokens.colors.ink },
  tabs: { marginTop: 16, marginRight: -20, height: 36, flexDirection: 'row', gap: 8, overflow: 'hidden' },
  tab: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    backgroundColor: tokens.colors.white,
    justifyContent: 'center',
  },
  tabOn: { backgroundColor: tokens.colors.ink, borderColor: tokens.colors.ink },
  tabText: { fontFamily: tokens.fonts.uiMedium, fontSize: 14, color: tokens.colors.ink },
  tabTextOn: { color: tokens.colors.white },
  stops: { marginTop: 12 },
  dayTitle: { marginBottom: 2, fontFamily: tokens.fonts.display, fontSize: 18, lineHeight: 24, color: tokens.colors.ink },
  stopRow: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 50, borderBottomWidth: 1, borderBottomColor: tokens.colors.hairline },
  stopNum: { width: 28, height: 28, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  stopNumText: { fontFamily: tokens.fonts.uiBold, fontSize: 13, color: tokens.colors.white },
  stopName: { fontFamily: tokens.fonts.uiMedium, fontSize: 15, lineHeight: 20, color: tokens.colors.ink },
  stopMeta: { fontFamily: tokens.fonts.ui, fontSize: 12, lineHeight: 16, color: tokens.colors.muted },
  stopTime: { fontFamily: tokens.fonts.ui, fontSize: 13, lineHeight: 18, color: tokens.colors.ink },
  bar: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingRight: 8,
    paddingLeft: 18,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    boxShadow: '0px 16px 36px rgba(43,33,29,0.10)',
  },
  barLabel: { fontFamily: tokens.fonts.ui, fontSize: 11, lineHeight: 14, color: tokens.colors.muted },
  barValue: { fontFamily: tokens.fonts.display, fontSize: 18, lineHeight: 22, color: tokens.colors.ink },
  save: { height: 48, paddingHorizontal: 20, borderRadius: 999, backgroundColor: tokens.colors.tomato, justifyContent: 'center' },
  saveText: { fontFamily: tokens.fonts.uiMedium, fontSize: 15, color: tokens.colors.white },
  planning: { height: 48, paddingHorizontal: 18, borderRadius: 999, backgroundColor: '#F3F0EB', justifyContent: 'center' },
  planningText: { fontFamily: tokens.fonts.uiMedium, fontSize: 14, color: tokens.colors.muted },
});
