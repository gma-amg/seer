import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Ionicons } from '@expo/vector-icons';
import { StateView } from '@/components/StateView';
import { useReelsStore } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';
import { MustTryDish } from '@/types/reel';

export default function MustTryDishesScreen() {
  const router = useRouter();
  const { mustTryDishes, toggleDishTried, toggleMustTryDish } = useReelsStore();

  const grouped = useMemo(() => {
    const map = new Map<
      string,
      { reelId: string; placeName: string; city: string; dishes: MustTryDish[] }
    >();
    for (const dish of mustTryDishes) {
      const key = `${dish.reelId}::${dish.placeName}`;
      const existing = map.get(key);
      if (existing) {
        existing.dishes.push(dish);
      } else {
        map.set(key, {
          reelId: dish.reelId,
          placeName: dish.placeName,
          city: dish.city,
          dishes: [dish],
        });
      }
    }
    return Array.from(map.values());
  }, [mustTryDishes]);

  const triedCount = mustTryDishes.filter((d) => d.tried).length;

  return (
    <SafeAreaView style={styles.scroll} edges={['top']}>
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
    >
      <ScreenHeader
        showBack
        eyebrow="From your places"
        title="Must-try dishes"
        caption="Every dish you mark as Must-Try on a place is collected here, grouped by place."
        right={
          <View style={styles.countPill}>
            <Text style={styles.countText}>
              {triedCount}/{mustTryDishes.length} tried
            </Text>
          </View>
        }
      />

      {grouped.length === 0 ? (
        <StateView
          variant="empty"
          title="No must-try dishes yet"
          description="Open any food place in your Vault and tap 'Add to Must-Try' on menu items you want to try."
          actionLabel="Browse Places"
          onAction={() => router.push('/folder/place')}
        />
      ) : (
        grouped.map((group) => (
          <View key={`${group.reelId}-${group.placeName}`} style={styles.card}>
            <Pressable
              style={styles.placeHeader}
              onPress={() => router.push(`/reel/${group.reelId}`)}
            >
              <View style={styles.placeHeaderLeft}>
                <Ionicons
                  name="restaurant-outline"
                  size={16}
                  color={tokens.colors.category.place.text}
                />
                <View>
                  <Text style={styles.placeTitle}>{group.placeName}</Text>
                  <Text style={styles.meta}>{group.city}</Text>
                </View>
              </View>
              <View style={styles.openPlacePill}>
                <Text style={styles.openPlaceText}>Open Place</Text>
                <Ionicons
                  name="chevron-forward"
                  size={13}
                  color={tokens.colors.textSecondary}
                />
              </View>
            </Pressable>

            {group.dishes.map((dish) => (
              <View key={dish.id} style={styles.dishRow}>
                <Pressable
                  style={styles.dishLeft}
                  onPress={() => toggleDishTried(dish.id)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: dish.tried }}
                >
                  <Ionicons
                    name={dish.tried ? 'checkbox' : 'square-outline'}
                    size={20}
                    color={
                      dish.tried
                        ? tokens.colors.success
                        : tokens.colors.textMuted
                    }
                  />
                  <View style={styles.dishTextWrap}>
                    <Text
                      style={[
                        styles.dishName,
                        dish.tried && styles.dishNameTried,
                      ]}
                    >
                      {dish.dishName}
                    </Text>
                    <Text style={styles.meta}>{dish.priceLabel}</Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() =>
                    toggleMustTryDish({
                      reelId: dish.reelId,
                      placeName: dish.placeName,
                      city: dish.city,
                      dishName: dish.dishName,
                      priceLabel: dish.priceLabel,
                    })
                  }
                  hitSlop={8}
                  accessibilityLabel={`Remove ${dish.dishName}`}
                >
                  <Ionicons
                    name="trash-outline"
                    size={16}
                    color={tokens.colors.textMuted}
                  />
                </Pressable>
              </View>
            ))}
          </View>
        ))
      )}
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: tokens.colors.bg,
  },
  container: {
    padding: tokens.spacing.lg,
    paddingBottom: tokens.spacing.xxl,
    gap: tokens.spacing.md,
  },
  summaryCard: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.xs,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing.sm,
  },
  title: {
    ...tokens.typography.title,
    color: tokens.colors.textPrimary,
  },
  subtitle: {
    ...tokens.typography.body,
    color: tokens.colors.textSecondary,
  },
  countPill: {
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 4,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.colors.successBg,
  },
  countText: {
    ...tokens.typography.micro,
    color: tokens.colors.success,
  },
  card: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.sm,
  },
  placeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: tokens.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.surfaceMuted,
  },
  placeHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    flex: 1,
  },
  placeTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  meta: {
    ...tokens.typography.caption,
    color: tokens.colors.textMuted,
  },
  openPlacePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  openPlaceText: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  dishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing.sm,
    paddingVertical: 4,
  },
  dishLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    flex: 1,
  },
  dishTextWrap: {
    flex: 1,
    gap: 1,
  },
  dishName: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  dishNameTried: {
    textDecorationLine: 'line-through',
    color: tokens.colors.textMuted,
  },
});
