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

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      orianeConfigured: Boolean(ORIANE_API_KEY),
      googlePlacesConfigured: Boolean(GOOGLE_MAPS_API_KEY),
    });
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
