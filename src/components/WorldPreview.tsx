import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '@/theme/tokens';
import { MapPin } from '@/utils/mapPins';

/** A deliberately illustrative cover; the full map uses real saved coordinates. */
export function WorldPreview({
  pins,
  trips,
  onPress,
}: {
  pins: MapPin[];
  trips: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`Open map with ${pins.length} saved pins and ${trips} trips`}
    >
      <Svg
        width="100%"
        height="180"
        viewBox="0 0 350 180"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
        accessible={false}
      >
        <Path
          d="M40 0 L72 180 M151 0 L130 180 M251 0 L285 180 M0 58 L350 41 M0 101 L350 86 M0 154 L350 140"
          fill="none"
          stroke="#F0ECE6"
          strokeWidth="1.2"
        />
        <Path
          d="M0 138 C60 113 103 170 176 135 S280 80 350 102"
          fill="none"
          stroke={tokens.colors.link}
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <Path
          d="M0 144 C60 119 103 176 176 141 S280 86 350 108"
          fill="none"
          stroke={tokens.colors.link}
          strokeOpacity="0.25"
          strokeWidth="1"
        />
        <Path
          d="M195 20 C231 5 254 39 227 57 C195 72 172 47 195 20 Z"
          fill="none"
          stroke={tokens.colors.success}
          strokeDasharray="3 3"
        />
      </Svg>
      {pins.length > 0 ? (
        <>
          <View style={styles.labelRow}>
            <View style={styles.pin}>
              <Ionicons
                name="cafe-outline"
                size={15}
                color={tokens.colors.link}
              />
            </View>
            <View style={styles.label}>
              <Text numberOfLines={1} style={styles.labelText}>
                {pins[0].title}
              </Text>
            </View>
          </View>
          <View style={[styles.pin, styles.secondPin]}>
            <Ionicons
              name="navigate-outline"
              size={15}
              color={tokens.colors.link}
            />
          </View>
          <View style={styles.cluster}>
            <Text style={styles.clusterText}>{pins.length}</Text>
          </View>
        </>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Your next adventure starts with a pin.
          </Text>
        </View>
      )}
      <Text style={styles.caption}>
        {pins.length} {pins.length === 1 ? 'pin' : 'pins'} · {trips}{' '}
        {trips === 1 ? 'trip' : 'trips'} saved
      </Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: {
    height: 180,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: 24,
    overflow: 'hidden',
  },
  pin: {
    width: 30,
    height: 30,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: tokens.colors.link,
    backgroundColor: tokens.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(43,33,29,0.08)',
  },
  labelRow: {
    position: 'absolute',
    top: 34,
    left: '16%',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    maxWidth: '62%',
  },
  label: {
    backgroundColor: tokens.colors.surface,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexShrink: 1,
  },
  labelText: { ...tokens.typography.caption, color: tokens.colors.textPrimary },
  secondPin: { position: 'absolute', top: 90, right: '20%' },
  cluster: {
    position: 'absolute',
    top: 112,
    left: '32%',
    width: 32,
    height: 32,
    borderRadius: 99,
    backgroundColor: tokens.colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clusterText: {
    fontFamily: tokens.fonts.bold,
    fontSize: 12,
    color: tokens.colors.surface,
  },
  caption: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyText: {
    ...tokens.typography.small,
    color: tokens.colors.textSecondary,
    backgroundColor: tokens.colors.surface,
  },
});
