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
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const LLM_API_KEY =
  process.env.LLM_API_KEY ||
  process.env.GROQ_API_KEY ||
  process.env.OPENROUTER_API_KEY ||
  '';
const LLM_API_URL =
  process.env.LLM_API_URL ||
  (process.env.GROQ_API_KEY
    ? 'https://api.groq.com/openai/v1/chat/completions'
    : process.env.OPENROUTER_API_KEY
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.groq.com/openai/v1/chat/completions');
const LLM_MODEL =
  process.env.LLM_MODEL ||
  (process.env.OPENROUTER_API_KEY && !process.env.GROQ_API_KEY
    ? 'meta-llama/llama-3.3-70b-instruct:free'
    : 'openai/gpt-oss-20b');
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
  'places.photos',
  'places.dineIn',
  'places.delivery',
  'places.takeout',
  'places.reservable',
  'places.outdoorSeating',
  'places.goodForGroups',
  'places.servesBreakfast',
  'places.servesLunch',
  'places.servesDinner',
  'places.servesCoffee',
  'places.servesDessert',
  'places.servesVegetarianFood',
  'places.parkingOptions',
  'places.accessibilityOptions',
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
  const MAX_BYTES = 512 * 1024;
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
    popularComments: Array.isArray(item.popularComments)
      ? item.popularComments
          .map((c) => {
            if (typeof c === 'string') {
              return { text: c.trim(), author: null, likesCount: null };
            }
            if (c && typeof c === 'object') {
              const text = String(c.text ?? c.comment ?? c.body ?? '').trim();
              if (!text) return null;
              return {
                text: text.slice(0, 220),
                author: c.author ?? c.username ?? c.profileHandle ?? null,
                likesCount:
                  typeof c.likesCount === 'number' ? c.likesCount : null,
              };
            }
            return null;
          })
          .filter(Boolean)
          .slice(0, 6)
      : [],
    frames: Array.isArray(firstMedia?.frames ?? item.frames)
      ? (firstMedia?.frames ?? item.frames)
          .map((f) => (typeof f === 'string' ? f : f?.url ?? f?.mediaUrl ?? ''))
          .filter((u) => typeof u === 'string' && /^https?:\/\//i.test(u))
          .slice(0, 6)
      : [],
  };
}

const VALID_CATEGORIES = new Set([
  'recipe',
  'course',
  'resource',
  'place',
  'itinerary',
  'inspiration',
  'other',
]);

const VALID_RESOURCE_TYPES = new Set([
  'book',
  'podcast',
  'youtube',
  'substack',
  'article',
]);

