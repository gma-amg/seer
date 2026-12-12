import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { SEED_REELS } from '@/data/seedReels';
import { MustTryDish, ReelCategory, ReelDetails, ReelItem } from '@/types/reel';

interface ReelsContextValue {
  reels: ReelItem[];
  addReel: (item: ReelItem) => void;
  getReelById: (id: string) => ReelItem | undefined;
  recategorizeReel: (reelId: string, nextCategory: ReelCategory) => void;
  mustTryDishes: MustTryDish[];
  addMustTryDish: (input: {
    reelId: string;
    placeName: string;
    city: string;
    dishName: string;
    priceLabel: string;
  }) => void;
  toggleMustTryDish: (input: {
    reelId: string;
    placeName: string;
    city: string;
    dishName: string;
    priceLabel: string;
  }) => void;
  toggleDishTried: (dishId: string) => void;
  isMustTryDish: (reelId: string, dishName: string) => boolean;
}

const INITIAL_MUST_TRY: MustTryDish[] = [
  {
    id: 'mt-seed-1',
    reelId: 'reel-place-restaurant-1',
    placeName: 'Orfali Bros Bistro',
    city: 'Dubai',
    dishName: 'Come With Me Burger',
    priceLabel: 'AED 65',
    tried: false,
    addedAt: '2026-12-12T08:00:00Z',
  },
];

const ReelsContext = createContext<ReelsContextValue | null>(null);

