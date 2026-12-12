import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { RisoArt, RisoTile } from './Riso';
import { tokens } from '@/theme/tokens';

/* Collage pieces that peek out of folders. Always rotated, always a soft drop shadow. */

interface Pos {
  rotate?: number;
  style?: StyleProp<ViewStyle>;
}

const SHADOW = '0px 6px 14px rgba(43,33,29,0.12)';
const at = (rotate: number) => ({ position: 'absolute' as const, transform: [{ rotate: `${rotate}deg` }] });

/** White-bordered riso print with a number pill, e.g. "01". */
export function PrintCard({
  art,
  num,
  w = 92,
  h = 100,
  rotate = -6,
  style,
}: Pos & { art: RisoArt; num?: string; w?: number; h?: number }) {
  return (
    <View style={[at(rotate), styles.print, { width: w, height: h }, style]}>
      <RisoTile art={art} width={w - 6} height={h - 6} />
      {num ? (
        <View style={styles.printNum}>
          <Text style={styles.printNumText}>{num}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Handwritten sticky note with a doodled heart-and-arrow. */
export function StickyNote({ text, rotate = 8, style }: Pos & { text: string }) {
  return (
    <View style={[at(rotate), styles.sticky, style]}>
      <Text style={styles.stickyText} numberOfLines={2}>
        {text}
      </Text>
      <Svg width={52} height={30} viewBox="0 0 52 30" style={{ marginTop: 4 }}>
        {[
          'M20 26 C 6 16, 6 6, 13 5 C 18 4, 20 9, 20 11 C 21 7, 25 3, 29 6 C 34 10, 28 19, 20 26 Z',
          'M4 22 L46 6',
          'M40 4 L47 6 L43 12',
          'M6 24 l-3 -4 M8 25 l-4 -1',
        ].map((d) => (
          <Path key={d} d={d} fill="none" stroke="#8A4A1E" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </Svg>
    </View>
  );
}

const TICKET_SCALLOP =
  'M0 0 H74 V2 ' + Array.from({ length: 12 }, () => 'q-3.08 4 -6.17 0').join(' ') + ' Z';

/** Tomato ticket stub with a scalloped tear. */
export function TicketStub({ name, price, area, rotate = 9, style }: Pos & { name: string; price: string; area: string }) {
  return (
    <View style={[at(rotate), styles.ticket, style]}>
      <View style={styles.ticketBody}>
        <Text style={styles.ticketName} numberOfLines={3}>
          {name.toUpperCase()}
        </Text>
        <View style={styles.ticketRule} />
        <View style={styles.ticketRow}>
          <Text style={styles.ticketMeta} numberOfLines={1}>
            {price}
          </Text>
          <Text style={[styles.ticketMeta, styles.ticketArea]} numberOfLines={1}>
            {area.toUpperCase()}
          </Text>
        </View>
      </View>
      <Svg width={74} height={6} viewBox="0 0 74 6">
        <Path d={TICKET_SCALLOP} fill={tokens.colors.tomato} />
      </Svg>
    </View>
  );
}

/** Perforated postage stamp with a small riso print and a value. */
export function Stamp({ art, value, edge = '#F8EDC9', rotate = 8, style }: Pos & { art: RisoArt; value: string; edge?: string }) {
  return (
    <View style={[at(rotate), styles.stamp, style]}>
      <Svg width={66} height={80} viewBox="0 0 66 80" style={StyleSheet.absoluteFill}>
        <Rect x={2} y={2} width={62} height={76} fill="#FFFFFF" />
        <Rect x={2} y={2} width={62} height={76} fill="none" stroke={edge} strokeWidth={5} strokeDasharray="0 6.2" strokeLinecap="round" />
      </Svg>
      <View style={styles.stampArt}>
        <RisoTile art={art} width={52} height={52} bg={tokens.colors.blush} />
      </View>
      <Text style={styles.stampValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

type Chip = [string, string, string];
const DEFAULT_CHIPS: Chip[] = [
  ['#C8553D', 'CLAY 04', '#FFFFFF'],
  ['#E7D8C2', 'OAT 11', '#5B2418'],
  ['#6F9A6B', 'SAGE 12', '#FFFFFF'],
];

/** Paint-chip strip for home / ideas saves. */
export function PaintChips({ chips = DEFAULT_CHIPS, rotate = 7, style }: Pos & { chips?: Chip[] }) {
  return (
    <View style={[at(rotate), styles.chips, style]}>
      {chips.map(([color, label, text]) => (
        <View key={label} style={[styles.chip, { backgroundColor: color }]}>
          <Text style={[styles.chipText, { color: text }]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  print: {
    borderRadius: tokens.riso.printRadius,
    borderWidth: 3,
    borderColor: tokens.colors.white,
    overflow: 'hidden',
    backgroundColor: tokens.colors.white,
    boxShadow: SHADOW,
  },
  printNum: {
    position: 'absolute',
    left: 4,
    top: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.white,
  },
  printNumText: {
    fontFamily: tokens.fonts.uiBold,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.54,
    color: tokens.colors.ink,
  },
  sticky: {
    width: 78,
    height: 82,
    backgroundColor: tokens.collage.stickyNote,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 7,
    boxShadow: SHADOW,
  },
  stickyText: {
    fontFamily: tokens.fonts.hand,
    fontSize: 15,
    lineHeight: 15,
    color: tokens.collage.stickyInk,
  },
  ticket: {
    width: 74,
    filter: 'drop-shadow(0px 6px 10px rgba(43,33,29,0.14))',
  },
  ticketBody: {
    backgroundColor: tokens.colors.tomato,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 6,
  },
  ticketName: {
    fontFamily: tokens.fonts.uiBold,
    fontSize: 9,
    lineHeight: 11,
    letterSpacing: 0.36,
    color: tokens.colors.white,
  },
  ticketRule: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.5)',
    marginTop: 6,
    marginBottom: 4,
  },
  ticketRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  ticketMeta: {
    fontFamily: tokens.fonts.uiBold,
    fontSize: 8,
    lineHeight: 10,
    color: tokens.colors.white,
  },
  ticketArea: {
    flexShrink: 1,
  },
  stamp: {
    width: 66,
    height: 80,
    filter: 'drop-shadow(0px 6px 10px rgba(43,33,29,0.14))',
  },
  stampArt: {
    position: 'absolute',
    left: 7,
    top: 7,
    width: 52,
    height: 52,
    overflow: 'hidden',
  },
  stampValue: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 7,
    textAlign: 'center',
    fontFamily: tokens.fonts.display,
    fontSize: 11,
    lineHeight: 12,
    color: tokens.colors.tomato,
  },
  chips: {
    width: 52,
    backgroundColor: tokens.colors.white,
    paddingTop: 4,
    paddingHorizontal: 4,
    paddingBottom: 12,
    borderRadius: 4,
    gap: 3,
    boxShadow: SHADOW,
  },
  chip: {
    height: 22,
    justifyContent: 'flex-end',
    paddingHorizontal: 5,
    paddingBottom: 2,
  },
  chipText: {
    fontFamily: tokens.fonts.uiBold,
    fontSize: 7,
    lineHeight: 9,
  },
});
