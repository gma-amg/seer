import { spawn } from 'node:child_process';
import http from 'node:http';
import { createRequire } from 'node:module';
import net from 'node:net';

const require = createRequire(import.meta.url);

const LISTEN_PORT = Number(process.env.PORT || 8081);
const METRO_HOST = '127.0.0.1';
const METRO_PORT = Number(process.env.METRO_PORT || 8082);
const ORIANE_BASE_URL = 'https://connect.oriane.xyz';
const ORIANE_API_KEY = process.env.ORIANE_API_KEY || '';
const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';
const GOOGLE_PLACES_TEXT_SEARCH_URL =
  'https://places.googleapis.com/v1/places:searchText';
const GOOGLE_PLACES_FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.rating',
  'places.userRatingCount',
  'places.priceLevel',
  'places.googleMapsUri',
  'places.websiteUri',
  'places.internationalPhoneNumber',
  'places.nationalPhoneNumber',
  'places.currentOpeningHours.openNow',
  'places.regularOpeningHours.weekdayDescriptions',
  'places.primaryTypeDisplayName',
  'places.editorialSummary',
  'places.reviews',
].join(',');

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  const MAX_BYTES = 64 * 1024;
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BYTES) {
        settled = true;
        req.destroy();
        reject(new Error('Request body too large'));
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function extractReelRef(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return null;
  let parsed;
  try {
    parsed = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const segments = parsed.pathname.split('/').filter(Boolean);

  if (
    host === 'instagram.com' ||
    host === 'instagr.am' ||
    host.endsWith('.instagram.com')
  ) {
    const idx = segments.findIndex((s) =>
      ['reel', 'reels', 'p', 'tv'].includes(s.toLowerCase()),
    );
    if (idx !== -1 && segments[idx + 1]) {
      return {
        platform: 'instagram',
        platformId: segments[idx + 1],
        url: parsed.toString(),
        isShortLink: false,
      };
    }
    const shareIdx = segments.findIndex((s) => s.toLowerCase() === 'share');
    if (shareIdx !== -1 && segments[shareIdx + 1]) {
      return {
        platform: 'instagram',
        platformId: segments[shareIdx + 2] || segments[shareIdx + 1],
        url: parsed.toString(),
        isShortLink: true,
      };
    }
    return null;
  }

  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
    const idx = segments.findIndex((s) =>
      ['video', 'photo', 'v'].includes(s.toLowerCase()),
    );
    if (idx !== -1 && segments[idx + 1]) {
      return {
        platform: 'tiktok',
        platformId: segments[idx + 1],
        url: parsed.toString(),
        isShortLink: false,
      };
    }
    if ((host === 'vm.tiktok.com' || host === 'vt.tiktok.com') && segments[0]) {
      return {
        platform: 'tiktok',
        platformId: segments[0],
        url: parsed.toString(),
        isShortLink: true,
      };
    }
    if (segments[0]?.toLowerCase() === 't' && segments[1]) {
      return {
        platform: 'tiktok',
        platformId: segments[1],
        url: parsed.toString(),
        isShortLink: true,
      };
    }
    return null;
  }

  return null;
}

function isAllowedSocialHost(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  return (
    host === 'instagram.com' ||
    host === 'instagr.am' ||
    host.endsWith('.instagram.com') ||
    host === 'tiktok.com' ||
    host.endsWith('.tiktok.com')
  );
}

async function resolveShortLink(ref) {
  if (!ref.isShortLink) return ref;
  let currentUrl = ref.url;
  for (let hop = 0; hop < 5; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(currentUrl, {
        method: 'HEAD',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; SeerBot/1.0)',
        },
      });
      clearTimeout(timer);
      const location = res.headers.get('location');
      if (!location || res.status < 300 || res.status >= 400) break;
      const nextUrl = new URL(location, currentUrl);
      if (!isAllowedSocialHost(nextUrl.hostname)) break;
      const nextRef = extractReelRef(nextUrl.toString());
      if (nextRef && !nextRef.isShortLink) {
        return nextRef;
      }
      currentUrl = nextUrl.toString();
    } catch {
      clearTimeout(timer);
      break;
    }
  }
  return ref;
}

