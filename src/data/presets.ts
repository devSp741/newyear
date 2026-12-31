import type { PresetMode, WishConfig } from '../types/wish';

export const PRESET_CONFIGS: Record<PresetMode, WishConfig> = {
  partner: {
    preset: 'partner',
    recipientName: 'Anjali',
    senderName: 'Satyam',
    targetYear: 2027,
    constellationShape: 'heart',
    eyebrow: 'STEPPING INTO OUR FOREVER',
    headline: 'Every passing year brought me closer to you.',
    subheadline: 'Connect the stars, add our moments, and make a wish for our 2027.',
    constellationTag: 'Written in the stars',
    memories: [
      {
        id: 'm1',
        caption: 'The smile that already feels like home.',
        palette: 'rose',
      },
      {
        id: 'm2',
        caption: 'Counting every quiet moment beside you.',
        palette: 'lavender',
      },
      {
        id: 'm3',
        caption: 'From choosing you once, to choosing you for life.',
        palette: 'champagne',
      },
      {
        id: 'm4',
        caption: 'Next chapter: forever together.',
        palette: 'plum',
      },
    ],
    lanterns: [
      {
        id: 'l1',
        title: 'Our Forever Year',
        detail: 'Stepping into 2027 hand in hand, ready for every milestone ahead.',
      },
      {
        id: 'l2',
        title: 'Quiet Chai Mornings',
        detail: 'Slow mornings together before the rest of the world wakes up.',
      },
      {
        id: 'l3',
        title: 'Always Your Home',
        detail: 'Through every busy week or loud day, my shoulder is yours first.',
      },
      {
        id: 'l4',
        title: 'A Lifetime of Trips',
        detail: 'Collecting sunsets, long drives, and memories as one.',
      },
      {
        id: 'l5',
        title: 'Every Prayer Answered',
        detail: 'May 2027 bring you peace, joy, and everything your heart deserves.',
      },
    ],
    letterSalutation: 'My Dearest Anjali,',
    letterParagraphs: [
      'As this year turns its final page, my biggest blessing is simply having you in my life. You turned my ordinary days into something I look forward to with my whole heart.',
      'Soon you will walk beside me not just in memories, but for a lifetime. Wishing you a radiant 2027 — peaceful, joyful, and ours in every way.',
    ],
    letterSignOff: 'Yours for this year and every one after,',
  },

  friend: {
    preset: 'friend',
    recipientName: 'Riya',
    senderName: 'Kabir',
    targetYear: 2027,
    constellationShape: 'starburst',
    eyebrow: 'TO MY CONSTANT · 2027',
    headline: 'Good friends make every year feel unforgettable.',
    subheadline: 'Trace the constellation, flip the photos, and light a wish for 2027.',
    constellationTag: 'Shining brighter together',
    memories: [
      {
        id: 'f1',
        caption: '2 AM voice notes & unfiltered chaos.',
        palette: 'champagne',
      },
      {
        id: 'f2',
        caption: 'Spontaneous food runs that saved the week.',
        palette: 'rose',
      },
      {
        id: 'f3',
        caption: 'Blurry candid photos & loud laughs.',
        palette: 'lavender',
      },
      {
        id: 'f4',
        caption: 'Ready for an even bigger 2027.',
        palette: 'plum',
      },
    ],
    lanterns: [
      {
        id: 'fl1',
        title: 'That Group Trip',
        detail: 'Finally taking the trip out of our pinned chat.',
      },
      {
        id: 'fl2',
        title: 'Big Wins Ahead',
        detail: 'Cheering loudly for every bold step you take.',
      },
      {
        id: 'fl3',
        title: 'Endless Laughs',
        detail: 'Never too busy for an evening catch-up.',
      },
      {
        id: 'fl4',
        title: 'Pure Peace',
        detail: 'Good vibes and zero stress all year.',
      },
    ],
    letterSalutation: 'Hey Riya,',
    letterParagraphs: [
      'Thank you for answering every call, hyping me up, and making the noisy days way lighter.',
      'Cheers to bigger wins, wild stories, and staying unstoppable in 2027.',
    ],
    letterSignOff: 'Cheers,',
  },

  family: {
    preset: 'family',
    recipientName: 'Maa & Papa',
    senderName: 'Satyam',
    targetYear: 2027,
    constellationShape: 'crescent',
    eyebrow: 'WITH GRATITUDE · 2027',
    headline: 'Every step forward begins with the warmth of home.',
    subheadline: 'Light the stars, browse our moments, and release a blessing for 2027.',
    constellationTag: 'Guided by your light',
    memories: [
      {
        id: 'fa1',
        caption: 'Morning tea & quiet courtyard sunlight.',
        palette: 'champagne',
      },
      {
        id: 'fa2',
        caption: 'Home-cooked comfort & endless care.',
        palette: 'rose',
      },
      {
        id: 'fa3',
        caption: 'Festive lights under one roof.',
        palette: 'lavender',
      },
    ],
    lanterns: [
      {
        id: 'fal1',
        title: 'Health & Peace',
        detail: 'Abundant health and restful mornings all year.',
      },
      {
        id: 'fal2',
        title: 'Family Trip',
        detail: 'A slow, memorable getaway together in 2027.',
      },
      {
        id: 'fal3',
        title: 'Dinner Together',
        detail: 'More laughter around the dining table.',
      },
      {
        id: 'fal4',
        title: 'Proud Moments',
        detail: 'Bringing home news that makes you smile.',
      },
    ],
    letterSalutation: 'Dear Maa & Papa,',
    letterParagraphs: [
      'Thank you for every silent prayer, steady support, and warm corner of home you give me.',
      'Wishing you good health, peace, and joyful celebrations throughout 2027.',
    ],
    letterSignOff: 'With love,',
  },
};

