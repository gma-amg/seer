import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { PressScale, PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import { Icon } from '@/components/ui/Icon';
import { OpenStatus } from '@/components/ui/OpenStatus';
import { tokens } from '@/theme/tokens';
import { artForText } from '@/utils/saveArt';
import { formatCompact } from '@/utils/format';
import { MapPin } from '@/utils/mapPins';
import { RisoTile } from '@/components/ui/Riso';
import { COLLECTION_META } from '@/theme/categories';

interface VaultMapProps {
  pins: MapPin[];
  height?: number;
  onOpenReel?: (reelId: string) => void;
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

/** Inline Leaflet map with kit pins, used when the /api/maps/embed proxy is unavailable. */
function buildInlineLeafletHtml(pins: MapPayloadPin[], selectedId: string | null): string {
  const safePins = escapeJsonForScript(pins);
  const safeSelected = escapeJsonForScript(selectedId);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #F4F1EC; }
    .seer-pin { width: 30px; height: 38px; transition: transform 0.15s ease; transform-origin: 50% 100%; filter: drop-shadow(0 4px 4px rgba(43,33,29,0.25)); }
    .seer-pin svg { display: block; width: 30px; height: 38px; }
    .seer-pin.selected { transform: scale(1.2); z-index: 999; }
    .leaflet-control-attribution { font-size: 9px !important; background: rgba(255,255,255,0.7) !important; }
    .leaflet-bar { border: 1px solid #ECE8E2 !important; box-shadow: none !important; border-radius: 14px !important; overflow: hidden; }
    .leaflet-bar a { color: #2B211D !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const pins = ${safePins};
    let selectedId = ${safeSelected};
    const map = L.map('map', { zoomControl: true, attributionControl: true });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap &copy; CARTO'
    }).addTo(map);

    const markers = {};

    function makeIcon(pin, isSelected) {
      const fill = isSelected ? '#2B211D' : pin.category === 'place' ? '#2F4DB0' : '#F5CE5A';
      const stroke = isSelected ? '#FFFFFF' : pin.category === 'place' ? '#2F4DB0' : '#2B211D';
      const glyph = pin.category === 'place'
        ? '<path d="M11 11 h7 v3.5 a3.5 3.5 0 0 1 -7 0 z M18 12 h1.2 a1.6 1.6 0 0 1 0 3.2 H18" fill="none" stroke="' + (isSelected ? '#2B211D' : stroke) + '" stroke-width="1.4" stroke-linecap="round"/>'
        : '<path d="M10 14 l10 -4 -4 10 -1.6 -4.4 z" fill="none" stroke="#2B211D" stroke-width="1.3" stroke-linejoin="round"/>';
      return L.divIcon({
        className: '',
        html: '<div class="seer-pin' + (isSelected ? ' selected' : '') + '"><svg viewBox="0 0 30 38">'
          + '<path d="M15 37 C 15 37, 2 22, 2 14 A13 13 0 0 1 28 14 C 28 22, 15 37, 15 37 Z" fill="' + fill + '" stroke="#FFFFFF" stroke-width="2.5"/>'
          + '<circle cx="15" cy="14" r="8" fill="#FFFFFF"/>' + glyph + '</svg></div>',
        iconSize: [30, 38],
        iconAnchor: [15, 37]
      });
    }

    function selectPin(id) {
      selectedId = id;
      pins.forEach(function(p) {
        if (markers[p.id]) {
          markers[p.id].setIcon(makeIcon(p, p.id === selectedId));
        }
      });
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
      map.fitBounds(bounds, { padding: [28, 28], maxZoom: 14 });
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

  const mapPayloadPins = useMemo<MapPayloadPin[]>(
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
    const timer = setTimeout(() => setUseInlineFallback(true), 2500);
    return () => clearTimeout(timer);
  }, [mapReady, useInlineFallback]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (!useInlineFallback && event.origin !== window.location.origin) return;
      if (event.data && typeof event.data === 'object' && event.data.type === 'seer-map-ready') {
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
      selectedIdRef.current && mapPayloadPins.some((p) => p.id === selectedIdRef.current)
        ? selectedIdRef.current
        : (mapPayloadPins[0]?.id ?? null);
    return buildInlineLeafletHtml(mapPayloadPins, preservedId);
  }, [useInlineFallback, mapPayloadPins]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !mapReady) return;
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ type: 'seer-map-pins', pins: mapPayloadPins, selectedId: selectedPinId }, window.location.origin);
  }, [mapReady, mapPayloadPins, selectedPinId]);

  const selectedPin = useMemo(
    () => pins.find((p) => p.id === selectedPinId) ?? pins[0] ?? null,
    [pins, selectedPinId],
  );

  return (
    <View style={styles.wrapper}>
      <View style={[styles.mapBox, { height }]}>
        {Platform.OS === 'web' ? (
          React.createElement('iframe', {
            ref: iframeRef,
            title: 'Saved places map',
            ...(useInlineFallback ? { srcDoc: inlineHtml, sandbox: 'allow-scripts' } : { src: '/api/maps/embed' }),
            style: {
              width: '100%',
              height: '100%',
              border: 'none',
              display: 'block',
            },
          })
        ) : (
          <View style={styles.nativeFallback}>
            <Icon name="map" size={24} color={tokens.colors.cobalt} />
            <Text style={styles.nativeFallbackText}>{pins.length} saved pins</Text>
          </View>
        )}
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: tokens.colors.cobalt, borderColor: tokens.colors.cobalt }]} />
          <Text style={styles.legendText}>Places</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: tokens.riso.inks.yellow, borderColor: tokens.riso.inks.yellow }]} />
          <Text style={styles.legendText}>Trip stops</Text>
        </View>
        <Text style={styles.legendCount}>{pins.length} pins</Text>
      </View>

      {selectedPin ? (
        <View style={styles.selectedCard}>
          <PressScale
            onPress={onOpenReel ? () => onOpenReel(selectedPin.reelId) : undefined}
            disabled={!onOpenReel}
            style={styles.selectedTopRow}
            accessibilityRole="button"
            accessibilityLabel={`Open ${selectedPin.title}`}
          >
            {selectedPin.thumbnailUrl ? (
              <Image
                source={{ uri: selectedPin.thumbnailUrl }}
                style={styles.selectedPhoto}
                resizeMode="cover"
              />
            ) : (
              <View
                style={[
                  styles.selectedThumb,
                  { backgroundColor: tokens.colors.category[selectedPin.category].well },
                ]}
              >
                <RisoTile art={artForText(`${selectedPin.title} ${selectedPin.kindLabel}`, selectedPin.category, selectedPin.summary)} width={48} height={48} />
              </View>
            )}
            <View style={styles.selectedInfo}>
              <View style={styles.selectedBadgeRow}>
                <Text style={styles.selectedKind} numberOfLines={1}>
                  {selectedPin.kindLabel} · {selectedPin.priceLabel}
                </Text>
                {selectedPin.openNow != null ? <OpenStatus open={selectedPin.openNow} /> : null}
              </View>
              <Text style={styles.selectedTitle} numberOfLines={1}>
                {selectedPin.title}
              </Text>
              <Text style={styles.selectedSubtitle} numberOfLines={1}>
                {selectedPin.rating != null
                  ? `★ ${selectedPin.rating.toFixed(1)}${
                      selectedPin.reviewCount != null
                        ? ` (${formatCompact(selectedPin.reviewCount)} reviews)`
                        : ''
                    } · ${selectedPin.creatorHandle}`
                  : `Saved from ${selectedPin.creatorHandle}`}
              </Text>
              <Text style={styles.selectedSubtitle} numberOfLines={2}>
                {selectedPin.subtitle}
              </Text>
            </View>
          </PressScale>

          {selectedPin.promoSummary ? (
            <View style={styles.promoStrip}>
              <Icon name="tag" size={14} color={tokens.colors.tomato} />
              <Text style={styles.promoStripText} numberOfLines={1}>
                {selectedPin.promoSummary}
              </Text>
            </View>
          ) : null}

          <View style={styles.selectedActions}>
            {onOpenReel ? (
              <PrimaryButton
                compact
                label="View full card"
                onPress={() => onOpenReel(selectedPin.reelId)}
                accessibilityLabel={`Open full details for ${selectedPin.title}`}
                style={styles.flex}
              />
            ) : null}
            {selectedPin.googleMapsUrl ? (
              <SecondaryButton
                compact
                label="Google Maps"
                icon="navigate"
                onPress={() => selectedPin.googleMapsUrl && Linking.openURL(selectedPin.googleMapsUrl)}
                accessibilityLabel={`Open ${selectedPin.title} in Google Maps`}
              />
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: tokens.colors.surface1,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    borderRadius: tokens.radius.lg,
    overflow: 'hidden',
  },
  mapBox: {
    width: '100%',
    backgroundColor: tokens.colors.surface2,
  },
  nativeFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  nativeFallbackText: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.hairline,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: tokens.radius.pill,
    borderWidth: 1.5,
    backgroundColor: tokens.colors.white,
  },
  legendText: {
    ...tokens.typography.caption,
    color: tokens.colors.ink,
  },
  legendCount: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
    marginLeft: 'auto',
  },
  selectedCard: {
    padding: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.hairline,
  },
  selectedTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  selectedPhoto: {
    width: 56,
    height: 72,
    borderRadius: tokens.radius.thumb,
    backgroundColor: tokens.colors.surface2,
  },
  selectedBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  selectedKind: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
    flexShrink: 1,
  },
  promoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: tokens.colors.category.recipe.well,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: tokens.radius.thumb,
  },
  promoStripText: {
    ...tokens.typography.caption,
    color: tokens.colors.ink,
    flex: 1,
  },
  selectedActions: {
    flexDirection: 'row',
    gap: 8,
  },
  flex: {
    flex: 1,
  },
  selectedThumb: {
    width: 48,
    height: 48,
    borderRadius: tokens.radius.thumb,
    overflow: 'hidden',
  },
  selectedInfo: {
    flex: 1,
    gap: 2,
  },
  selectedTitle: {
    ...tokens.typography.title,
    fontSize: 17,
    color: tokens.colors.ink,
  },
  selectedSubtitle: {
    ...tokens.typography.caption,
    color: tokens.colors.muted,
  },
});
