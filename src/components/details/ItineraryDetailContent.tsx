import React, { useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CategoryBadge } from '@/components/CategoryBadge';
import { VaultMap } from '@/components/VaultMap';
import { tokens } from '@/theme/tokens';
import { ItineraryDetails, ItineraryStop, ReelItem } from '@/types/reel';
import { extractMapPins } from '@/utils/mapPins';

interface ItineraryDetailContentProps {
  reel: ReelItem;
  details: ItineraryDetails;
}

function getStopMapsUrl(stop: ItineraryStop, destination: string): string {
  if (stop.latitude != null && stop.longitude != null) {
    return `https://www.google.com/maps/search/?api=1&query=${stop.latitude},${stop.longitude}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${stop.title} ${stop.area} ${destination}`,
  )}`;
}

export function ItineraryDetailContent({
  reel,
  details,
}: ItineraryDetailContentProps) {
  const [selectedDay, setSelectedDay] = useState<'all' | number>('all');
  const [visitedStops, setVisitedStops] = useState<Record<string, boolean>>({});

  const thumb = reel.orianeData?.thumbnailMediaUrl;

  const days = useMemo(() => {
    const unique = Array.from(new Set(details.stops.map((s) => s.day))).sort(
      (a, b) => a - b,
    );
    return unique;
  }, [details.stops]);

  const visibleStops = useMemo(() => {
    if (selectedDay === 'all') return details.stops;
    return details.stops.filter((s) => s.day === selectedDay);
  }, [details.stops, selectedDay]);

  const stopsByDay = useMemo(() => {
    const map = new Map<number, ItineraryStop[]>();
    for (const stop of visibleStops) {
      const list = map.get(stop.day) ?? [];
      list.push(stop);
      map.set(stop.day, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [visibleStops]);

  const pins = useMemo(() => extractMapPins([reel]), [reel]);

  const visitedCount = useMemo(
    () => details.stops.filter((s) => visitedStops[s.id]).length,
    [details.stops, visitedStops],
  );

  const toggleStop = (id: string) => {
    setVisitedStops((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      <View style={styles.card}>
        <View style={styles.heroRow}>
          {thumb ? (
            <Image
              source={{ uri: thumb }}
              style={styles.heroThumb}
              resizeMode="cover"
            />
          ) : null}
          <View style={styles.heroMeta}>
            <View style={styles.badgeRow}>
              <CategoryBadge category={reel.category} />
              <View style={styles.destPill}>
                <Text style={styles.destPillText}>{details.destination}</Text>
              </View>
            </View>
            <Text style={styles.title}>{reel.title}</Text>
            <Text style={styles.meta}>
              {reel.creatorHandle} · {details.daysCount} day
              {details.daysCount === 1 ? '' : 's'} · {details.stops.length} stops
            </Text>
          </View>
        </View>

        {reel.summary ? (
          <Text style={styles.bodyText}>{reel.summary}</Text>
        ) : null}

        <View style={styles.statRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {details.estimatedBudgetAed > 0
                ? `~AED ${details.estimatedBudgetAed}`
                : 'TBD'}
            </Text>
            <Text style={styles.statLabel}>Est. Budget</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {visitedCount}/{details.stops.length}
            </Text>
            <Text style={styles.statLabel}>Visited</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {details.daysCount}d
            </Text>
            <Text style={styles.statLabel}>Duration</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          {reel.isDemoSeed ? (
            <View style={styles.secondaryBtn}>
              <Ionicons
                name="information-circle-outline"
                size={15}
                color={tokens.colors.textMuted}
              />
              <Text style={styles.meta}>Demo sample reel</Text>
            </View>
          ) : (
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => Linking.openURL(reel.sourceUrl)}
            >
              <Ionicons
                name="play-circle-outline"
                size={15}
                color={tokens.colors.textPrimary}
              />
              <Text style={styles.secondaryBtnText}>Original Reel</Text>
            </Pressable>
          )}
          {visitedCount > 0 ? (
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => setVisitedStops({})}
            >
              <Ionicons
                name="refresh-outline"
                size={15}
                color={tokens.colors.textPrimary}
              />
              <Text style={styles.secondaryBtnText}>Reset Stops</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {pins.length > 0 ? (
        <View style={styles.mapSection}>
          <Text style={styles.sectionTitle}>Route Map</Text>
          <VaultMap pins={pins} height={190} />
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Day-by-Day Schedule</Text>

        {days.length > 1 ? (
          <View style={styles.dayFilterRow}>
            <Pressable
              style={[
                styles.dayChip,
                selectedDay === 'all' && styles.dayChipActive,
              ]}
              onPress={() => setSelectedDay('all')}
            >
              <Text
                style={[
                  styles.dayChipText,
                  selectedDay === 'all' && styles.dayChipTextActive,
                ]}
              >
                All Days
              </Text>
            </Pressable>
            {days.map((day) => (
              <Pressable
                key={day}
                style={[
                  styles.dayChip,
                  selectedDay === day && styles.dayChipActive,
                ]}
                onPress={() => setSelectedDay(day)}
              >
                <Text
                  style={[
                    styles.dayChipText,
                    selectedDay === day && styles.dayChipTextActive,
                  ]}
                >
                  Day {day}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {stopsByDay.map(([day, stops]) => (
          <View key={day} style={styles.dayGroup}>
            <Text style={styles.dayHeading}>Day {day}</Text>
            {stops.map((stop) => {
              const isVisited = Boolean(visitedStops[stop.id]);
              return (
                <View key={stop.id} style={styles.stopCard}>
                  <Pressable
                    style={styles.stopHeader}
                    onPress={() => toggleStop(stop.id)}
                  >
                    <Ionicons
                      name={isVisited ? 'checkbox' : 'square-outline'}
                      size={20}
                      color={
                        isVisited
                          ? tokens.colors.accent
                          : tokens.colors.textMuted
                      }
                    />
                    <View style={styles.stopInfo}>
                      <Text style={styles.timeSlot}>
                        {stop.timeSlot} · {stop.area}
                      </Text>
                      <Text
                        style={[
                          styles.stopTitle,
                          isVisited && styles.visitedText,
                        ]}
                      >
                        {stop.title}
                      </Text>
                      {stop.note ? (
                        <Text style={styles.stopNote}>{stop.note}</Text>
                      ) : null}
                    </View>
                    <Text style={styles.stopCost}>
                      {stop.estimatedAed > 0
                        ? `~AED ${stop.estimatedAed}`
                        : details.estimatedBudgetAed > 0
                          ? 'Free'
                          : 'TBD'}
                    </Text>
                  </Pressable>

                  <View style={styles.stopActions}>
                    <Pressable
                      style={styles.mapLinkBtn}
                      onPress={() =>
                        Linking.openURL(
                          getStopMapsUrl(stop, details.destination),
                        )
                      }
                    >
                      <Ionicons
                        name="navigate-outline"
                        size={13}
                        color={tokens.colors.accent}
                      />
                      <Text style={styles.mapLinkText}>Google Maps</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.sm,
  },
  mapSection: {
    gap: tokens.spacing.sm,
  },
  heroRow: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
    alignItems: 'flex-start',
  },
  heroThumb: {
    width: 72,
    height: 92,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  heroMeta: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  destPill: {
    backgroundColor: tokens.colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: tokens.radius.pill,
  },
  destPillText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  title: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
  },
  sectionTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  meta: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  bodyText: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
  },
  statRow: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    marginTop: 4,
  },
  statBox: {
    flex: 1,
    backgroundColor: tokens.colors.surfaceMuted,
    borderRadius: tokens.radius.sm,
    paddingVertical: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.sm,
    alignItems: 'center',
  },
  statValue: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  statLabel: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.sm,
    marginTop: 4,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 8,
    borderRadius: tokens.radius.sm,
  },
  secondaryBtnText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  dayFilterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dayChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  dayChipActive: {
    backgroundColor: tokens.colors.accent,
  },
  dayChipText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  dayChipTextActive: {
    color: tokens.colors.surface,
    fontWeight: '600',
  },
  dayGroup: {
    gap: tokens.spacing.sm,
    marginTop: 4,
  },
  dayHeading: {
    ...tokens.typography.micro,
    color: tokens.colors.accent,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  stopCard: {
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.md,
    gap: 8,
    backgroundColor: tokens.colors.background,
  },
  stopHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: tokens.spacing.sm,
  },
  stopInfo: {
    flex: 1,
    gap: 2,
  },
  timeSlot: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  stopTitle: {
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    fontWeight: '600',
  },
  visitedText: {
    textDecorationLine: 'line-through',
    color: tokens.colors.textMuted,
  },
  stopNote: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  stopCost: {
    ...tokens.typography.caption,
    color: tokens.colors.accent,
    fontWeight: '600',
  },
  stopActions: {
    flexDirection: 'row',
    paddingLeft: 28,
  },
  mapLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  mapLinkText: {
    ...tokens.typography.micro,
    color: tokens.colors.accent,
    fontWeight: '600',
  },
});
