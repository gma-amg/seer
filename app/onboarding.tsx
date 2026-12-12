import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CircleButton, PrimaryButton, SecondaryButton, TextLink } from '@/components/ui/Buttons';
import { PrintCard, StickyNote, TicketStub } from '@/components/ui/Collage';
import { HandNote } from '@/components/ui/HandNote';
import { SeerLogo } from '@/components/ui/SeerLogo';
import { DropIn, Float, Marquee } from '@/components/onboarding/Motion';
import { GridPaper, ReadStage, SaveStage, SortStage, UseStage } from '@/components/onboarding/Stages';
import { setOnboarded } from '@/utils/onboarding';
import { tokens } from '@/theme/tokens';

/* Copy lives here so it reads as a script. Voice notes: docs/onboarding.md */
const STEPS = [
  {
    eyebrow: '01 · Save',
    title: 'Save it once.',
    body: 'Paste a reel, a TikTok or any link. No folders to pick, no tags to type.',
    tint: '#FBEDC0',
    Stage: SaveStage,
  },
  {
    eyebrow: '02 · Read',
    title: 'Seer watches, so you don’t have to.',
    body: 'It reads the caption, listens to the video and keeps the bit you saved it for.',
    tint: '#DCE7F7',
    Stage: ReadStage,
  },
  {
    eyebrow: '03 · Sort',
    title: 'It files itself.',
    body: 'Recipes, places, trips and ideas land in their own folders, with prices, pins and steps pulled out.',
    tint: '#F9DDE3',
    Stage: SortStage,
  },
  {
    eyebrow: '04 · Use',
    title: 'Then actually use it.',
    body: 'Cook it tonight, book it this weekend, find it in two taps.',
    tint: '#E3EEDC',
    Stage: UseStage,
  },
] as const;

const TICKER = 'watch less · keep more · cook it · book it · go there · learn it · '.replace(/ /g, '\u00A0');

export default function OnboardingScreen() {
  const router = useRouter();
  /** 0 = welcome, 1…4 = steps. */
  const [step, setStep] = useState(0);

  const finish = useCallback(() => {
    setOnboarded(true);
    router.replace('/');
  }, [router]);

  if (step === 0) return <Welcome onStart={() => setStep(1)} onBrowse={finish} />;

  const current = STEPS[step - 1];
  const last = step === STEPS.length;
  const { Stage } = current;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <CircleButton icon="back" accessibilityLabel="Back" onPress={() => setStep((s) => s - 1)} />
        <View style={styles.progress} accessibilityLabel={`Step ${step} of ${STEPS.length}`}>
          {STEPS.map((s, i) => (
            <View key={s.eyebrow} style={[styles.segment, i < step && styles.segmentOn]} />
          ))}
        </View>
        <TextLink label="Skip" onPress={finish} />
      </View>

      <View key={step} style={styles.body}>
        <View style={[styles.stage, { backgroundColor: current.tint }]}>
          <GridPaper color="rgba(43,33,29,0.07)" />
          <Stage />
        </View>

        <DropIn from={12} style={styles.copy}>
          <Text style={styles.eyebrow}>{current.eyebrow.toUpperCase()}</Text>
          <Text style={styles.title} accessibilityRole="header">
            {current.title}
          </Text>
          <Text style={styles.text}>{current.body}</Text>
        </DropIn>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label={last ? 'Open my scrapbook' : 'Next'}
          onPress={last ? finish : () => setStep((s) => s + 1)}
          style={styles.cta}
        />
      </View>
    </SafeAreaView>
  );
}