async function orianePost(path, body) {
  const response = await fetch(`${ORIANE_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${ORIANE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { ok: response.ok, status: response.status, json, text };
}

function normalizeOrianeResult(item, source) {
  const firstMedia = Array.isArray(item.media) ? item.media[0] : null;
  const coords = item.locationCoordinates;
  const latitude =
    coords && typeof coords.lat === 'number'
      ? coords.lat
      : coords && typeof coords.latitude === 'number'
        ? coords.latitude
        : undefined;
  const longitude =
    coords && typeof coords.lon === 'number'
      ? coords.lon
      : coords && typeof coords.lng === 'number'
        ? coords.lng
        : coords && typeof coords.longitude === 'number'
          ? coords.longitude
          : undefined;

  return {
    orianeId: item.id ?? null,
    source,
    platform: item.platform,
    platformId: item.platformId,
    platformType: item.platformType ?? null,
    profileHandle: item.profileHandle ? `@${item.profileHandle}` : '@unknown',
    profileDisplayName: item.profileDisplayName ?? null,
    profilePictureUrl: item.profilePictureUrl ?? null,
    profileVerified: Boolean(item.profileVerified),
    profileFollowersCount: item.profileFollowersCount ?? null,
    durationSeconds:
      typeof firstMedia?.duration === 'number'
        ? Math.round(firstMedia.duration)
        : null,
    title: item.title ?? null,
    caption: item.caption ?? null,
    thumbnailMediaUrl: item.thumbnailMediaUrl ?? null,
    publishedAt: item.publishedAt ?? null,
    viewsCount: item.viewsCount ?? null,
    likesCount: item.likesCount ?? null,
    commentsCount: item.commentsCount ?? null,
    hashtags: Array.isArray(item.hashtags) ? item.hashtags : [],
    mentions: Array.isArray(item.mentions)
      ? item.mentions
          .map((m) =>
            typeof m === 'string'
              ? m
              : m?.profileHandle
                ? `@${m.profileHandle}`
                : '',
          )
          .filter(Boolean)
          .slice(0, 10)
      : [],
    transcript: firstMedia?.transcript ?? null,
    onScreenText: Array.isArray(firstMedia?.onScreenText)
      ? firstMedia.onScreenText.slice(0, 12)
      : [],
    visualTags: Array.isArray(firstMedia?.tags)
      ? firstMedia.tags
          .map((t) =>
            typeof t === 'string'
              ? t
              : t?.profileHandle
                ? `@${t.profileHandle}`
                : t?.label || t?.name || '',
          )
          .filter(Boolean)
          .slice(0, 12)
      : [],
    locationName: item.locationName ?? null,
    locationCity: item.locationCity ?? null,
    locationCompleteAddress: item.locationCompleteAddress ?? null,
    latitude,
    longitude,
  };
}

const PRICE_LEVEL_LABELS = {
  PRICE_LEVEL_FREE: 'Free',
  PRICE_LEVEL_INEXPENSIVE: '$',
  PRICE_LEVEL_MODERATE: '$$',
  PRICE_LEVEL_EXPENSIVE: '$$$',
  PRICE_LEVEL_VERY_EXPENSIVE: '$$$$',
};

function buildGooglePlaceQuery(normalized) {
  const captionLines = (normalized.caption || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const pinLine = captionLines.find((l) => l.includes('📍'));
  if (pinLine) {
    const pinIdx = captionLines.indexOf(pinLine);
    const cleaned = pinLine.replace(/📍/g, '').trim();
    const next = captionLines[pinIdx + 1];
    if (next && /\d/.test(next)) {
      return `${cleaned} ${next}`.slice(0, 120);
    }
    if (cleaned.length >= 3) return cleaned.slice(0, 120);
  }
  const handleCandidates = [
    ...(normalized.mentions || []),
    ...(normalized.visualTags || []),
  ].filter(
    (h) =>
      typeof h === 'string' &&
      h.startsWith('@') &&
      h.toLowerCase() !== (normalized.profileHandle || '').toLowerCase(),
  );
  const brandHandle = (handleCandidates[0] || '')
    .replace(/^@/, '')
    .replace(/_/g, ' ')
    .trim();
  const loc =
    normalized.locationCompleteAddress ||
    [normalized.locationName, normalized.locationCity].filter(Boolean).join(' ');
  const combined = [brandHandle, loc].filter(Boolean).join(' ').trim();
  if (combined.length >= 3 && (brandHandle || loc)) return combined.slice(0, 120);
  return null;
}

async function lookupGooglePlace(query, coords) {
  if (!GOOGLE_MAPS_API_KEY || !query) return { place: null, error: null };
  const body = { textQuery: query, maxResultCount: 1 };
  if (
    coords &&
    typeof coords.latitude === 'number' &&
    typeof coords.longitude === 'number'
  ) {
    body.locationBias = {
      circle: {
        center: { latitude: coords.latitude, longitude: coords.longitude },
        radius: 5000,
      },
    };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(GOOGLE_PLACES_TEXT_SEARCH_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY,
        'X-Goog-FieldMask': GOOGLE_PLACES_FIELD_MASK,
      },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        place: null,
        error: json?.error?.message || `Google Places HTTP ${res.status}`,
      };
    }
    const p = json?.places?.[0];
    if (!p) return { place: null, error: null };
    const firstReview = Array.isArray(p.reviews) ? p.reviews[0] : null;
    return {
      place: {
        placeId: p.id ?? null,
        name: p.displayName?.text ?? query,
        formattedAddress: p.formattedAddress ?? null,
        latitude: p.location?.latitude ?? undefined,
        longitude: p.location?.longitude ?? undefined,
        rating: typeof p.rating === 'number' ? p.rating : null,
        userRatingCount:
          typeof p.userRatingCount === 'number' ? p.userRatingCount : null,
        priceLevel: p.priceLevel
          ? PRICE_LEVEL_LABELS[p.priceLevel] ?? null
          : null,
        openNow:
          typeof p.currentOpeningHours?.openNow === 'boolean'
            ? p.currentOpeningHours.openNow
            : null,
        weekdayHours: Array.isArray(p.regularOpeningHours?.weekdayDescriptions)
          ? p.regularOpeningHours.weekdayDescriptions
          : [],
        phoneNumber:
          p.internationalPhoneNumber ?? p.nationalPhoneNumber ?? null,
        websiteUrl: p.websiteUri ?? null,
        googleMapsUrl: p.googleMapsUri ?? null,
        primaryType: p.primaryTypeDisplayName?.text ?? null,
        editorialSummary: p.editorialSummary?.text ?? null,
        topReview: firstReview?.text?.text
          ? {
              author: firstReview.authorAttribution?.displayName ?? 'Google Reviewer',
              rating: typeof firstReview.rating === 'number' ? firstReview.rating : null,
              text: firstReview.text.text.slice(0, 220),
            }
          : null,
      },
      error: null,
    };
  } catch (err) {
    return {
      place: null,
      error: err instanceof Error ? err.message : 'Google Places lookup failed',
    };
  } finally {
    clearTimeout(timer);
  }
}

async function handleGooglePlacesSearch(req, res) {
  if (!GOOGLE_MAPS_API_KEY) {
    return sendJson(res, 503, {
      ok: false,
      reason: 'not_configured',
      message: 'GOOGLE_MAPS_API_KEY is not configured on the server.',
    });
  }
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }
  const query =
    body && typeof body === 'object' && typeof body.query === 'string'
      ? body.query.trim()
      : '';
  if (!query) {
    return sendJson(res, 400, { ok: false, error: 'Missing place query.' });
  }
  const { place, error } = await lookupGooglePlace(query, {
    latitude: body.latitude,
    longitude: body.longitude,
  });
  if (error) {
    return sendJson(res, 502, { ok: false, reason: 'upstream_error', message: error });
  }
  return sendJson(res, 200, { ok: true, place });
}

async function handleOrianeReel(req, res) {
  if (!ORIANE_API_KEY) {
    return sendJson(res, 503, {
      ok: false,
      reason: 'not_configured',
      message: 'ORIANE_API_KEY is not configured on the server.',
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  const rawUrl =
    body && typeof body === 'object' && !Array.isArray(body) ? body.url : null;
  const initialRef = extractReelRef(rawUrl);
  if (!initialRef) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Invalid Instagram or TikTok reel/video URL.',
    });
  }

  const ref = await resolveShortLink(initialRef);

  try {
    // 1. Check Oriane's index first (fast, no acquisition wait)
    const searchRes = await orianePost(
      '/rest/contents/search?projection=full&limit=1',
      {
        operator: 'and',
        filters: {
          platformId: {
            includes: [
              { platform: ref.platform, platformId: ref.platformId },
            ],
          },
        },
      },
    );

    if (!searchRes.ok && searchRes.status !== 404) {
      return sendJson(res, 502, {
        ok: false,
        reason: 'upstream_error',
        message:
          searchRes.json?.error?.message ||
          searchRes.json?.message ||
          `Oriane search failed (HTTP ${searchRes.status}).`,
      });
    }

    const searchHit = searchRes.ok
      ? searchRes.json?.data?.results?.[0]
      : null;
    if (searchHit) {
      const normalized = normalizeOrianeResult(searchHit, 'oriane_search');
      const placeQuery = buildGooglePlaceQuery(normalized);
      const { place: googlePlace } = await lookupGooglePlace(placeQuery, {
        latitude: normalized.latitude,
        longitude: normalized.longitude,
      });
      return sendJson(res, 200, {
        ok: true,
        data: { ...normalized, googlePlace },
      });
    }

    // 2. Fallback: live acquire from Instagram/TikTok via Oriane
    const acquireRes = await orianePost(
      '/rest/contents/acquire?projection=full&limit=1',
      {
        filters: {
          platformId: {
            includes: [
              { platform: ref.platform, platformId: ref.platformId },
            ],
          },
        },
      },
    );

    if (!acquireRes.ok && acquireRes.status !== 404) {
      return sendJson(res, 502, {
        ok: false,
        reason: 'upstream_error',
        message:
          acquireRes.json?.error?.message ||
          acquireRes.json?.message ||
          `Oriane acquisition failed (HTTP ${acquireRes.status}).`,
      });
    }

    const acquireHit = acquireRes.ok
      ? acquireRes.json?.data?.results?.[0]
      : null;
    if (acquireHit) {
      const normalized = normalizeOrianeResult(acquireHit, 'oriane_acquire');
      const placeQuery = buildGooglePlaceQuery(normalized);
      const { place: googlePlace } = await lookupGooglePlace(placeQuery, {
        latitude: normalized.latitude,
        longitude: normalized.longitude,
      });
      return sendJson(res, 200, {
        ok: true,
        data: { ...normalized, googlePlace },
      });
    }

    const failure = acquireRes.json?.data?.failures?.[0] ?? null;
    return sendJson(res, 200, {
      ok: false,
      reason: 'not_indexed',
      platform: ref.platform,
      url: ref.url,
      detail: failure?.error?.message || 'Reel could not be fetched from Oriane.',
    });
  } catch (err) {
    return sendJson(res, 502, {
      ok: false,
      reason: 'upstream_error',
      message: err instanceof Error ? err.message : 'Oriane request failed',
    });
  }
}

function proxyToMetro(req, res) {
  const proxyReq = http.request(
    {
      hostname: METRO_HOST,
      port: METRO_PORT,
      path: req.url,
      method: req.method,
      headers: {
        ...req.headers,
        host: `${METRO_HOST}:${METRO_PORT}`,
      },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );
  proxyReq.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'text/plain' });
    }
    res.end('Metro dev server is starting...');
  });
  req.pipe(proxyReq);
}

function buildMapsEmbedHtml() {
  const hasGoogleKey = Boolean(GOOGLE_MAPS_API_KEY);
  const googleScriptTag = hasGoogleKey
    ? `<script async defer src="https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
        GOOGLE_MAPS_API_KEY,
      )}&callback=initSeerGoogleMap" onerror="bootLeafletFallback()"></script>`
    : '';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #F3F4F6; }
    .seer-pin {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      border: 2px solid #FFFFFF;
      box-shadow: 0 2px 6px rgba(0,0,0,0.28);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #FFFFFF;
      font: 700 11px/1 system-ui, -apple-system, sans-serif;
      transition: transform 0.12s ease;
    }
    .seer-pin.place { background: #065F46; }
    .seer-pin.itinerary { background: #5B21B6; }
    .seer-pin.selected { transform: scale(1.22); border-color: #111827; z-index: 999; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var currentPins = [];
    var currentSelectedId = null;
    var mode = 'pending';
    var gMap = null;
    var gMarkers = {};
    var lMap = null;
    var lMarkers = {};
    var lastPinSignature = '';

    function makeSvgMarkerUrl(category, isSelected) {
      var fill = category === 'place' ? '#065F46' : '#5B21B6';
      var stroke = isSelected ? '#111827' : '#FFFFFF';
      var letter = category === 'place' ? 'P' : 'I';
      var size = isSelected ? 34 : 28;
      var r = isSelected ? 14 : 11;
      var cx = size / 2;
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
        '<circle cx="' + cx + '" cy="' + cx + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.5"/>' +
        '<text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,-apple-system,sans-serif" font-size="11" font-weight="700">' + letter + '</text>' +
        '</svg>';
      return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
    }

    function notifyParent(payload) {
      try {
        window.parent.postMessage(payload, window.location.origin);
      } catch (_) {}
    }

    function selectPin(id) {
      currentSelectedId = id;
      renderPins(false);
      notifyParent({ type: 'seer-pin-select', pinId: id });
    }

    function renderGooglePins(refit) {
      if (!gMap || !window.google || !window.google.maps) return;
      Object.keys(gMarkers).forEach(function(k) { gMarkers[k].setMap(null); });
      gMarkers = {};

      if (currentPins.length === 0) {
        if (refit) {
          gMap.setCenter({ lat: 25.2048, lng: 55.2708 });
          gMap.setZoom(11);
        }
        return;
      }

      var bounds = new window.google.maps.LatLngBounds();
      currentPins.forEach(function(pin) {
        var isSelected = pin.id === currentSelectedId;
        var size = isSelected ? 34 : 28;
        var marker = new window.google.maps.Marker({
          position: { lat: pin.lat, lng: pin.lng },
          map: gMap,
          title: pin.title,
          zIndex: isSelected ? 999 : 1,
          icon: {
            url: makeSvgMarkerUrl(pin.category, isSelected),
            scaledSize: new window.google.maps.Size(size, size),
            anchor: new window.google.maps.Point(size / 2, size / 2)
          }
        });
        marker.addListener('click', function() { selectPin(pin.id); });
        gMarkers[pin.id] = marker;
        bounds.extend({ lat: pin.lat, lng: pin.lng });
      });

      if (refit) {
        if (currentPins.length === 1) {
          gMap.setCenter({ lat: currentPins[0].lat, lng: currentPins[0].lng });
          gMap.setZoom(14);
        } else {
          gMap.fitBounds(bounds, 36);
        }
      }
    }

    function renderLeafletPins(refit) {
      if (!lMap || !window.L) return;
      Object.keys(lMarkers).forEach(function(k) { lMap.removeLayer(lMarkers[k]); });
      lMarkers = {};
      if (currentPins.length === 0) {
        if (refit) lMap.setView([25.2048, 55.2708], 11);
        return;
      }
      var bounds = [];
      currentPins.forEach(function(pin) {
        var isSelected = pin.id === currentSelectedId;
        var letter = pin.category === 'place' ? 'P' : 'I';
        var icon = window.L.divIcon({
          className: '',
          html: '<div class="seer-pin ' + pin.category + (isSelected ? ' selected' : '') + '">' + letter + '</div>',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });
        var m = window.L.marker([pin.lat, pin.lng], { icon: icon }).addTo(lMap);
        m.on('click', function() { selectPin(pin.id); });
        lMarkers[pin.id] = m;
        bounds.push([pin.lat, pin.lng]);
      });
      if (refit) lMap.fitBounds(bounds, { padding: [28, 28], maxZoom: 14 });
    }

    function renderPins(refit) {
      if (mode === 'google') renderGooglePins(refit);
      else if (mode === 'leaflet') renderLeafletPins(refit);
    }

    window.initSeerGoogleMap = function() {
      if (mode === 'leaflet') return;
      mode = 'google';
      gMap = new window.google.maps.Map(document.getElementById('map'), {
        center: { lat: 25.2048, lng: 55.2708 },
        zoom: 11,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false
      });
      notifyParent({ type: 'seer-map-ready', provider: 'google' });
      renderPins(true);
    };

    window.bootLeafletFallback = function() {
      if (mode === 'leaflet') return;
      mode = 'leaflet';
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
      var script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = function() {
        document.getElementById('map').innerHTML = '';
        lMap = window.L.map('map', { zoomControl: true, attributionControl: true });
        window.L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
          subdomains: 'abcd',
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap &copy; CARTO'
        }).addTo(lMap);
        notifyParent({ type: 'seer-map-ready', provider: 'leaflet' });
        renderPins(true);
      };
      document.head.appendChild(script);
    };

    window.gm_authFailure = function() {
      window.bootLeafletFallback();
    };

    window.addEventListener('message', function(event) {
      if (event.origin !== window.location.origin) return;
      if (!event.data || event.data.type !== 'seer-map-pins') return;
      var nextPins = Array.isArray(event.data.pins) ? event.data.pins : [];
      var sig = nextPins.map(function(p) { return p.id + ':' + p.lat + ',' + p.lng; }).join('|');
      var refit = sig !== lastPinSignature;
      lastPinSignature = sig;
      currentPins = nextPins;
      currentSelectedId = event.data.selectedId || null;
      renderPins(refit);
    });

    if (${hasGoogleKey ? 'false' : 'true'}) {
      window.bootLeafletFallback();
    }
  </script>
  ${googleScriptTag}
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      orianeConfigured: Boolean(ORIANE_API_KEY),
      googlePlacesConfigured: Boolean(GOOGLE_MAPS_API_KEY),
    });
  }

  if (req.method === 'GET' && urlPath === '/api/maps/embed') {
    const html = buildMapsEmbedHtml();
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(html);
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/places/search') {
    Promise.resolve(handleGooglePlacesSearch(req, res)).catch((err) => {
      if (!res.headersSent) {
        sendJson(res, 500, {
          ok: false,
          reason: 'internal_error',
          message: err instanceof Error ? err.message : 'Unexpected proxy error',
        });
      }
    });
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/oriane/reel') {
    Promise.resolve(handleOrianeReel(req, res)).catch((err) => {
      if (!res.headersSent) {
        sendJson(res, 500, {
          ok: false,
          reason: 'internal_error',
          message: err instanceof Error ? err.message : 'Unexpected proxy error',
        });
      }
    });
    return;
  }

  proxyToMetro(req, res);
});