async function classifyAndExtractWithLLM(normalized) {
  if (!LLM_API_KEY) return null;
  const promptPayload = {
    title: normalized.title,
    caption: (normalized.caption || '').slice(0, 1800),
    transcript: (normalized.transcript || '').slice(0, 1400),
    onScreenText: (normalized.onScreenText || []).slice(0, 10),
    hashtags: (normalized.hashtags || []).slice(0, 15),
    mentions: (normalized.mentions || []).slice(0, 8),
    locationName: normalized.locationName,
    locationCity: normalized.locationCity,
    popularComments: (normalized.popularComments || [])
      .map((c) => c.text)
      .slice(0, 5),
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(LLM_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LLM_API_KEY}`,
      },
      body: JSON.stringify({
        model: LLM_MODEL,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You classify social media reels into exactly one category: "recipe", "course", "resource", "place", "itinerary", "inspiration", or "other". ' +
              'Use "course" ONLY for structured courses, bootcamps, or certifications. ' +
              'Use "resource" for books, podcasts, YouTube videos/channels, Substacks/newsletters, or articles/reading lists. ' +
              'Use "inspiration" for motivational quotes, fitness/running, mindset, self-improvement, or aesthetic lifestyle reels. ' +
              'Use "other" if it does not clearly fit any of those. Never classify non-location reels as "place". ' +
              'Return valid JSON with keys: category, title, summary, placeKind ("restaurant"|"hotel"|"attraction"|null), placeQuery (string|null), quote (string|null), theme (string|null), resourceType ("book"|"podcast"|"youtube"|"substack"|"article"|null), resources ([{title,creator,mediaType,note,url}]), takeaways (string[]), ingredients ([{name,quantity,estimatedAed}]), steps (string[]), menuItems ([{name,priceLabel}]), courses ([{title,provider,audience,duration,costLabel,url}]), stops ([{day,timeSlot,title,area,note,estimatedAed}]), commentHighlights (string[]).',
          },
          {
            role: 'user',
            content: JSON.stringify(promptPayload),
          },
        ],
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    const raw = json?.choices?.[0]?.message?.content;
    if (!raw || typeof raw !== 'string') return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !VALID_CATEGORIES.has(parsed.category)) return null;
    const strArr = (val) =>
      Array.isArray(val)
        ? val.filter((x) => typeof x === 'string' && x.trim().length > 0)
        : [];
    return {
      category: parsed.category,
      title: typeof parsed.title === 'string' ? parsed.title.trim() : undefined,
      summary:
        typeof parsed.summary === 'string' ? parsed.summary.trim() : undefined,
      placeKind:
        parsed.placeKind === 'restaurant' ||
        parsed.placeKind === 'hotel' ||
        parsed.placeKind === 'attraction'
          ? parsed.placeKind
          : null,
      placeQuery:
        typeof parsed.placeQuery === 'string' && parsed.placeQuery.trim()
          ? parsed.placeQuery.trim()
          : null,
      quote:
        typeof parsed.quote === 'string' && parsed.quote.trim()
          ? parsed.quote.trim()
          : null,
      theme:
        typeof parsed.theme === 'string' && parsed.theme.trim()
          ? parsed.theme.trim()
          : null,
      takeaways: strArr(parsed.takeaways),
      steps: strArr(parsed.steps),
      commentHighlights: strArr(parsed.commentHighlights),
      ingredients: Array.isArray(parsed.ingredients)
        ? parsed.ingredients.filter((i) => i && typeof i.name === 'string')
        : [],
      menuItems: Array.isArray(parsed.menuItems)
        ? parsed.menuItems
            .filter((m) => m && typeof m.name === 'string')
            .map((m) => ({
              name: m.name.trim(),
              priceLabel:
                typeof m.priceLabel === 'string' ? m.priceLabel.trim() : '',
            }))
        : [],
      courses: Array.isArray(parsed.courses)
        ? parsed.courses.filter((c) => c && typeof c.title === 'string')
        : [],
      resourceType: VALID_RESOURCE_TYPES.has(parsed.resourceType)
        ? parsed.resourceType
        : null,
      resources: Array.isArray(parsed.resources)
        ? parsed.resources
            .filter((r) => r && typeof r.title === 'string')
            .map((r) => ({
              title: r.title.trim(),
              creator: typeof r.creator === 'string' ? r.creator.trim() : '',
              mediaType: VALID_RESOURCE_TYPES.has(r.mediaType)
                ? r.mediaType
                : VALID_RESOURCE_TYPES.has(parsed.resourceType)
                  ? parsed.resourceType
                  : 'article',
              note: typeof r.note === 'string' ? r.note.trim() : '',
              url:
                typeof r.url === 'string' && /^https?:\/\//i.test(r.url.trim())
                  ? r.url.trim()
                  : '',
            }))
        : [],
      stops: Array.isArray(parsed.stops)
        ? parsed.stops.filter((s) => s && typeof s.title === 'string')
        : [],
    };
  } catch {
    return null;
  }
}

function hasStrongPlaceSignal(normalized) {
  if (normalized.locationName || normalized.locationCompleteAddress) return true;
  if (
    typeof normalized.latitude === 'number' &&
    typeof normalized.longitude === 'number'
  ) {
    return true;
  }
  const text = [
    normalized.title || '',
    normalized.caption || '',
    ...(normalized.hashtags || []),
    ...(normalized.onScreenText || []),
  ]
    .join(' ')
    .toLowerCase();
  if (text.includes('📍')) return true;
  if (
    /\b(recipe|ingredients|cook|bake|tablespoon|teaspoon|flash fry)\b/.test(
      text,
    )
  ) {
    return false;
  }
  return /\b(restaurant|cafe|bakery|bistro|hotel|resort|staycation|wheretoeat|dubairestaurant|brunch|dinner|coffee|menu|buffet|dine|reservation|rooftop|opening|pastry)\b/.test(
    text,
  );
}

async function enrichNormalizedReel(normalized) {
  const aiInsights = await classifyAndExtractWithLLM(normalized);
  const shouldLookupPlace = aiInsights
    ? aiInsights.category === 'place' || aiInsights.category === 'itinerary'
    : hasStrongPlaceSignal(normalized);

  let googlePlace = null;
  if (shouldLookupPlace) {
    const placeQuery =
      (typeof aiInsights?.placeQuery === 'string' &&
        aiInsights.placeQuery.trim()) ||
      buildGooglePlaceQuery(normalized);
    if (placeQuery) {
      const lookup = await lookupGooglePlace(placeQuery, {
        latitude: normalized.latitude,
        longitude: normalized.longitude,
      });
      googlePlace = lookup.place;
    }
  }
  return { ...normalized, aiInsights, googlePlace };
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
    const rawPhotos = Array.isArray(p.photos) ? p.photos.slice(0, 6) : [];
    const photos = rawPhotos
      .map((ph) => ph?.name)
      .filter((n) => typeof n === 'string' && /^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(n))
      .map((n) => `/api/places/photo?name=${encodeURIComponent(n)}`);
    const photoAttributions = Array.from(
      new Set(
        rawPhotos.flatMap((ph) =>
          Array.isArray(ph?.authorAttributions)
            ? ph.authorAttributions
                .map((a) => a?.displayName)
                .filter((d) => typeof d === 'string' && d.trim().length > 0)
            : [],
        ),
      ),
    );
    const amenities = [];
    if (p.dineIn) amenities.push('Dine-in');
    if (p.delivery) amenities.push('Delivery');
    if (p.takeout) amenities.push('Takeout');
    if (p.reservable) amenities.push('Reservations');
    if (p.outdoorSeating) amenities.push('Outdoor seating');
    if (p.goodForGroups) amenities.push('Good for groups');
    if (p.servesBreakfast) amenities.push('Breakfast');
    if (p.servesCoffee) amenities.push('Coffee');
    if (p.servesDessert) amenities.push('Dessert');
    if (p.servesVegetarianFood) amenities.push('Vegetarian options');
    if (
      p.parkingOptions &&
      Object.values(p.parkingOptions).some((v) => v === true)
    ) {
      amenities.push('Parking');
    }
    if (p.accessibilityOptions?.wheelchairAccessibleEntrance === true) {
      amenities.push('Wheelchair accessible');
    }
    if (p.accessibilityOptions?.wheelchairAccessibleParking === true) {
      amenities.push('Accessible parking');
    }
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
        photos,
        photoAttributions,
        amenities,
        reservable: Boolean(p.reservable),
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
      const enriched = await enrichNormalizedReel(normalized);
      return sendJson(res, 200, {
        ok: true,
        data: enriched,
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
      const enriched = await enrichNormalizedReel(normalized);
      return sendJson(res, 200, {
        ok: true,
        data: enriched,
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
    .seer-marker {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 7px 2px 2px;
      border-radius: 999px;
      background: #FFFFFF;
      border: 2px solid #065F46;
      box-shadow: 0 2px 8px rgba(17, 24, 39, 0.22);
      cursor: pointer;
      user-select: none;
      white-space: nowrap;
      font-family: system-ui, -apple-system, sans-serif;
      transition: transform 0.14s ease, box-shadow 0.14s ease;
    }
    .seer-marker.itinerary { border-color: #5B21B6; }
    .seer-marker.selected {
      transform: scale(1.08);
      border-color: #111827;
      background: #111827;
      box-shadow: 0 4px 12px rgba(17, 24, 39, 0.34);
    }
    .seer-marker-avatar {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      overflow: hidden;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #065F46;
      color: #FFFFFF;
    }
    .seer-marker.itinerary .seer-marker-avatar { background: #5B21B6; }
    .seer-marker-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .seer-marker-text {
      display: flex;
      flex-direction: column;
      line-height: 1.1;
      max-width: 96px;
    }
    .seer-marker-title {
      font-size: 10px;
      font-weight: 700;
      color: #111827;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .seer-marker.selected .seer-marker-title { color: #FFFFFF; }
    .seer-marker-sub {
      font-size: 9px;
      font-weight: 600;
      color: #4B5563;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .seer-marker.selected .seer-marker-sub { color: #D1D5DB; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var currentPins = [];
    var currentSelectedId = null;
    var mode = 'pending';
    var gMap = null;
    var gOverlays = [];
    var lMap = null;
    var lMarkers = {};
    var lastPinSignature = '';

    function isSafeImageUrl(url) {
      if (typeof url !== 'string') return false;
      return url.indexOf('https://') === 0 || url.indexOf('http://') === 0 || url.indexOf('/api/places/photo?') === 0;
    }

    function iconSvgForPin(pin) {
      var kind = String(pin.kindLabel || '').toLowerCase();
      if (kind.indexOf('hotel') !== -1) {
        return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v11"/><path d="M21 18v-5a2 2 0 0 0-2-2H3"/><path d="M7 11V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></svg>';
      }
      if (kind.indexOf('restaurant') !== -1 || kind.indexOf('cafe') !== -1 || kind.indexOf('bakery') !== -1) {
        return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>';
      }
      if (pin.category === 'itinerary') {
        return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>';
      }
      return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
    }

    function buildPinElement(pin, isSelected) {
      var el = document.createElement('div');
      el.className = 'seer-marker ' + (pin.category === 'itinerary' ? 'itinerary' : 'place') + (isSelected ? ' selected' : '');

      var avatar = document.createElement('div');
      avatar.className = 'seer-marker-avatar';
      if (isSafeImageUrl(pin.thumbnailUrl)) {
        var img = document.createElement('img');
        img.src = pin.thumbnailUrl;
        img.alt = '';
        img.onerror = function() {
          avatar.innerHTML = iconSvgForPin(pin);
        };
        avatar.appendChild(img);
      } else {
        avatar.innerHTML = iconSvgForPin(pin);
      }
      el.appendChild(avatar);

      var textWrap = document.createElement('div');
      textWrap.className = 'seer-marker-text';
      var titleEl = document.createElement('div');
      titleEl.className = 'seer-marker-title';
      titleEl.textContent = pin.title || 'Place';
      textWrap.appendChild(titleEl);

      var subEl = document.createElement('div');
      subEl.className = 'seer-marker-sub';
      if (typeof pin.rating === 'number') {
        subEl.textContent = '★ ' + pin.rating.toFixed(1);
      } else if (pin.priceLabel) {
        subEl.textContent = pin.priceLabel;
      } else {
        subEl.textContent = pin.kindLabel || '';
      }
      textWrap.appendChild(subEl);
      el.appendChild(textWrap);

      el.addEventListener('click', function(ev) {
        ev.stopPropagation();
        selectPin(pin.id);
      });
      return el;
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

    function clearGoogleOverlays() {
      gOverlays.forEach(function(ov) { ov.setMap(null); });
      gOverlays = [];
    }

    function createGooglePinOverlay(pin, isSelected) {
      var overlay = new window.google.maps.OverlayView();
      overlay.div = null;
      overlay.onAdd = function() {
        var div = document.createElement('div');
        div.style.position = 'absolute';
        div.style.transform = 'translate(-50%, -50%)';
        div.style.zIndex = isSelected ? '999' : '1';
        div.appendChild(buildPinElement(pin, isSelected));
        this.div = div;
        var panes = this.getPanes();
        if (panes && panes.overlayMouseTarget) {
          panes.overlayMouseTarget.appendChild(div);
        }
      };
      overlay.draw = function() {
        if (!this.div) return;
        var projection = this.getProjection();
        if (!projection) return;
        var pos = projection.fromLatLngToDivPixel(new window.google.maps.LatLng(pin.lat, pin.lng));
        if (pos) {
          this.div.style.left = pos.x + 'px';
          this.div.style.top = pos.y + 'px';
        }
      };
      overlay.onRemove = function() {
        if (this.div && this.div.parentNode) {
          this.div.parentNode.removeChild(this.div);
        }
        this.div = null;
      };
      overlay.setMap(gMap);
      return overlay;
    }

    function renderGooglePins(refit) {
      if (!gMap || !window.google || !window.google.maps) return;
      clearGoogleOverlays();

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
        gOverlays.push(createGooglePinOverlay(pin, isSelected));
        bounds.extend({ lat: pin.lat, lng: pin.lng });
      });

      if (refit) {
        if (currentPins.length === 1) {
          gMap.setCenter({ lat: currentPins[0].lat, lng: currentPins[0].lng });
          gMap.setZoom(14);
        } else {
          gMap.fitBounds(bounds, 44);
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
        var node = buildPinElement(pin, isSelected);
        var icon = window.L.divIcon({
          className: '',
          html: node.outerHTML,
          iconSize: [110, 32],
          iconAnchor: [55, 16]
        });
        var m = window.L.marker([pin.lat, pin.lng], { icon: icon, zIndexOffset: isSelected ? 1000 : 0 }).addTo(lMap);
        m.on('click', function() { selectPin(pin.id); });
        lMarkers[pin.id] = m;
        bounds.push([pin.lat, pin.lng]);
      });
      if (refit) lMap.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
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

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 40;
const rateBuckets = new Map();

function checkRateLimit(req) {
  const nfIp = req.headers['x-nf-client-connection-ip'];
  const ip =
    (typeof nfIp === 'string' && nfIp.trim()) ||
    req.socket?.remoteAddress ||
    'unknown';
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateBuckets.set(ip, { windowStart: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

const UAE_GROCERY_STORES = [
  { name: 'QualityFood UAE', host: 'www.qualityfood.ae' },
  { name: 'Casinetto UAE', host: 'casinetto.com' },
];
const GROCERY_CACHE_TTL_MS = 10 * 60_000;
const groceryPriceCache = new Map();

function scoreProductMatch(query, title) {
  const qWords = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2);
  const tLower = String(title || '').toLowerCase();
  if (!qWords.length) return 0;
  let hits = 0;
  for (const w of qWords) {
    if (tLower.includes(w)) hits += 1;
  }
  return hits / qWords.length;
}

async function lookupUaeGroceryOffers(ingredientName) {
  const key = ingredientName.trim().toLowerCase();
  if (!key) return [];
  const cached = groceryPriceCache.get(key);
  if (cached && Date.now() - cached.at < GROCERY_CACHE_TTL_MS) {
    return cached.offers;
  }

  const results = await Promise.all(
    UAE_GROCERY_STORES.map(async (store) => {
      try {
        const url = `https://${store.host}/search/suggest.json?q=${encodeURIComponent(
          ingredientName,
        )}&resources%5Btype%5D=product&resources%5Blimit%5D=5`;
        const res = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; SeerApp/1.0)',
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return null;
        const json = await res.json();
        const products = json?.resources?.results?.products;
        if (!Array.isArray(products) || products.length === 0) return null;

        const candidates = products
          .map((p) => {
            const priceAed = Number.parseFloat(String(p.price ?? ''));
            if (!Number.isFinite(priceAed) || priceAed <= 0 || priceAed > 500) {
              return null;
            }
            return {
              store: store.name,
              productTitle: String(p.title || ingredientName).trim(),
              priceAed: Math.round(priceAed * 100) / 100,
              url: p.url?.startsWith('http')
                ? p.url
                : `https://${store.host}${p.url || ''}`,
              available: p.available !== false,
              score: scoreProductMatch(ingredientName, p.title),
            };
          })
          .filter(Boolean)
          .filter((c) => c.score >= 0.45);

        if (candidates.length === 0) return null;
        candidates.sort((a, b) => {
          if (a.available !== b.available) return a.available ? -1 : 1;
          if (Math.abs(b.score - a.score) > 0.2) return b.score - a.score;
          return a.priceAed - b.priceAed;
        });
        const best = candidates[0];
        return {
          store: best.store,
          productTitle: best.productTitle,
          priceAed: best.priceAed,
          url: best.url,
        };
      } catch {
        return null;
      }
    }),
  );

  const offers = results
    .filter(Boolean)
    .sort((a, b) => a.priceAed - b.priceAed);
  groceryPriceCache.set(key, { at: Date.now(), offers });
  return offers;
}

