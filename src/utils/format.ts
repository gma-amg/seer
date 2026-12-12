import { ReelItem, ReelPlatform } from '@/types/reel';

export function platformLabel(platform: ReelPlatform): string {
  return platform === 'instagram' ? 'Instagram' : 'TikTok';
}

export function formatAed(value: number): string {
  return `AED ${Number.isInteger(value) ? value : value.toFixed(2)}`;
}

export function relativeTime(iso: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const minutes = Math.round((now.getTime() - then) / 60000);
  if (minutes < 2) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/** Caption under a save: "Instagram · est. AED 18.50" or "TikTok · just now". */
export function saveCaption(reel: ReelItem): string {
  const source = platformLabel(reel.platform);
  if (reel.details.kind === 'recipe' && reel.details.estimatedTotalAed > 0) {
    return `${source} · est. ${formatAed(reel.details.estimatedTotalAed)}`;
  }
  return `${source} · ${relativeTime(reel.savedAt)}`;
}

export function greeting(now: Date = new Date()): string {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function formatCompact(n: number | null | undefined): string {
  if (n == null) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