function Welcome({ onStart, onBrowse }: { onStart: () => void; onBrowse: () => void }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <GridPaper />
      <View style={styles.hero}>
        <Float delay={0} style={styles.fill}>
          <DropIn style={styles.fill} spin={-10} from={-40}>
            <PrintCard art="pasta" w={104} h={112} rotate={-9} style={{ left: 18, top: 20 }} />
          </DropIn>
        </Float>
        <Float delay={600} style={styles.fill}>
          <DropIn style={styles.fill} delay={120} spin={10} from={-40}>
            <PrintCard art="coffee" w={96} h={104} rotate={8} style={{ right: 22, top: 8 }} />
          </DropIn>
        </Float>
        <Float delay={300} style={styles.fill}>
          <DropIn style={styles.fill} delay={240} spin={-8} from={-40}>
            <PrintCard art="torii" w={96} h={104} rotate={6} style={{ left: 30, bottom: 6 }} />
          </DropIn>
        </Float>
        <Float delay={900} style={styles.fill}>
          <DropIn style={styles.fill} delay={360} spin={8} from={-40}>
            <PrintCard art="plant" w={100} h={108} rotate={-6} style={{ right: 26, bottom: 14 }} />
          </DropIn>
        </Float>
        <DropIn style={styles.fill} delay={560} from={-20}>
          <StickyNote text="make this sat!!" rotate={-7} style={{ left: 96, top: 108 }} />
        </DropIn>
        <DropIn style={styles.fill} delay={660} from={-20}>
          <TicketStub name="Kulture House" price="AED 24" area="JBR" rotate={9} style={{ right: 70, top: 112 }} />
        </DropIn>
        <View style={styles.logoWrap} pointerEvents="none">
          <DropIn delay={200} from={10} style={styles.logoCard}>
            <SeerLogo size={64} motion="glance" />
            <HandNote text="hi, i'm seer." size={20} />
          </DropIn>
        </View>
      </View>

      <View style={styles.tape}>
        <Marquee text={TICKER.toUpperCase()} style={styles.tapeText} />
      </View>

      <View style={styles.welcomeCopy}>
        <DropIn delay={300} from={12}>
          <Text style={styles.welcomeTitle} accessibilityRole="header">
            Seer. A <Text style={styles.italic}>new</Text> way to consume your content.
          </Text>
          <Text style={styles.text}>
            Stop saving things just to forget them. Seer reads every reel and link you keep and turns it into something you’ll use.
          </Text>
        </DropIn>
      </View>

      <View style={styles.footer}>
        <PrimaryButton label="Get started" onPress={onStart} style={styles.cta} />
        <SecondaryButton label="Browse first" onPress={onBrowse} style={styles.cta} />
        <Text style={styles.legal}>No account needed to look around. Your saves stay yours.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.colors.bg },
  fill: { ...StyleSheet.absoluteFill },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: tokens.screenMargin,
    paddingTop: 8,
    height: 60,
  },
  progress: { flex: 1, flexDirection: 'row', gap: 6 },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: tokens.colors.hairline,
    transitionDuration: `${tokens.motion.base}ms`,
  } as object,
  segmentOn: { backgroundColor: tokens.colors.ink },
  body: { flex: 1, paddingHorizontal: tokens.screenMargin, paddingTop: 8, gap: 22 },
  stage: { flex: 1, minHeight: 300, borderRadius: 28, overflow: 'hidden' },
  copy: { gap: 8 },
  eyebrow: { ...tokens.typography.tag, color: tokens.colors.tomato, letterSpacing: 1.2 },
  title: { ...tokens.typography.displayXL, color: tokens.colors.ink },
  text: { ...tokens.typography.body, color: tokens.colors.muted },
  footer: { paddingHorizontal: tokens.screenMargin, paddingTop: 18, paddingBottom: 16, gap: 10 },
  cta: { alignSelf: 'stretch' },
  hero: { flex: 1, minHeight: 280 },
  logoWrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  logoCard: {
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 22,
    paddingVertical: 16,
    borderRadius: tokens.radius.lg,
    backgroundColor: 'rgba(255,255,255,0.88)',
    boxShadow: tokens.shadow.folder,
  },
  tape: {
    marginHorizontal: -10,
    paddingVertical: 9,
    backgroundColor: tokens.colors.tomato,
    transform: [{ rotate: '-2deg' }],
  },
  tapeText: { ...tokens.typography.captionMedium, color: tokens.colors.white, letterSpacing: 1.6 },
  welcomeCopy: { paddingHorizontal: tokens.screenMargin, paddingTop: 26 },
  welcomeTitle: { ...tokens.typography.displayXL, color: tokens.colors.ink, marginBottom: 10 },
  italic: { fontFamily: tokens.fonts.displayItalic, color: tokens.colors.tomato },
  legal: { ...tokens.typography.caption, color: tokens.colors.placeholder, textAlign: 'center', marginTop: 2 },
});
