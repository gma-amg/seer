import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle, kit } from '@/components/details/Kit';
import { StateView } from '@/components/StateView';
import { PressScale, TextLink } from '@/components/ui/Buttons';
import { Icon } from '@/components/ui/Icon';
import { RisoTile } from '@/components/ui/Riso';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Tag } from '@/components/ui/Tag';
import { useReelsStore } from '@/context/ReelsContext';
import { tokens } from '@/theme/tokens';
import { MustTryDish } from '@/types/reel';
import { artForReel } from '@/utils/saveArt';

export default function MustTryDishesScreen() {
  const router = useRouter();
  const { mustTryDishes, toggleDishTried, toggleMustTryDish, getReelById } = useReelsStore();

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
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <ScreenHeader
          showBack
          eyebrow="From your places"
          title="Must-try dishes"
          caption="Every dish you mark as Must-Try on a place lands here, grouped by place."
          right={
            mustTryDishes.length > 0 ? (
              <Tag
                label={`${triedCount}/${mustTryDishes.length} tried`}
                variant={triedCount > 0 ? 'reading' : 'default'}
                size="md"
              />
            ) : undefined
          }
        />

        {grouped.length === 0 ? (
          <StateView
            variant="empty"
            title="No must-try dishes yet."
            description="Open a food place and tap “+ Must-Try” on anything you want to order."
            actionLabel="Browse places"
            onAction={() => router.push('/folder/place')}
          />
        ) : (
          <View style={styles.groups}>
            {grouped.map((group) => {
              const reel = getReelById(group.reelId);
              return (
                <View key={`${group.reelId}-${group.placeName}`} style={styles.group}>
                  <PressScale
                    style={styles.placeHeader}
                    onPress={() => router.push(`/reel/${group.reelId}`)}
                    accessibilityRole="link"
                    accessibilityLabel={`Open ${group.placeName}`}
                  >
                    <RisoTile
                      art={reel ? artForReel(reel) : 'bowl'}
                      width={48}
                      height={48}
                      style={styles.placeArt}
                    />
                    <View style={kit.flex}>
                      <Text style={styles.placeTitle}>{group.placeName}</Text>
                      <Text style={kit.caption}>
                        {group.city} · {group.dishes.filter((d) => d.tried).length}/
                        {group.dishes.length} tried
                      </Text>
                    </View>
                    <Icon name="chevronRight" size={18} color={tokens.colors.muted} />
                  </PressScale>

                  <View style={kit.card}>
                    {group.dishes.map((dish, idx) => (
                      <View key={dish.id} style={[kit.row, idx > 0 && kit.hairlineTop]}>
                        <PressScale
                          style={styles.dishLeft}
                          onPress={() => toggleDishTried(dish.id)}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: dish.tried }}
                          accessibilityLabel={`Mark ${dish.dishName} tried`}
                        >
                          <CheckCircle done={dish.tried} />
                          <View style={kit.flex}>
                            <Text style={[kit.name, dish.tried && kit.struck]}>{dish.dishName}</Text>
                            <Text style={kit.caption}>
                              {dish.tried ? 'Tried' : 'To try'}
                              {dish.priceLabel ? ` · ${dish.priceLabel}` : ''}
                            </Text>
                          </View>
                        </PressScale>
                        <PressScale
                          style={styles.removeBtn}
                          onPress={() =>
                            toggleMustTryDish({
                              reelId: dish.reelId,
                              placeName: dish.placeName,
                              city: dish.city,
                              dishName: dish.dishName,
                              priceLabel: dish.priceLabel,
                            })
                          }
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${dish.dishName}`}
                        >
                          <Icon name="close" size={15} color={tokens.colors.muted} />
                        </PressScale>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })}
            <TextLink
              label="Find more dishes in Places"
              onPress={() => router.push('/folder/place')}
              style={styles.more}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.bg },
  content: { paddingHorizontal: 20, paddingBottom: 140 },
  groups: { gap: 24, marginTop: 20 },
  group: { gap: 10 },
  placeHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  placeArt: { borderRadius: tokens.radius.thumb, overflow: 'hidden' },
  placeTitle: { ...tokens.typography.title, color: tokens.colors.ink },
  dishLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.white,
  },
  more: { alignSelf: 'center', marginTop: 4 },
});
