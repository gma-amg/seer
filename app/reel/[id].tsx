import React, { useState } from 'react';
import {
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CategoryBadge } from '@/components/CategoryBadge';
import { LineArt } from '@/components/LineArt';
import { StateView } from '@/components/StateView';
import { EyeE } from '@/components/Brand';
import { OrianeDataPreview } from '@/components/OrianeDataPreview';
import { useReelsStore } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';

export default function ReelDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getReelById } = useReelsStore();
  const reel = id ? getReelById(id) : undefined;
  const [checked, setChecked] = useState<string[]>([]);
  const [imageFailed, setImageFailed] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      setLinkError(true);
    }
  };
  if (!reel)
    return (
      <View style={styles.content}>
        <StateView
          variant="empty"
          title="Not in your scrapbook yet."
          actionLabel="Back to Home"
          onAction={() => router.replace('/')}
        />
      </View>
    );
  const detail = reel.details;
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ headerTitle: '' }} />
      <View
        style={[
          styles.hero,
          { backgroundColor: tokens.colors.category[reel.category].bg },
        ]}
      >
        {reel.orianeData?.thumbnailMediaUrl && !imageFailed ? (
          <Image
            source={{ uri: reel.orianeData.thumbnailMediaUrl }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <LineArt category={reel.category} width={220} height={165} />
        )}
        <View style={styles.heroBadge}>
          <CategoryBadge category={reel.category} />
        </View>
      </View>
      <Text style={styles.title}>{reel.title}</Text>
      <View style={styles.creatorRow}>
        <Text style={styles.caption}>by {reel.creatorHandle} ·</Text>
        <Pressable
          onPress={() => openLink(reel.sourceUrl)}
          accessibilityRole="link"
          style={styles.textButton}
        >
          <Text style={styles.link}>open original</Text>
        </Pressable>
      </View>
      {linkError && (
        <Text accessibilityRole="alert" style={styles.caption}>
          Could not open the link. Please try again.
        </Text>
      )}
      <Text style={styles.body}>{reel.summary}</Text>
      {detail.kind === 'recipe' && (
        <>
          {detail.ingredients.length > 0 && (
            <View style={styles.chips}>
              <Tag text={detail.prepMinutes + ' min prep'} />
              <Tag text={detail.servings + ' servings'} />
            </View>
          )}
          <View style={styles.readTag}>
            <EyeE size={18} />
            <Text style={styles.caption}>
              {reel.orianeIndexed ? 'Seer read this' : 'Your notes'} · prices are
              estimates
            </Text>
          </View>
          <Text style={styles.section}>Ingredients</Text>
          {detail.ingredients.length === 0 && (
            <Text style={styles.caption}>
              Ingredients and recipe timings have not been added yet.
            </Text>
          )}
          <View>
            {detail.ingredients.map((ingredient, index) => {
              const key = String(index);
              const done = checked.includes(key);
              const toggle = () =>
                setChecked((previous) =>
                  previous.includes(key)
                    ? previous.filter((value) => value !== key)
                    : [...previous, key],
                );
              return (
                <Pressable
                  key={key}
                  accessibilityRole="checkbox"
                  aria-checked={done}
                  accessibilityLabel={ingredient.name}
                  onPress={toggle}
                  onKeyDown={
                    Platform.OS === 'web'
                      ? (event) => {
                          // RN Web handles Space for buttons, not checkbox roles.
                          if (event.nativeEvent.key === ' ' || event.nativeEvent.key === 'Spacebar') {
                            event.preventDefault();
                            if (!event.nativeEvent.repeat) toggle();
                          }
                        }
                      : undefined
                  }
                  style={styles.ingredient}
                >
                  <View style={[styles.checkbox, done && styles.checkboxDone]}>
                    {done && (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={tokens.colors.surface}
                      />
                    )}
                  </View>
                  <View style={styles.flex}>
                    <Text
                      style={[
                        styles.ingredientName,
                        done && styles.checkedText,
                      ]}
                    >
                      {ingredient.name}
                    </Text>
                    <Text style={styles.caption}>{ingredient.quantity}</Text>
                  </View>
                  <Text style={styles.price}>
                    {ingredient.estimatedAed > 0
                      ? 'AED ' + ingredient.estimatedAed.toFixed(2)
                      : 'Not estimated'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.bag}>
            <View style={styles.bagGlow} />
            <View style={styles.bagSurface}>
              <Text style={styles.caption}>Estimated ingredients total</Text>
              <Text style={styles.title}>
                {detail.estimatedTotalAed > 0
                  ? 'AED ' + detail.estimatedTotalAed.toFixed(2)
                  : 'Not estimated yet'}
              </Text>
              {detail.ingredients.length > 0 && (
                <Text style={styles.caption}>
                  {checked.length} of {detail.ingredients.length} ingredients
                  checked
                </Text>
              )}
            </View>
          </View>
          <Text style={styles.section}>Make it yours</Text>
          {detail.steps.map((step, i) => (
            <View key={i} style={styles.step}>
              <Text style={styles.stepNumber}>{i + 1}</Text>
              <Text style={[styles.body, styles.flex]}>{step}</Text>
            </View>
          ))}
        </>
      )}
      {detail.kind === 'course' && (
        <>
          <Text style={styles.section}>Something to learn</Text>
          {detail.courses.map((course, i) => (
            <Pressable
              key={i}
              onPress={() => openLink(course.url)}
              accessibilityRole="link"
              style={styles.card}
            >
              <Text style={styles.heading}>{course.title}</Text>
              <Text style={styles.caption}>
                {course.provider} · {course.duration}
              </Text>
              <Text style={styles.body}>{course.audience}</Text>
              <Text style={styles.link}>
                {course.costLabel} · Explore course
              </Text>
            </Pressable>
          ))}
          <Text style={styles.section}>Little takeaways</Text>
          {detail.keyTakeaways.map((text, i) => (
            <Text key={i} style={styles.body}>
              {text}
            </Text>
          ))}
        </>
      )}
      {detail.kind === 'place' && (
        <>
          <Text style={styles.section}>{detail.placeName}</Text>
          <Text style={styles.body}>
            {[detail.area, detail.city].filter(Boolean).join(', ') ||
              'Location not added yet'}
          </Text>
          <Text style={styles.heading}>{reel.highlightMeta}</Text>
          <Pressable
            onPress={() => openLink(detail.googleMapsUrl)}
            accessibilityRole="link"
            style={styles.button}
          >
            <Ionicons
              name="navigate-outline"
              size={18}
              color={tokens.colors.link}
            />
            <Text style={styles.link}>Open in Google Maps</Text>
          </Pressable>
          {detail.menuHighlights && (
            <Text style={styles.section}>Worth a try</Text>
          )}
          {detail.menuHighlights?.map((dish, i) => (
            <View key={i} style={styles.ingredient}>
              <Text style={[styles.body, styles.flex]}>{dish.item}</Text>
              <Text style={styles.price}>AED {dish.priceAed}</Text>
            </View>
          ))}
          {detail.bookingLinks?.map((booking, i) => (
            <Pressable
              key={i}
              onPress={() => openLink(booking.url)}
              accessibilityRole="link"
              style={styles.card}
            >
              <Text style={styles.heading}>{booking.provider}</Text>
              <Text style={styles.caption}>{booking.availabilityNote}</Text>
              <Text style={styles.link}>
                From AED {booking.priceAed} · View stay
              </Text>
            </Pressable>
          ))}
        </>
      )}
      {detail.kind === 'itinerary' && (
        <>
          <View style={styles.chips}>
            {detail.destination ? <Tag text={detail.destination} /> : null}
            {detail.estimatedBudgetAed > 0 && (
              <Tag text={detail.daysCount + ' days'} />
            )}
          </View>
          <Text style={styles.heading}>
            {detail.estimatedBudgetAed > 0
              ? 'Est. AED ' + detail.estimatedBudgetAed + ' for your trip'
              : 'Trip budget not estimated yet'}
          </Text>
          {detail.stops.map((stop) => (
            <View key={stop.id} style={styles.card}>
              <Text style={styles.caption}>
                Day {stop.day} · {stop.timeSlot}
              </Text>
              <Text style={styles.heading}>{stop.title}</Text>
              <Text style={styles.caption}>{stop.area}</Text>
              <Text style={styles.body}>{stop.note}</Text>
              <Text style={styles.caption}>
                {stop.estimatedAed > 0
                  ? 'Est. AED ' + stop.estimatedAed
                  : 'Price not estimated'}
              </Text>
            </View>
          ))}
          <Pressable
            onPress={() => router.push('/map')}
            accessibilityRole="button"
            style={styles.button}
          >
            <Text style={styles.link}>See your saved places on the map</Text>
          </Pressable>
        </>
      )}
      {reel.orianeData && (
        <OrianeDataPreview
          data={reel.orianeData}
          creatorHandle={reel.creatorHandle}
        />
      )}
    </ScrollView>
  );
}
function Tag({ text }: { text: string }) {
  return (
    <View style={styles.tag}>
      <Text style={styles.caption}>{text}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: tokens.colors.background },
  content: { padding: 20, paddingBottom: 48, gap: 16 },
  hero: {
    height: 252,
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadge: { position: 'absolute', left: 16, bottom: 16 },
  title: { ...tokens.typography.title, color: tokens.colors.textPrimary },
  section: {
    ...tokens.typography.section,
    color: tokens.colors.textPrimary,
    marginTop: 20,
  },
  heading: { ...tokens.typography.heading, color: tokens.colors.textPrimary },
  body: { ...tokens.typography.body, color: tokens.colors.textPrimary },
  caption: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  creatorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: -8,
  },
  textButton: { minHeight: 44, justifyContent: 'center' },
  link: {
    ...tokens.typography.small,
    color: tokens.colors.link,
    textDecorationLine: 'underline',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    backgroundColor: tokens.colors.surface,
  },
  readTag: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ingredient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border,
    paddingVertical: 16,
    minHeight: 64,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: tokens.colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: tokens.colors.success,
    borderColor: tokens.colors.success,
  },
  flex: { flex: 1 },
  ingredientName: {
    ...tokens.typography.small,
    color: tokens.colors.textPrimary,
  },
  checkedText: {
    textDecorationLine: 'line-through',
    color: tokens.colors.textSecondary,
  },
  price: { ...tokens.typography.cardTitle, color: tokens.colors.textPrimary },
  bag: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: tokens.colors.category.recipe.bg,
  },
  bagGlow: {
    position: 'absolute',
    left: 40,
    bottom: 0,
    backgroundColor: tokens.colors.category.recipe.glow2,
    width: 120,
    height: 120,
    borderRadius: 99,
    filter: 'blur(22px)',
  },
  bagSurface: {
    padding: 24,
    gap: 8,
    backgroundColor: tokens.colors.glass,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: tokens.colors.surface,
  },
  step: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  stepNumber: {
    ...tokens.typography.heading,
    color: tokens.colors.textSecondary,
    width: 24,
    paddingTop: 2,
  },
  card: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    backgroundColor: tokens.colors.surface,
    gap: 8,
  },
  button: {
    minHeight: 52,
    padding: 12,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    backgroundColor: tokens.colors.surface,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