export function ReelsProvider({ children }: { children: React.ReactNode }) {
  const [reels, setReels] = useState<ReelItem[]>(SEED_REELS);
  const [mustTryDishes, setMustTryDishes] =
    useState<MustTryDish[]>(INITIAL_MUST_TRY);
  const detailsCacheRef = useRef<Map<string, ReelDetails>>(new Map());
  const reelsByIdRef = useRef<Map<string, ReelItem>>(
    new Map(SEED_REELS.map((item) => [item.id, item])),
  );

  const addReel = useCallback((item: ReelItem) => {
    reelsByIdRef.current.set(item.id, item);
    setReels((prev) => [item, ...prev.filter((r) => r.id !== item.id)]);
  }, []);

  const getReelById = useCallback(
    (id: string) =>
      reels.find((item) => item.id === id) ?? reelsByIdRef.current.get(id),
    [reels],
  );

  const recategorizeReel = useCallback(
    (reelId: string, nextCategory: ReelCategory) => {
      setReels((prev) =>
        prev.map((item) => {
          if (item.id !== reelId || item.category === nextCategory) return item;
          detailsCacheRef.current.set(
            `${item.id}:${item.category}`,
            item.details,
          );
          const restored = detailsCacheRef.current.get(
            `${item.id}:${nextCategory}`,
          );
          if (restored) {
            return {
              ...item,
              category: nextCategory,
              details: restored,
            };
          }
          if (nextCategory === 'inspiration') {
            return {
              ...item,
              category: 'inspiration',
              details: {
                kind: 'inspiration',
                quote:
                  item.orianeData?.onScreenText?.[0] ||
                  item.orianeData?.caption?.split('\n')[0] ||
                  item.summary,
                theme: 'Mindset & Inspiration',
                takeaways: [item.summary],
                tags: item.orianeData?.hashtags?.slice(0, 6) ?? [],
              },
            };
          }
          if (nextCategory === 'other') {
            return {
              ...item,
              category: 'other',
              details: {
                kind: 'other',
                keyPoints: [item.summary],
                tags: item.orianeData?.hashtags?.slice(0, 6) ?? [],
              },
            };
          }
          if (nextCategory === 'recipe') {
            return {
              ...item,
              category: 'recipe',
              details: {
                kind: 'recipe',
                prepMinutes: 20,
                servings: 2,
                estimatedTotalAed: 0,
                ingredients: [],
                steps: [item.summary],
              },
            };
          }
          if (nextCategory === 'course') {
            return {
              ...item,
              category: 'course',
              details: {
                kind: 'course',
                topic: item.title,
                courses: [],
                keyTakeaways: [item.summary],
              },
            };
          }
          if (nextCategory === 'itinerary') {
            return {
              ...item,
              category: 'itinerary',
              details: {
                kind: 'itinerary',
                destination: item.orianeData?.locationCity || 'Dubai',
                daysCount: 1,
                estimatedBudgetAed: 0,
                stops: [
                  {
                    id: `stop-${Date.now()}`,
                    day: 1,
                    timeSlot: 'Stop 1',
                    title: item.title,
                    area: item.orianeData?.locationCity || 'Dubai',
                    note: item.summary,
                    estimatedAed: 0,
                  },
                ],
              },
            };
          }
          return {
            ...item,
            category: 'place',
            details: {
              kind: 'place',
              placeKind: 'restaurant',
              placeName: item.title,
              area: item.orianeData?.locationName || 'Dubai',
              city: item.orianeData?.locationCity || 'Dubai',
              googleMapsUrl: `https://maps.google.com/?q=${encodeURIComponent(item.title)}`,
            },
          };
        }),
      );
    },
    [],
  );

  const addMustTryDish = useCallback(
    (input: {
      reelId: string;
      placeName: string;
      city: string;
      dishName: string;
      priceLabel: string;
    }) => {
      const normalized = input.dishName.trim().toLowerCase();
      if (!normalized) return;
      setMustTryDishes((prev) => {
        const exists = prev.some(
          (d) =>
            d.reelId === input.reelId &&
            d.dishName.trim().toLowerCase() === normalized,
        );
        if (exists) return prev;
        return [
          {
            id: `mt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            reelId: input.reelId,
            placeName: input.placeName,
            city: input.city,
            dishName: input.dishName.trim(),
            priceLabel: input.priceLabel,
            tried: false,
            addedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      });
    },
    [],
  );

  const toggleMustTryDish = useCallback(
    (input: {
      reelId: string;
      placeName: string;
      city: string;
      dishName: string;
      priceLabel: string;
    }) => {
      const normalized = input.dishName.trim().toLowerCase();
      setMustTryDishes((prev) => {
        const exists = prev.some(
          (d) =>
            d.reelId === input.reelId &&
            d.dishName.trim().toLowerCase() === normalized,
        );
        if (exists) {
          return prev.filter(
            (d) =>
              !(
                d.reelId === input.reelId &&
                d.dishName.trim().toLowerCase() === normalized
              ),
          );
        }
        return [
          {
            id: `mt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            reelId: input.reelId,
            placeName: input.placeName,
            city: input.city,
            dishName: input.dishName,
            priceLabel: input.priceLabel,
            tried: false,
            addedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      });
    },
    [],
  );

  const toggleDishTried = useCallback((dishId: string) => {
    setMustTryDishes((prev) =>
      prev.map((d) => (d.id === dishId ? { ...d, tried: !d.tried } : d)),
    );
  }, []);

  const isMustTryDish = useCallback(
    (reelId: string, dishName: string) => {
      const normalized = dishName.trim().toLowerCase();
      return mustTryDishes.some(
        (d) =>
          d.reelId === reelId &&
          d.dishName.trim().toLowerCase() === normalized,
      );
    },
    [mustTryDishes],
  );

  return (
    <ReelsContext.Provider
      value={{
        reels,
        addReel,
        getReelById,
        recategorizeReel,
        mustTryDishes,
        addMustTryDish,
        toggleMustTryDish,
        toggleDishTried,
        isMustTryDish,
      }}
    >
      {children}
    </ReelsContext.Provider>
  );
}

export function useReelsStore(): ReelsContextValue {
  const ctx = useContext(ReelsContext);
  if (!ctx) {
    throw new Error('useReelsStore must be used within ReelsProvider');
  }
  return ctx;
}
