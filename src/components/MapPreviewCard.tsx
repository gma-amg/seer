import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { PressScale } from '@/components/ui/Buttons';
import { RawSvg } from '@/components/ui/RawSvg';
import { risoMarkup } from '@/components/ui/Riso';
import { MAP_STICKERS, PAPERCUT_MAP_MARKUP, SCALLOP_POINTS, StickerName } from '@/components/ui/riso/art';
import { tokens } from '@/theme/tokens';

interface MapPreviewCardProps {
  /** Label beside the café pin (a saved place). */
  featuredLabel?: string;
  /** Label beside the scalloped dish pin (a saved recipe). */
  dishLabel?: string;
  caption: string;
  onPress: () => void;
}

const STICKERS: StickerName[] = ['burj', 'palm', 'abra', 'cup'];

const DISH_PIN = `<defs><clipPath id="seerScallop"><polygon points="${SCALLOP_POINTS}"/></clipPath></defs><polygon points="${SCALLOP_POINTS}" fill="#D8452B"/><g clip-path="url(#seerScallop)" transform="translate(4.5 4.5) scale(0.83)"><svg x="0" y="0" width="52" height="52" viewBox="30 20 100 80" preserveAspectRatio="xMidYMid slice">${risoMarkup('pasta')}</svg></g>`;

const PIN_SHADOW = 'drop-shadow(0px 4px 4px rgba(43,33,29,0.25))';
const STICKER_SHADOW = 'drop-shadow(0px 5px 5px rgba(43,33,29,0.22))';

/** "Your world": a tilted papercut map with raised blocks, a creek, landmark stickers and pins. */
export function MapPreviewCard({ featuredLabel, dishLabel, caption, onPress }: MapPreviewCardProps) {
  return (
    <PressScale
      onPress={onPress}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`Open your map. ${caption}`}
    >
      <RawSvg markup={PAPERCUT_MAP_MARKUP} viewBox="0 0 400 300" width={470} height={352} style={styles.map} />

      {STICKERS.map((name) => {
        const s = MAP_STICKERS[name];
        return (
          <RawSvg
            key={name}
            markup={s.markup}
            viewBox={s.viewBox}
            width={s.width}
            height={s.height}
            overflowVisible
            style={{
              position: 'absolute',
              left: s.left,
              top: s.top,
              transform: [{ rotate: `${s.rotate}deg` }],
              filter: STICKER_SHADOW,
            }}
          />
        );
      })}

      <View style={[styles.pinRow, { left: 14, top: 22 }]}>
        <TeardropPin fill={tokens.colors.cobalt} icon="cup" />
        {featuredLabel ? <PinLabel text={featuredLabel} /> : null}
      </View>
      <View style={[styles.pinRow, { left: 236, top: 10 }]}>
        <TeardropPin fill={tokens.riso.inks.yellow} icon="navigate" />
      </View>
      <View style={[styles.pinRow, { left: 206, top: 92 }]}>
        <RawSvg markup={DISH_PIN} viewBox="0 0 52 52" width={52} height={52} style={{ filter: 'drop-shadow(0px 5px 6px rgba(43,33,29,0.25))' }} />
        {dishLabel ? <PinLabel text={dishLabel} style={styles.dishLabel} /> : null}
      </View>

      <View style={styles.caption}>
        <Text style={styles.captionText} numberOfLines={1}>
          {caption}
        </Text>
      </View>
    </PressScale>
  );
}

/** Category map pin: teardrop in the category colour, white ring, thin line icon. */
export function TeardropPin({ fill, icon }: { fill: string; icon: 'cup' | 'navigate' }) {
  return (
    <Svg width={30} height={38} viewBox="0 0 30 38" style={{ filter: PIN_SHADOW }}>
      <Path
        d="M15 37 C 15 37, 2 22, 2 14 A13 13 0 0 1 28 14 C 28 22, 15 37, 15 37 Z"
        fill={fill}
        stroke={tokens.colors.white}
        strokeWidth={2.5}
      />
      <Circle cx={15} cy={14} r={8} fill={tokens.colors.white} />
      {icon === 'cup' ? (
        <Path
          d="M11 11 h7 v3.5 a3.5 3.5 0 0 1 -7 0 z M18 12 h1.2 a1.6 1.6 0 0 1 0 3.2 H18"
          fill="none"
          stroke={fill}
          strokeWidth={1.4}
          strokeLinecap="round"
        />
      ) : (
        <Path d="M10 14 l10 -4 -4 10 -1.6 -4.4 z" fill="none" stroke={tokens.colors.ink} strokeWidth={1.3} strokeLinejoin="round" />
      )}
    </Svg>
  );
}

function PinLabel({ text, style }: { text: string; style?: object }) {
  return (
    <View style={[styles.label, style]}>
      <Text style={styles.labelText} numberOfLines={1}>
        {text.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 230,
    borderRadius: tokens.radius.card,
    overflow: 'hidden',
    backgroundColor: tokens.map.paper,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
  },
  map: {
    position: 'absolute',
    left: -58,
    top: -70,
    transformOrigin: '50% 70%',
    transform: [{ perspective: 700 }, { rotateX: '30deg' }, { rotateZ: '-6deg' }],
  },
  pinRow: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  label: {
    marginTop: 2,
    maxWidth: 150,
    backgroundColor: tokens.map.tagInk,
    paddingLeft: 9,
    paddingRight: 8,
    paddingVertical: 4,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
    boxShadow: '0px 3px 6px rgba(43,33,29,0.2)',
  },
  dishLabel: {
    marginTop: 14,
    maxWidth: 82,
  },
  labelText: {
    fontFamily: tokens.fonts.uiBold,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.6,
    color: tokens.colors.white,
  },
  caption: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    maxWidth: 300,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: tokens.radius.pill,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    boxShadow: '0px 4px 12px rgba(43,33,29,0.08)',
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(10px)' } as object) : null),
  },
  captionText: {
    ...tokens.typography.captionMedium,
    color: tokens.colors.ink,
  },
});
