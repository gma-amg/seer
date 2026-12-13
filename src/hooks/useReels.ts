import { useCallback, useMemo, useState } from 'react';
import { useReelsStore } from '@/context/ReelsContext';
import { ReelCategory } from '@/types/reel';

export type ViewStatus = 'ready' | 'loading' | 'error';

export function useReels() {
  const { reels, addReel, getReelById } = useReelsStore();
  const [categoryFilter, setCategoryFilter] = useState<'all' | ReelCategory>(
    'all',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [status, setStatus] = useState<ViewStatus>('ready');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const filteredReels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return reels.filter((reel) => {
      if (categoryFilter !== 'all' && reel.category !== categoryFilter) {
        return false;
      }
      if (!query) return true;
      return (
        reel.title.toLowerCase().includes(query) ||
        reel.summary.toLowerCase().includes(query) ||
        reel.creatorHandle.toLowerCase().includes(query) ||
        reel.highlightMeta.toLowerCase().includes(query)
      );
    });
  }, [reels, categoryFilter, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<'all' | ReelCategory, number> = {
      all: reels.length,
      recipe: 0,
      course: 0,
      resource: 0,
      place: 0,
      itinerary: 0,
      inspiration: 0,
      other: 0,
    };
    for (const reel of reels) {
      counts[reel.category] += 1;
    }
    return counts;
  }, [reels]);

  const clearFilters = useCallback(() => {
    setCategoryFilter('all');
    setSearchQuery('');
  }, []);

  const retry = useCallback(() => {
    setErrorMessage(null);
    setStatus('ready');
  }, []);

  return {
    reels,
    filteredReels,
    categoryCounts,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    status,
    setStatus,
    errorMessage,
    setErrorMessage,
    clearFilters,
    retry,
    addReel,
    getReelById,
  };
}
