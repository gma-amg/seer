import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';
import { MapPreviewCard } from '@/components/MapPreviewCard';
import { PaintChips, PrintCard, Stamp, StickyNote, TicketStub } from '@/components/ui/Collage';
import { EyeE } from '@/components/ui/EyeE';
import { HandNote } from '@/components/ui/HandNote';
import { Icon, IconName } from '@/components/ui/Icon';
import { tokens } from '@/theme/tokens';
import { DropIn, useStagger, useTypewriter } from '@/components/ui/Motion';

/** Scrapbook grid paper behind onboarding stages. */
export function GridPaper({ color = 'rgba(43,33,29,0.06)', cell = 26 }: { color?: string; cell?: number }) {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <Pattern id={`seerGrid${cell}`} width={cell} height={cell} patternUnits="userSpaceOnUse">
          <Path d={`M ${cell} 0 L 0 0 0 ${cell}`} fill="none" stroke={color} strokeWidth={1} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#seerGrid${cell})`} />
    </Svg>
  );
}

const fill = StyleSheet.absoluteFill;

/* 01 · Save — a link types itself into the save bar, then lands as a NEW print. */
const LINK = 'instagram.com/reel/tomato-pasta';
const SOURCES = ['Instagram', 'TikTok', 'YouTube', 'Any link'];

export function SaveStage() {
  const typed = useTypewriter(LINK, true);
  const done = typed.length === LINK.length;
  return (
    <View style={styles.center}>
      <View style={styles.sources}>
        {SOURCES.map((s, i) => (
          <DropIn key={s} delay={80 * i} from={-10}>
            <View style={styles.sourceChip}>
              <Text style={styles.sourceText}>{s}</Text>
            </View>
          </DropIn>
        ))}
      </View>
      <View style={styles.bar}>
        <Text style={[styles.barText, !typed && styles.barPlaceholder]} numberOfLines={1}>
          {typed || 'Paste a link'}
          {!done ? <Text style={styles.cursor}>|</Text> : null}
        </Text>
        <View style={[styles.barButton, done && styles.barButtonDone]}>
          <Icon name={done ? 'check' : 'plus'} size={20} color={tokens.colors.white} strokeWidth={2} />
        </View>
      </View>
      <View style={styles.landing}>
        {done ? (
          <>
            <DropIn style={fill} spin={-10} from={-40}>
              <PrintCard art="pasta" num="NEW" w={124} h={134} rotate={-6} style={{ left: 34, top: 6 }} />
            </DropIn>
            <DropIn style={fill} delay={260} from={-12}>
              <HandNote text="that's the whole job." style={{ position: 'absolute', left: 178, top: 52, width: 130 }} />
            </DropIn>
          </>
        ) : null}
      </View>
    </View>
  );
}

/* 02 · Read — the eye-e reads, checks tick in one by one, then a wink + "got it!". */
const READ_STEPS = ['Watching the video', 'Finding the recipe', 'Pricing ingredients'];

export function ReadStage() {
  const shown = useStagger(READ_STEPS.length, 700, 300);
  const done = shown === READ_STEPS.length;
  return (
    <View style={styles.center}>
      <View style={styles.eyeWell}>
        <EyeE size={88} motion={done ? 'wink' : 'scan'} title="Seer is reading" />
      </View>
      <Text style={styles.reading}>{done ? 'Read it. Kept the good bits.' : 'Seer is reading your save…'}</Text>
      <View style={styles.checks}>
        {READ_STEPS.map((label, i) => (
          <View key={label} style={[styles.checkRow, i >= shown && styles.checkPending]}>
            <View style={[styles.checkDot, i < shown && styles.checkDotOn]}>
              {i < shown ? <Icon name="check" size={13} color={tokens.colors.white} strokeWidth={2.2} /> : null}
            </View>
            <Text style={styles.checkText}>{label}</Text>
          </View>
        ))}
      </View>
      <View style={styles.gotIt}>{done ? <DropIn from={-8}><HandNote text="got it!" size={26} /></DropIn> : null}</View>
    </View>
  );
}