// Forward WebSocket upgrades (Expo Metro HMR)
server.on('upgrade', (req, socket, head) => {
  const upstream = net.connect(METRO_PORT, METRO_HOST, () => {
    upstream.write(
      `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n` +
        Object.entries(req.headers)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join('\r\n') +
        '\r\n\r\n',
    );
    if (head.length > 0) upstream.write(head);
    upstream.pipe(socket);
    socket.pipe(upstream);
  });
  upstream.on('error', () => socket.destroy());
});

const START_METRO = process.argv.includes('--start-metro');

let metroChild = null;
if (START_METRO) {
  const expoCliPath = require.resolve('expo/bin/cli');
  metroChild = spawn(
    process.execPath,
    [expoCliPath, 'start', '--web', '--port', String(METRO_PORT)],
    { stdio: 'inherit' },
  );
  const shutdown = () => {
    if (metroChild && !metroChild.killed) {
      metroChild.kill('SIGTERM');
    }
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  metroChild.on('error', (err) => {
    console.error('[seer-proxy] Failed to start Metro:', err.message);
    server.close(() => process.exit(1));
  });
  metroChild.on('exit', (code) => {
    server.close(() => process.exit(code ?? 0));
  });
}

server.listen(LISTEN_PORT, '0.0.0.0', () => {
  console.log(
    `[seer-proxy] Listening on http://0.0.0.0:${LISTEN_PORT} -> Metro:${METRO_PORT} (Oriane ${ORIANE_API_KEY ? 'LIVE' : 'UNCONFIGURED'})`,
  );
});
