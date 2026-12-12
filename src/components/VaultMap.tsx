import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tokens } from '@/theme/tokens';
import { MapPin } from '@/utils/mapPins';

interface VaultMapProps {
  pins: MapPin[];
  height?: number;
  onOpenReel?: (reelId: string) => void;
}

function formatCompact(n: number | null | undefined): string {
  if (n == null) return '';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function escapeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

interface MapPayloadPin {
  id: string;
  title: string;
  category: string;
  kindLabel?: string;
  priceLabel?: string;
  rating?: number | null;
  thumbnailUrl?: string | null;
  lat: number;
  lng: number;
}

function buildInlineLeafletHtml(
  pins: MapPayloadPin[],
  selectedId: string | null,
): string {
  const safePins = escapeJsonForScript(pins);
  const safeSelected = escapeJsonForScript(selectedId);
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #F3F4F6; }
    .seer-marker { display: inline-flex; align-items: center; gap: 6px; padding: 3px 8px 3px 3px; border-radius: 999px; background: #FFFFFF; border: 2px solid #065F46; box-shadow: 0 3px 10px rgba(17,24,39,0.22); cursor: pointer; font-family: system-ui, -apple-system, sans-serif; white-space: nowrap; }
    .seer-marker.itinerary { border-color: #5B21B6; }
    .seer-marker.selected { transform: scale(1.06); background: #111827; border-color: #111827; }
    .seer-avatar { width: 24px; height: 24px; border-radius: 999px; overflow: hidden; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: #ECFDF5; color: #065F46; font-size: 11px; font-weight: 700; }
    .seer-marker.itinerary .seer-avatar { background: #F5F3FF; color: #5B21B6; }
    .seer-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .seer-meta { display: flex; flex-direction: column; line-height: 1.15; }
    .seer-title { font-size: 11px; font-weight: 700; color: #111827; max-width: 96px; overflow: hidden; text-overflow: ellipsis; }
    .seer-sub { font-size: 9px; font-weight: 600; color: #4B5563; max-width: 96px; overflow: hidden; text-overflow: ellipsis; }
    .seer-marker.selected .seer-title { color: #FFFFFF; }
    .seer-marker.selected .seer-sub { color: #D1D5DB; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const pins = ${safePins};
    let selectedId = ${safeSelected};
    const map = L.map('map', { zoomControl: true, attributionControl: true });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 19, attribution: '&copy; OpenStreetMap &copy; CARTO' }).addTo(map);
    const markers = {};
    function esc(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function shortTitle(t) {
      const s = String(t || '').trim();
      return s.length > 14 ? s.slice(0, 13) + '…' : s;
    }
    function subInfo(pin) {
      if (pin.rating) return '★ ' + Number(pin.rating).toFixed(1);
      if (pin.priceLabel) return String(pin.priceLabel).replace(/^Avg\\s+/i, '').replace(/^from\\s+/i, '');
      return pin.kindLabel || (pin.category === 'itinerary' ? 'Stop' : 'Place');
    }
    function makeIcon(pin, isSelected) {
      const cls = 'seer-marker ' + (pin.category === 'itinerary' ? 'itinerary' : 'place') + (isSelected ? ' selected' : '');
      const avatar = pin.thumbnailUrl
        ? '<img src="' + esc(pin.thumbnailUrl) + '" alt="" />'
        : (pin.category === 'itinerary' ? '✦' : '●');
      const html = '<div class="' + cls + '"><span class="seer-avatar">' + avatar + '</span><span class="seer-meta"><span class="seer-title">' + esc(shortTitle(pin.title)) + '</span><span class="seer-sub">' + esc(subInfo(pin)) + '</span></span></div>';
      return L.divIcon({ className: '', html: html, iconSize: [130, 34], iconAnchor: [65, 17] });
    }
    function selectPin(id) {
      selectedId = id;
      pins.forEach(function(p) { if (markers[p.id]) markers[p.id].setIcon(makeIcon(p, p.id === selectedId)); });
      window.parent.postMessage({ type: 'seer-pin-select', pinId: id }, '*');
    }
    if (pins.length > 0) {
      const bounds = [];
      pins.forEach(function(pin) {
        const m = L.marker([pin.lat, pin.lng], { icon: makeIcon(pin, pin.id === selectedId) }).addTo(map);
        m.on('click', function() { selectPin(pin.id); });
        markers[pin.id] = m;
        bounds.push([pin.lat, pin.lng]);
      });
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    } else {
      map.setView([25.2048, 55.2708], 11);
    }
  </script>
</body>
</html>`;
}

export function VaultMap({ pins, height = 220, onOpenReel }: VaultMapProps) {
  const [selectedPinId, setSelectedPinId] = useState<string | null>(
    pins[0]?.id ?? null,
  );
  const [mapReady, setMapReady] = useState(false);
  const [useInlineFallback, setUseInlineFallback] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const selectedIdRef = useRef<string | null>(selectedPinId);
  selectedIdRef.current = selectedPinId;

  useEffect(() => {
    if (pins.length === 0) {
      setSelectedPinId(null);
      return;
    }
    if (!pins.some((p) => p.id === selectedPinId)) {
      setSelectedPinId(pins[0].id);
    }
  }, [pins, selectedPinId]);

  const mapPayloadPins = useMemo(
    () =>
      pins.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        kindLabel: p.kindLabel,
        priceLabel: p.priceLabel,
        rating: p.rating ?? null,
        thumbnailUrl: p.thumbnailUrl ?? null,
        lat: p.latitude,
        lng: p.longitude,
      })),
    [pins],
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || mapReady || useInlineFallback) return;
    const timer = setTimeout(() => {
      setUseInlineFallback(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, [mapReady, useInlineFallback]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (!useInlineFallback && event.origin !== window.location.origin) return;
      if (
        event.data &&
        typeof event.data === 'object' &&
        event.data.type === 'seer-map-ready'
      ) {
        setMapReady(true);
        return;
      }
      if (
        event.data &&
        typeof event.data === 'object' &&
        event.data.type === 'seer-pin-select' &&
        typeof event.data.pinId === 'string'
      ) {
        setSelectedPinId(event.data.pinId);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [useInlineFallback]);

  const inlineHtml = useMemo(() => {
    if (!useInlineFallback) return '';
    const preservedId =
      selectedIdRef.current &&
      mapPayloadPins.some((p) => p.id === selectedIdRef.current)
        ? selectedIdRef.current
        : (mapPayloadPins[0]?.id ?? null);
    return buildInlineLeafletHtml(mapPayloadPins, preservedId);
  }, [useInlineFallback, mapPayloadPins]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !mapReady) return;
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: 'seer-map-pins',
        pins: mapPayloadPins,
        selectedId: selectedPinId,
      },
      window.location.origin,
    );
  }, [mapReady, mapPayloadPins, selectedPinId]);

  const selectedPin = useMemo(
    () => pins.find((p) => p.id === selectedPinId) ?? pins[0] ?? null,
    [pins, selectedPinId],
  );

  return (
    <View style={styles.wrapper}>
      <View style={[styles.mapBox, { height }]}>
        {Platform.OS === 'web' ? (
          useInlineFallback ? (
            React.createElement('iframe', {
              ref: iframeRef,
              title: 'Saved Places Map',
              srcDoc: inlineHtml,
              sandbox: 'allow-scripts',
              style: {
                width: '100%',
                height: '100%',
                border: 'none',
                display: 'block',
              },
            })
          ) : (
            React.createElement('iframe', {
              ref: iframeRef,
              title: 'Saved Places Map',
              src: '/api/maps/embed',
              style: {
                width: '100%',
                height: '100%',
                border: 'none',
                display: 'block',
              },
            })
          )
        ) : (
          <View style={styles.nativeFallback}>
            <Ionicons
              name="map-outline"
              size={22}
              color={tokens.colors.textMuted}
            />
            <Text style={styles.nativeFallbackText}>
              {pins.length} saved pins
            </Text>
          </View>
        )}
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#065F46' }]} />
          <Text style={styles.legendText}>Places</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#5B21B6' }]} />
          <Text style={styles.legendText}>Itinerary stops</Text>
        </View>
        <Text style={styles.legendCount}>{pins.length} pins</Text>
      </View>

      {selectedPin ? (
        <View style={styles.selectedCard}>
          <View style={styles.selectedTopRow}>
            {selectedPin.thumbnailUrl ? (
              <Image
                source={{ uri: selectedPin.thumbnailUrl }}
                style={styles.selectedThumb}
                resizeMode="cover"
              />
            ) : null}
            <View style={styles.selectedInfo}>
              <View style={styles.selectedBadgeRow}>
                <Text style={styles.selectedKind} numberOfLines={1}>
                  {selectedPin.kindLabel} · {selectedPin.priceLabel}
                </Text>
                {selectedPin.openNow != null ? (
                  <View
                    style={[
                      styles.statusPill,
                      !selectedPin.openNow && styles.statusPillClosed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        !selectedPin.openNow && styles.statusPillTextClosed,
                      ]}
                    >
                      {selectedPin.openNow ? 'Open now' : 'Closed'}
                    </Text>
                  </View>
                ) : null}
              </View>

              <Text style={styles.selectedTitle} numberOfLines={1}>
                {selectedPin.title}
              </Text>

              {selectedPin.rating != null ? (
                <Text style={styles.selectedRating}>
                  ★ {selectedPin.rating.toFixed(1)}
                  {selectedPin.reviewCount != null
                    ? ` (${formatCompact(selectedPin.reviewCount)} reviews)`
                    : ''}{' '}
                  · {selectedPin.creatorHandle}
                </Text>
              ) : (
                <Text style={styles.selectedCreator} numberOfLines={1}>
                  Saved from {selectedPin.creatorHandle}
                </Text>
              )}

              <Text style={styles.selectedSubtitle} numberOfLines={2}>
                {selectedPin.subtitle}
              </Text>
            </View>
          </View>

          {selectedPin.promoSummary ? (
            <View style={styles.promoStrip}>
              <Ionicons
                name="pricetag-outline"
                size={13}
                color={tokens.colors.accent}
              />
              <Text style={styles.promoStripText} numberOfLines={1}>
                {selectedPin.promoSummary}
              </Text>
            </View>
          ) : null}

          <View style={styles.selectedActions}>
            {onOpenReel ? (
              <Pressable
                onPress={() => onOpenReel(selectedPin.reelId)}
                style={({ pressed }) => [
                  styles.primaryActionBtn,
                  pressed && styles.actionBtnPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Open full details for ${selectedPin.title}`}
              >
                <Text style={styles.primaryActionText}>View Full Card</Text>
                <Ionicons
                  name="chevron-forward"
                  size={14}
                  color={tokens.colors.surface}
                />
              </Pressable>
            ) : null}

            {selectedPin.googleMapsUrl ? (
              <Pressable
                onPress={() =>
                  selectedPin.googleMapsUrl &&
                  Linking.openURL(selectedPin.googleMapsUrl)
                }
                style={({ pressed }) => [
                  styles.secondaryActionBtn,
                  pressed && styles.actionBtnPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Open ${selectedPin.title} in Google Maps`}
              >
                <Ionicons
                  name="navigate-outline"
                  size={14}
                  color={tokens.colors.textPrimary}
                />
                <Text style={styles.secondaryActionText}>Google Maps</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.radius.lg,
    overflow: 'hidden',
  },
  mapBox: {
    width: '100%',
    backgroundColor: tokens.colors.surfaceMuted,
  },
  nativeFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacing.xs,
  },
  nativeFallbackText: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.md,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.border,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: tokens.radius.pill,
  },
  legendText: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
  },
  legendCount: {
    ...tokens.typography.micro,
    color: tokens.colors.textMuted,
    marginLeft: 'auto',
  },
  selectedCard: {
    padding: tokens.spacing.md,
    gap: tokens.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.border,
    backgroundColor: tokens.colors.surface,
  },
  selectedTopRow: {
    flexDirection: 'row',
    gap: tokens.spacing.md,
    alignItems: 'flex-start',
  },
  selectedThumb: {
    width: 56,
    height: 72,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  selectedInfo: {
    flex: 1,
    gap: 3,
  },
  selectedBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  selectedKind: {
    ...tokens.typography.micro,
    color: tokens.colors.textSecondary,
    flexShrink: 1,
  },
  statusPill: {
    backgroundColor: tokens.colors.successBg,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: tokens.radius.pill,
  },
  statusPillClosed: {
    backgroundColor: tokens.colors.dangerBg,
  },
  statusPillText: {
    ...tokens.typography.micro,
    color: tokens.colors.success,
  },
  statusPillTextClosed: {
    color: tokens.colors.danger,
  },
  selectedTitle: {
    ...tokens.typography.heading,
    color: tokens.colors.textPrimary,
  },
  selectedRating: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
    fontWeight: '600',
  },
  selectedCreator: {
    ...tokens.typography.micro,
    color: tokens.colors.textMuted,
  },
  selectedSubtitle: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  promoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: tokens.colors.surfaceMuted,
    paddingHorizontal: tokens.spacing.sm,
    paddingVertical: 6,
    borderRadius: tokens.radius.sm,
  },
  promoStripText: {
    ...tokens.typography.micro,
    color: tokens.colors.textPrimary,
    flex: 1,
  },
  selectedActions: {
    flexDirection: 'row',
    gap: tokens.spacing.sm,
    marginTop: 2,
  },
  primaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: tokens.colors.accent,
    paddingVertical: 9,
    borderRadius: tokens.radius.sm,
  },
  primaryActionText: {
    ...tokens.typography.caption,
    color: tokens.colors.surface,
    fontWeight: '600',
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.borderStrong,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: 9,
    borderRadius: tokens.radius.sm,
  },
  secondaryActionText: {
    ...tokens.typography.caption,
    color: tokens.colors.textPrimary,
    fontWeight: '500',
  },
  actionBtnPressed: {
    opacity: 0.78,
  },
});
