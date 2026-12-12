import React, { createContext, useCallback, useContext, useState } from 'react';
import { SEED_REELS } from '@/data/seedReels';
import { ReelItem } from '@/types/reel';

interface ReelsContextValue {
  reels: ReelItem[];
  addReel: (item: ReelItem) => void;
  getReelById: (id: string) => ReelItem | undefined;
}

const ReelsContext = createContext<ReelsContextValue | null>(null);

export function ReelsProvider({ children }: { children: React.ReactNode }) {
  const [reels, setReels] = useState<ReelItem[]>(SEED_REELS);

  const addReel = useCallback((item: ReelItem) => {
    setReels((prev) => [item, ...prev]);
  }, []);

  const getReelById = useCallback(
    (id: string) => reels.find((item) => item.id === id),
    [reels],
  );

  return (
    <ReelsContext.Provider value={{ reels, addReel, getReelById }}>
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