/* 03 · Sort — prints and collage pieces drop onto the desk, one folder each. */
export function SortStage() {
  return (
    <View style={styles.desk}>
      <DropIn style={fill} spin={-12} from={-50}>
        <PrintCard art="pasta" num="01" w={118} h={124} rotate={-7} style={{ left: 22, top: 18 }} />
      </DropIn>
      <DropIn style={fill} delay={120} spin={10} from={-50}>
        <PrintCard art="coffee" num="02" w={118} h={124} rotate={6} style={{ left: 172, top: 12 }} />
      </DropIn>
      <DropIn style={fill} delay={240} spin={-8} from={-50}>
        <PrintCard art="torii" num="03" w={118} h={124} rotate={5} style={{ left: 30, top: 158 }} />
      </DropIn>
      <DropIn style={fill} delay={360} spin={8} from={-50}>
        <PrintCard art="plant" num="04" w={118} h={124} rotate={-5} style={{ left: 178, top: 152 }} />
      </DropIn>
      <DropIn style={fill} delay={560} from={-24}>
        <StickyNote text="add burrata!!" rotate={8} style={{ left: 104, top: 84 }} />
      </DropIn>
      <DropIn style={fill} delay={660} from={-24}>
        <TicketStub name="Kulture House" price="AED 24" area="JBR" rotate={-8} style={{ left: 236, top: 96 }} />
      </DropIn>
      <DropIn style={fill} delay={760} from={-24}>
        <Stamp art="torii" value="5 days" rotate={-9} style={{ left: 112, top: 222 }} />
      </DropIn>
      <DropIn style={fill} delay={860} from={-24}>
        <PaintChips rotate={7} style={{ left: 232, top: 246 }} />
      </DropIn>
    </View>
  );
}

/* 04 · Use — the papercut map, then the things you'll actually do. */
const ACTIONS: { icon: IconName; label: string }[] = [
  { icon: 'bowl', label: 'Cook tonight · 20 min' },
  { icon: 'cup', label: 'Book · Kulture House' },
  { icon: 'navigate', label: 'Day 2 · Kyoto' },
];

export function UseStage() {
  return (
    <View style={styles.useWrap}>
      <DropIn from={-24} style={styles.mapWrap}>
        <View pointerEvents="none">
          <MapPreviewCard featuredLabel="Kulture House" dishLabel="Pasta" caption="18 places · 3 nearby" onPress={() => undefined} />
        </View>
      </DropIn>
      <View style={styles.actions}>
        {ACTIONS.map((a, i) => (
          <DropIn key={a.label} delay={420 + 140 * i} from={-12} spin={i % 2 ? 4 : -4}>
            <View style={[styles.action, { transform: [{ rotate: `${[-3, 2, -2][i]}deg` }] }]}>
              <Icon name={a.icon} size={16} color={tokens.colors.tomato} />
              <Text style={styles.actionText}>{a.label}</Text>
            </View>
          </DropIn>
        ))}
      </View>
      <DropIn delay={900} from={-8}>
        <HandNote text="your saves, seen." size={24} />
      </DropIn>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, gap: 16 },
  sources: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  sourceChip: {
    paddingHorizontal: 10,
    height: 26,
    justifyContent: 'center',
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
  },
  sourceText: { ...tokens.typography.tag, color: tokens.colors.ink },
  bar: {
    alignSelf: 'stretch',
    height: 56,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 6,
    boxShadow: tokens.shadow.soft,
  },
  barText: { flex: 1, ...tokens.typography.small, color: tokens.colors.ink },
  barPlaceholder: { color: tokens.colors.placeholder },
  cursor: { color: tokens.colors.tomato },
  barButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tokens.colors.tomato,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: tokens.shadow.cta,
  },
  barButtonDone: { backgroundColor: tokens.colors.sage },
  landing: { alignSelf: 'stretch', height: 150 },
  eyeWell: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: tokens.colors.surface1,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: tokens.shadow.soft,
  },
  reading: { ...tokens.typography.title, color: tokens.colors.ink },
  checks: { alignSelf: 'stretch', gap: 10, paddingHorizontal: 24 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkPending: { opacity: 0.35 },
  checkDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: tokens.colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDotOn: { backgroundColor: tokens.colors.sage, borderColor: tokens.colors.sage },
  checkText: { ...tokens.typography.small, color: tokens.colors.ink },
  gotIt: { height: 32 },
  desk: { width: 330, height: 300, alignSelf: 'center' },
  useWrap: { flex: 1, justifyContent: 'center', paddingHorizontal: 8, gap: 14 },
  mapWrap: { alignSelf: 'stretch' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surface1,
    boxShadow: '0px 6px 14px rgba(43,33,29,0.12)',
  },
  actionText: { ...tokens.typography.captionMedium, color: tokens.colors.ink },
});