export const PRESET_LABELS: Record<PresetMode, { title: string; subtitle: string }> = {
  partner: {
    title: 'Fiancée / Partner',
    subtitle: 'Heart constellation & forever promises',
  },
  friend: {
    title: 'Best Friend',
    subtitle: 'Starburst memories & bold 2027',
  },
  family: {
    title: 'Family & Home',
    subtitle: 'Crescent blessings & gratitude',
  },
};

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

interface CompactSharePayload {
  p: PresetMode;
  r?: string;
  s?: string;
  y?: number;
  cs?: WishConfig['constellationShape'];
  hl?: string;
  sh?: string;
  ls?: string;
  lp?: string[];
  lo?: string;
  mem?: WishConfig['memories'];
  lan?: WishConfig['lanterns'];
  au?: string;
  al?: string;
}

export interface ShareBuildResult {
  url: string;
  embeddedPhotosCount: number;
  skippedPhotosCount: number;
  skippedLocalAudio: boolean;
}

const MAX_SAFE_VERCEL_URL_LENGTH = 13500;

export function buildShareUrlWithReport(
  config: WishConfig,
  previewMode = true
): ShareBuildResult {
  const base = PRESET_CONFIGS[config.preset];
  const payload: CompactSharePayload = { p: config.preset };

  if (config.recipientName !== base.recipientName) payload.r = config.recipientName;
  if (config.senderName !== base.senderName) payload.s = config.senderName;
  if (config.targetYear !== base.targetYear) payload.y = config.targetYear;
  if (config.constellationShape !== base.constellationShape) payload.cs = config.constellationShape;
  if (config.headline !== base.headline) payload.hl = config.headline;
  if (config.subheadline !== base.subheadline) payload.sh = config.subheadline;
  if (config.letterSalutation !== base.letterSalutation) payload.ls = config.letterSalutation;
  if (JSON.stringify(config.letterParagraphs) !== JSON.stringify(base.letterParagraphs)) {
    payload.lp = config.letterParagraphs;
  }
  if (config.letterSignOff !== base.letterSignOff) payload.lo = config.letterSignOff;

  if (JSON.stringify(config.lanterns) !== JSON.stringify(base.lanterns)) {
    payload.lan = config.lanterns;
  }

  let skippedLocalAudio = false;
  if (config.customAudioUrl) {
    if (/^https?:\/\//i.test(config.customAudioUrl)) {
      payload.au = config.customAudioUrl;
      if (config.customAudioLabel) payload.al = config.customAudioLabel;
    } else if (config.customAudioUrl.startsWith('blob:')) {
      skippedLocalAudio = true;
    }
  }

  const makeUrl = (p: CompactSharePayload): string => {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('w', toBase64Url(JSON.stringify(p)));
    if (previewMode) {
      url.searchParams.set('preview', '1');
    }
    return url.toString();
  };

  // Embed HTTPS URLs and compact compressed data:image thumbnails within safe Vercel URL budget
  let embeddedPhotosCount = 0;
  let skippedPhotosCount = 0;

  const workingMemories = config.memories.map((m) => ({
    ...m,
    imageUrl:
      m.imageUrl && (/^https?:\/\//i.test(m.imageUrl) || m.imageUrl.startsWith('data:image/'))
        ? m.imageUrl
        : undefined,
  }));

  // Iteratively trim uploaded data:image photos from last to first only if URL exceeds safe limit
  let candidateMemories = workingMemories.map((m) => ({ ...m }));
  const totalUploaded = candidateMemories.filter((m) => Boolean(m.imageUrl)).length;

  for (let pass = 0; pass <= candidateMemories.length; pass += 1) {
    const testPayload: CompactSharePayload = { ...payload };
    if (JSON.stringify(candidateMemories) !== JSON.stringify(base.memories)) {
      testPayload.mem = candidateMemories;
    }
    const candidateUrl = makeUrl(testPayload);
    if (candidateUrl.length <= MAX_SAFE_VERCEL_URL_LENGTH) {
      embeddedPhotosCount = candidateMemories.filter((m) => Boolean(m.imageUrl)).length;
      skippedPhotosCount = Math.max(0, totalUploaded - embeddedPhotosCount);
      return {
        url: candidateUrl,
        embeddedPhotosCount,
        skippedPhotosCount,
        skippedLocalAudio,
      };
    }

    // Drop the last remaining data:image entry and retry
    const dropIdx = [...candidateMemories]
      .reverse()
      .findIndex((m) => m.imageUrl?.startsWith('data:image/'));
    if (dropIdx === -1) break;
    const actualIdx = candidateMemories.length - 1 - dropIdx;
    candidateMemories[actualIdx] = { ...candidateMemories[actualIdx], imageUrl: undefined };
  }

  // Final safe URL fallback without embedded photos
  const fallbackMemories = candidateMemories.map((m) => ({
    ...m,
    imageUrl: m.imageUrl && /^https?:\/\//i.test(m.imageUrl) ? m.imageUrl : undefined,
  }));
  if (JSON.stringify(fallbackMemories) !== JSON.stringify(base.memories)) {
    payload.mem = fallbackMemories;
  }

  embeddedPhotosCount = fallbackMemories.filter((m) => Boolean(m.imageUrl)).length;
  skippedPhotosCount = Math.max(0, totalUploaded - embeddedPhotosCount);

  return {
    url: makeUrl(payload),
    embeddedPhotosCount,
    skippedPhotosCount,
    skippedLocalAudio,
  };
}

export function buildShareUrl(config: WishConfig, previewMode = true): string {
  return buildShareUrlWithReport(config, previewMode).url;
}

export function hydrateWishFromUrl(): { config: WishConfig; isPreview: boolean } {
  const params = new URLSearchParams(window.location.search);
  const isPreview = params.get('preview') === '1';
  const encoded = params.get('w');

  if (encoded) {
    try {
      const parsed = JSON.parse(fromBase64Url(encoded)) as CompactSharePayload;
      const presetKey: PresetMode =
        parsed.p && parsed.p in PRESET_CONFIGS ? parsed.p : 'partner';
      const base = PRESET_CONFIGS[presetKey];
      return {
        isPreview,
        config: {
          ...base,
          recipientName: parsed.r ?? base.recipientName,
          senderName: parsed.s ?? base.senderName,
          targetYear: parsed.y ?? base.targetYear,
          constellationShape: parsed.cs ?? base.constellationShape,
          headline: parsed.hl ?? base.headline,
          subheadline: parsed.sh ?? base.subheadline,
          letterSalutation: parsed.ls ?? base.letterSalutation,
          letterParagraphs: parsed.lp ?? base.letterParagraphs,
          letterSignOff: parsed.lo ?? base.letterSignOff,
          memories: parsed.mem ?? base.memories,
          lanterns: parsed.lan ?? base.lanterns,
          customAudioUrl: parsed.au,
          customAudioLabel: parsed.al,
        },
      };
    } catch {
      // Fallback cleanly if token is invalid
    }
  }

  const modeParam = params.get('mode') as PresetMode | null;
  const presetKey: PresetMode =
    modeParam && modeParam in PRESET_CONFIGS ? modeParam : 'partner';
  const base = PRESET_CONFIGS[presetKey];
  const to = params.get('to');
  const from = params.get('from');

  return {
    isPreview,
    config: {
      ...base,
      recipientName: to || base.recipientName,
      senderName: from || base.senderName,
      letterSalutation: to ? `${base.letterSalutation.split(' ')[0]} ${to},` : base.letterSalutation,
    },
  };
}