async function handleGroceryPrices(req, res) {
  if (!checkRateLimit(req)) {
    sendJson(res, 429, {
      ok: false,
      reason: 'rate_limited',
      message: 'Too many requests; please wait a moment.',
    });
    return;
  }
  const body = await readJsonBody(req);
  const ingredients = Array.isArray(body?.ingredients)
    ? body.ingredients
        .map((x) => (typeof x === 'string' ? x.trim() : ''))
        .filter(Boolean)
        .slice(0, 15)
    : [];
  if (ingredients.length === 0) {
    sendJson(res, 400, {
      ok: false,
      reason: 'invalid_input',
      message: 'Provide an array of ingredient names.',
    });
    return;
  }

  const entries = await Promise.all(
    ingredients.map(async (name) => {
      const offers = await lookupUaeGroceryOffers(name);
      return [name, offers];
    }),
  );

  sendJson(res, 200, {
    ok: true,
    currency: 'AED',
    stores: UAE_GROCERY_STORES.map((s) => s.name),
    prices: Object.fromEntries(entries),
  });
}

async function handleVaultState(req, res) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    sendJson(res, 200, {
      ok: true,
      persistence: 'local',
      found: false,
    });
    return;
  }

  const headers = {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json',
  };

  if (req.method === 'GET') {
    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    const guestId = (parsedUrl.searchParams.get('guestId') || '').trim();
    if (!guestId || guestId.length > 80) {
      sendJson(res, 400, { ok: false, reason: 'invalid_guest_id' });
      return;
    }
    const sbRes = await fetch(
      `${SUPABASE_URL}/rest/v1/seer_vault_states?guest_id=eq.${encodeURIComponent(
        guestId,
      )}&select=reels,must_try_dishes,updated_at&limit=1`,
      { headers, signal: AbortSignal.timeout(5000) },
    );
    if (!sbRes.ok) {
      sendJson(res, 200, { ok: true, persistence: 'local', found: false });
      return;
    }
    const rows = await sbRes.json();
    const row = Array.isArray(rows) ? rows[0] : null;
    sendJson(res, 200, {
      ok: true,
      persistence: 'supabase',
      found: Boolean(row),
      reels: row?.reels ?? [],
      mustTryDishes: row?.must_try_dishes ?? [],
    });
    return;
  }

  if (req.method === 'PUT') {
    if (!checkRateLimit(req)) {
      sendJson(res, 429, { ok: false, reason: 'rate_limited' });
      return;
    }
    const body = await readJsonBody(req);
    const guestId =
      typeof body?.guestId === 'string' ? body.guestId.trim() : '';
    if (!guestId || guestId.length > 80) {
      sendJson(res, 400, { ok: false, reason: 'invalid_guest_id' });
      return;
    }
    const payload = {
      guest_id: guestId,
      reels: Array.isArray(body?.reels) ? body.reels.slice(0, 200) : [],
      must_try_dishes: Array.isArray(body?.mustTryDishes)
        ? body.mustTryDishes.slice(0, 200)
        : [],
      updated_at: new Date().toISOString(),
    };
    const sbRes = await fetch(`${SUPABASE_URL}/rest/v1/seer_vault_states`, {
      method: 'POST',
      headers: {
        ...headers,
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
    sendJson(res, 200, {
      ok: sbRes.ok,
      persistence: sbRes.ok ? 'supabase' : 'local',
    });
  }
}

export async function handleApiRequest(req, res) {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    sendJson(res, 200, {
      ok: true,
      orianeConfigured: Boolean(ORIANE_API_KEY),
      googlePlacesConfigured: Boolean(GOOGLE_MAPS_API_KEY),
      llmConfigured: Boolean(LLM_API_KEY),
      llmModel: LLM_API_KEY ? LLM_MODEL : null,
      supabaseConfigured: Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY),
    });
    return true;
  }

  if (req.method === 'GET' && urlPath === '/api/places/photo') {
    if (!GOOGLE_MAPS_API_KEY) {
      res.writeHead(503);
      res.end('Google Places API key not configured');
      return true;
    }
    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    const photoName = parsedUrl.searchParams.get('name') || '';
    if (!/^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(photoName)) {
      res.writeHead(400);
      res.end('Invalid photo name');
      return true;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const upstream = await fetch(
        `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=800`,
        {
          headers: { 'X-Goog-Api-Key': GOOGLE_MAPS_API_KEY },
          redirect: 'follow',
          signal: controller.signal,
        },
      );
      if (!upstream.ok) {
        res.writeHead(upstream.status);
        res.end('Photo unavailable');
        return true;
      }
      const contentType =
        upstream.headers.get('content-type') || 'image/jpeg';
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
      });
      res.end(buf);
    } catch {
      if (!res.headersSent) {
        res.writeHead(502);
        res.end('Failed to fetch photo');
      }
    } finally {
      clearTimeout(timer);
    }
    return true;
  }

  if (req.method === 'GET' && urlPath === '/api/maps/embed') {
    const html = buildMapsEmbedHtml();
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(html);
    return true;
  }

  if (req.method === 'POST' && urlPath === '/api/places/search') {
    if (!checkRateLimit(req)) {
      sendJson(res, 429, { ok: false, reason: 'rate_limited' });
      return true;
    }
    await handleGooglePlacesSearch(req, res);
    return true;
  }

  if (
    (req.method === 'GET' || req.method === 'PUT') &&
    urlPath === '/api/vault/state'
  ) {
    if (!checkRateLimit(req)) {
      sendJson(res, 429, { ok: false, reason: 'rate_limited' });
      return true;
    }
    await handleVaultState(req, res);
    return true;
  }

  if (req.method === 'POST' && urlPath === '/api/grocery/prices') {
    await handleGroceryPrices(req, res);
    return true;
  }

  if (req.method === 'POST' && urlPath === '/api/oriane/reel') {
    if (!checkRateLimit(req)) {
      sendJson(res, 429, {
        ok: false,
        reason: 'rate_limited',
        message: 'Too many requests; please wait a moment.',
      });
      return true;
    }
    await handleOrianeReel(req, res);
    return true;
  }

  return false;
}

const IS_SERVERLESS = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME,
);

if (!IS_SERVERLESS) {
  const server = http.createServer((req, res) => {
    handleApiRequest(req, res)
      .then((handled) => {
        if (!handled) proxyToMetro(req, res);
      })
      .catch((err) => {
        if (!res.headersSent) {
          sendJson(res, 500, {
            ok: false,
            reason: 'internal_error',
            message:
              err instanceof Error ? err.message : 'Unexpected proxy error',
          });
        }
      });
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
}
