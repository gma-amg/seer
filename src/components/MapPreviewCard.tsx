import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PressScale } from '@/components/ui/Buttons';
import { Icon, IconName } from '@/components/ui/Icon';
import { tokens } from '@/theme/tokens';

interface MapPreviewCardProps {
  /** Label shown next to the first pin (e.g. a saved café). */
  featuredLabel?: string;
  /** Number shown in the ink cluster. Hidden when 0. */
  clusterCount: number;
  caption: string;
  onPress: () => void;
}

/** Illustrated "Your world" card: streets, river, park and a few category pins. */
export function MapPreviewCard({ featuredLabel, clusterCount, caption, onPress }: MapPreviewCardProps) {
  return (
    <PressScale
      onPress={onPress}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`Open your map. ${caption}`}
    >
      <Svg width="100%" height="100%" viewBox="0 0 350 180" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <Path
          d="M40 0 L70 180 M150 0 L130 180 M250 0 L280 180 M0 58 L350 40 M0 100 L350 86 M0 150 L350 140"
          fill="none"
          stroke={tokens.colors.mapStreet}
          strokeWidth={1.2}
        />
        <Path d="M-10 140 C 60 112, 110 160, 180 124 S 300 86, 360 104" fill="none" stroke={tokens.colors.cobalt} strokeWidth={1.2} opacity={0.45} />
        <Path d="M-10 146 C 60 118, 110 166, 180 130 S 300 92, 360 110" fill="none" stroke={tokens.colors.cobalt} strokeWidth={1.2} opacity={0.25} />
        <Path d="M192 18 C 230 8, 250 36, 226 56 C 202 70, 172 48, 192 18 Z" fill="none" stroke={tokens.colors.sage} strokeWidth={1.2} strokeDasharray="3 3" />
      </Svg>

      <View style={[styles.pinRow, { left: 56, top: 34 }]}>
        <MapPin icon="cup" ring={tokens.colors.cobalt} />
        {featuredLabel ? (
          <Text style={styles.label} numberOfLines={1}>
            {featuredLabel}
          </Text>
        ) : null}
      </View>
      <MapPin icon="bowl" ring={tokens.colors.tomato} style={{ position: 'absolute', left: 180, top: 88 }} />
      <MapPin icon="navigate" ring={tokens.colors.category.itinerary.ring} iconColor={tokens.colors.ink} style={{ position: 'absolute', left: 270, top: 30 }} />
      {clusterCount > 0 ? (
        <View style={styles.cluster}>
          <Text style={styles.clusterText}>{clusterCount}</Text>
        </View>
      ) : null}
      <Text style={styles.caption}>{caption}</Text>
    </PressScale>
  );
}

export function MapPin({
  icon,
  ring,
  iconColor,
  style,
}: {
  icon: IconName;
  ring: string;
  iconColor?: string;
  style?: object;
}) {
  return (
    <View style={[styles.pin, { borderColor: ring }, style]}>
      <Icon name={icon} size={15} color={iconColor ?? ring} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 180,
    borderRadius: tokens.radius.lg,
    overflow: 'hidden',
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
  },
  pinRow: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pin: {
    width: 30,
    height: 30,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.white,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 6px 14px rgba(43,33,29,0.10)',
  },
  label: {
    ...tokens.typography.captionMedium,
    color: tokens.colors.ink,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: tokens.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    maxWidth: 170,
    overflow: 'hidden',
  },
  cluster: {
    position: 'absolute',
    left: 110,
    top: 112,
    width: 32,
    height: 32,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clusterText: {
    fontFamily: tokens.fonts.uiBold,
    fontSize: 12,
    color: tokens.colors.white,
  },
  caption: {
    position: 'absolute',
    left: 14,
    bottom: 12,
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
});
