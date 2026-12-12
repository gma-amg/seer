import React, { useState } from 'react';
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
import { tokens } from '@/theme/tokens';
import { CourseDetails, ReelItem } from '@/types/reel';

interface CourseDetailContentProps {
  reel: ReelItem;
  details: CourseDetails;
}

export function CourseDetailContent({
  reel,
  details,
}: CourseDetailContentProps) {
  const [completedCourses, setCompletedCourses] = useState<
    Record<string, boolean>
  >({});

  const thumb = reel.orianeData?.thumbnailMediaUrl;
  const completedCount = details.courses.filter(
    (c) => completedCourses[c.title],
  ).length;

  const toggleCourse = (title: string) => {
    setCompletedCourses((prev) => ({ ...prev, [title]: !prev[title] }));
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
              <View style={styles.topicPill}>
                <Text style={styles.topicPillText}>{details.topic}</Text>
              </View>
            </View>
            <Text style={styles.title}>{reel.title}</Text>
            <Text style={styles.meta}>
              {reel.creatorHandle} · {details.courses.length} course
              {details.courses.length === 1 ? '' : 's'}
              {completedCount > 0 ? ` · ${completedCount} done` : ''}
            </Text>
          </View>
        </View>

        {reel.summary ? (
          <Text style={styles.bodyText}>{reel.summary}</Text>
        ) : null}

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
        </View>
      </View>

      {details.keyTakeaways.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Key Takeaways</Text>
          {details.keyTakeaways.map((tip, idx) => (
            <View key={`${idx}-${tip}`} style={styles.takeawayRow}>
              <Ionicons
                name="bulb-outline"
                size={16}
                color={tokens.colors.accent}
              />
              <Text style={styles.takeawayText}>{tip}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Courses & Certificates</Text>
        {details.courses.length === 0 ? (
          <Text style={styles.meta}>
            No structured course links were extracted from this reel yet. Check
            the caption or transcript below for mentioned programs.
          </Text>
        ) : (
          details.courses.map((course, idx) => {
          const isDone = Boolean(completedCourses[course.title]);
          return (
            <View key={`${idx}-${course.title}`} style={styles.courseCard}>
              <View style={styles.courseTopRow}>
                <View style={styles.courseHeaderText}>
                  <Text style={styles.providerText}>{course.provider}</Text>
                  <Text
                    style={[
                      styles.courseTitle,
                      isDone && styles.completedText,
                    ]}
                  >
                    {course.title}
                  </Text>
                </View>
                <Pressable
                  onPress={() => toggleCourse(course.title)}
                  style={[styles.donePill, isDone && styles.donePillActive]}
                >
                  <Ionicons
                    name={isDone ? 'checkmark-circle' : 'ellipse-outline'}
                    size={15}
                    color={
                      isDone ? tokens.colors.success : tokens.colors.textMuted
                    }
                  />
                  <Text
                    style={[
                      styles.donePillText,
                      isDone && styles.donePillTextActive,
                    ]}
                  >
                    {isDone ? 'Done' : 'Track'}
                  </Text>
                </Pressable>
              </View>

              <Text style={styles.audienceText}>
                Who it’s for: {course.audience}
              </Text>

              <View style={styles.courseMetaRow}>
                <View style={styles.metaChip}>
                  <Ionicons
                    name="time-outline"
                    size={13}
                    color={tokens.colors.textSecondary}
                  />
                  <Text style={styles.metaChipText}>{course.duration}</Text>
                </View>
                <View style={styles.metaChip}>
                  <Ionicons
                    name="pricetag-outline"
                    size={13}
                    color={tokens.colors.textSecondary}
                  />
                  <Text style={styles.metaChipText}>{course.costLabel}</Text>
                </View>
              </View>

              <Pressable
                style={styles.primaryBtn}
                onPress={() => Linking.openURL(course.url)}
              >
                <Text style={styles.primaryBtnText}>Open Course</Text>
                <Ionicons
                  name="open-outline"
                  size={14}
                  color={tokens.colors.surface}
                />
              </Pressable>
            </View>
          );
        })
        )}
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
  topicPill: {
    backgroundColor: tokens.colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: tokens.radius.pill,
  },
  topicPillText: {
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
  takeawayRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  takeawayText: {
    flex: 1,
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
  },
  courseCard: {
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.md,
    padding: tokens.spacing.md,
    gap: tokens.spacing.sm,
    backgroundColor: tokens.colors.background,
  },
  courseTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: tokens.spacing.sm,
  },
  courseHeaderText: {
    flex: 1,
    gap: 2,
  },
  providerText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  courseTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: tokens.colors.textMuted,
  },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  donePillActive: {
    backgroundColor: tokens.colors.successBg,
    borderColor: tokens.colors.success,
  },
  donePillText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  donePillTextActive: {
    color: tokens.colors.success,
    fontWeight: '600',
  },
  audienceText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
  },
  courseMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: tokens.colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  metaChipText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: tokens.colors.accent,
    paddingVertical: 9,
    borderRadius: tokens.radius.sm,
  },
  primaryBtnText: {
    ...tokens.typography.caption,
    color: tokens.colors.surface,
    fontWeight: '600',
  },
});
