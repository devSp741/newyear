import type { PresetMode, WishConfig } from '../types/wish';

export const PRESET_CONFIGS: Record<PresetMode, WishConfig> = {
  partner: {
    preset: 'partner',
    recipientName: 'Meera',
    senderName: 'Aarav',
    targetYear: 2027,
    constellationShape: 'heart',
    eyebrow: 'A NEW CHAPTER WRITTEN FOR US',
    headline: 'Some souls turn ordinary days into quiet grace.',
    subheadline:
      'Before the clock strikes midnight, take a breath and trace the year we lived — and every promise waiting on the other side of 2027.',
    constellationTag: 'Written in the stars',
    wrappedStats: [
      {
        label: 'Shared Moments',
        value: '365 Days',
        note: 'From unhurried mornings to late-night drives',
      },
      {
        label: 'Saved Memories',
        value: '06 Chapters',
        note: 'Little pages we never want to fold away',
      },
      {
        label: 'Next Horizon',
        value: '2027',
        note: 'More calm, more laughter, always together',
      },
    ],
    memories: [
      {
        id: 'm1',
        month: 'February 2026',
        title: 'First Evening Under Warm Lights',
        caption:
          'We stepped out for ten minutes and ended up talking until the streetlamps dimmed — the kind of quiet magic you cannot plan.',
        tag: 'Beginning',
        palette: 'rose',
      },
      {
        id: 'm2',
        month: 'April 2026',
        title: 'Rain on the Windshield',
        caption:
          'Two cups of cardamom chai, misted glass, and a playlist we replayed three times because neither of us wanted the drive to end.',
        tag: 'Unscripted',
        palette: 'lavender',
      },
      {
        id: 'm3',
        month: 'July 2026',
        title: 'Mid-Year Monsoon Escape',
        caption:
          'Leaving deadlines behind for misty hills, quiet balconies, and discovering how effortless silence feels with the right person.',
        tag: 'Getaway',
        palette: 'champagne',
      },
      {
        id: 'm4',
        month: 'September 2026',
        title: 'Small Victories Worth Toasting',
        caption:
          'Through every busy week and tired evening, having you in my corner turned hard days into things we overcame together.',
        tag: 'Gratitude',
        palette: 'plum',
      },
      {
        id: 'm5',
        month: 'November 2026',
        title: 'Festive Sparklers & Rooftop Skies',
        caption:
          'Golden marigolds, warm silhouettes against the dusk, and realizing that home is less of a place and more of a voice.',
        tag: 'Warmth',
        palette: 'rose',
      },
      {
        id: 'm6',
        month: 'December 2026',
        title: 'Standing at the Edge of 2027',
        caption:
          'Grateful for everything 2026 brought — and even more grateful for every unwritten page waiting for us next.',
        tag: 'Midnight',
        palette: 'champagne',
      },
    ],
    lanterns: [
      {
        id: 'l1',
        title: 'One Slow Sunrise Trip',
        detail: 'Pack light, leave early, and watch the first morning mist roll over quiet hills without checking a clock.',
      },
      {
        id: 'l2',
        title: 'Unplugged Sunday Mornings',
        detail: 'More slow breakfasts, warm coffee, and long conversations with phones left face-down in the other room.',
      },
      {
        id: 'l3',
        title: 'Be Each Other’s Calm',
        detail: 'Whatever 2027 asks of us, may we stay soft with each other on the loud days and celebrate every small win.',
      },
      {
        id: 'l4',
        title: 'More Unplanned Detours',
        detail: 'Say yes to late-night ice cream runs, scenic long routes, and memories we did not put on a calendar.',
      },
      {
        id: 'l5',
        title: 'A Year of Gentle Growth',
        detail: 'Dream boldly, protect your peace, and know you never have to carry any season alone.',
      },
    ],
    letterSalutation: 'Dearest Meera,',
    letterParagraphs: [
      'If 2026 taught me anything, it is that the rarest blessing in life is finding someone whose presence makes even an ordinary Tuesday feel worth remembering. You brought patience, laughter, and an anchor of quiet warmth into every corner of my year.',
      'As midnight arrives and 2027 opens its doors, my wish for you is simple: may this year hold gentle mornings, bold dreams that unfold right on time, and peace that stays with you long after the fireworks fade.',
      'Thank you for being my favourite chapter of 2026 — and the one I am most excited to carry into 2027.',
    ],
    letterSignOff: 'Always yours,',
  },

  friend: {
    preset: 'friend',
    recipientName: 'Riya',
    senderName: 'Kabir',
    targetYear: 2027,
    constellationShape: 'starburst',
    eyebrow: 'TO MY CONSTANT THROUGH THE CHAOS',
    headline: 'Good friends make the calendar feel far too short.',
    subheadline:
      'For the late-night voice notes, terrible jokes, and showing up before anyone even had to ask — here is to stepping into 2027 together.',
    constellationTag: 'Shining brighter together',
    wrappedStats: [
      {
        label: 'Voice Notes',
        value: '240+ Mins',
        note: 'Mostly starting with "you will not believe this"',
      },
      {
        label: 'Emergency Coffees',
        value: '48 Cups',
        note: 'Solved at least half our life crises',
      },
      {
        label: 'Next Chapter',
        value: '2027',
        note: 'Bigger wins, zero overthinking',
      },
    ],
    memories: [
      {
        id: 'f1',
        month: 'January 2026',
        title: 'Overly Ambitious Resolutions',
        caption:
          'We swore we would sleep by 10 PM every night — and then stayed up past 2 AM planning trips we still need to book.',
        tag: 'Classic Us',
        palette: 'champagne',
      },
      {
        id: 'f2',
        month: 'March 2026',
        title: 'The Spontaneous Food Run',
        caption:
          'Turned a random Wednesday slump into an impromptu feast and laughed until our cheeks hurt.',
        tag: 'Chaos',
        palette: 'rose',
      },
      {
        id: 'f3',
        month: 'June 2026',
        title: 'Honest Conversations',
        caption:
          'Thank you for telling me the truth gently when I needed perspective, and hyping me up when I doubted myself.',
        tag: 'Real One',
        palette: 'lavender',
      },
      {
        id: 'f4',
        month: 'October 2026',
        title: 'Festive Nights & Photo Reels',
        caption:
          'Dozens of blurry candid shots, mismatched outfits, and memories that still make me smile out of nowhere.',
        tag: 'Highlight',
        palette: 'plum',
      },
      {
        id: 'f5',
        month: 'December 2026',
        title: 'Closing Out 2026 Strong',
        caption:
          'Look how far we made it from where the year started — bruised knees maybe, zero regrets.',
        tag: 'Milestone',
        palette: 'champagne',
      },
    ],
    lanterns: [
      {
        id: 'fl1',
        title: 'The Trip Out of the Group Chat',
        detail: '2027 is the year our dream itinerary actually leaves the pinned messages and hits the road.',
      },
      {
        id: 'fl2',
        title: 'Career & Passion Wins',
        detail: 'Rooting loudly for every milestone, promotion, and brave leap you take this coming year.',
      },
      {
        id: 'fl3',
        title: 'More Unfiltered Laughs',
        detail: 'May life never get so busy that we forget to drop everything for a random evening catch-up.',
      },
      {
        id: 'fl4',
        title: 'Zero Settling for Less',
        detail: 'Protect your peace, walk away from drama, and keep only spaces that feel like sunlight.',
      },
    ],
    letterSalutation: 'Hey Riya,',
    letterParagraphs: [
      'Not every hero wears a cape — some just answer a call on the second ring, bring snacks without asking, and remind you who you are when life gets noisy. Thank you for being that steady anchor throughout 2026.',
      'Heading into 2027, I hope the universe surprises you with opportunities worthy of your kindness and grit. Keep shining at full volume — and remember I am always one call away.',
    ],
    letterSignOff: 'Cheers to 2027,',
  },

  family: {
    preset: 'family',
    recipientName: 'Maa & Papa',
    senderName: 'Aarav',
    targetYear: 2027,
    constellationShape: 'crescent',
    eyebrow: 'WITH GRATITUDE FOR HOME & ROOTS',
    headline: 'Every step forward begins with the warmth waiting at home.',
    subheadline:
      'As we welcome 2027, here is a quiet tribute to your blessings, patience, and all the little moments that shaped our year.',
    constellationTag: 'Guided by your light',
    wrappedStats: [
      {
        label: 'Shared Meals',
        value: 'Countless',
        note: 'Where every long week felt lighter again',
      },
      {
        label: 'Blessings Carried',
        value: 'Every Step',
        note: 'Strength behind every milestone in 2026',
      },
      {
        label: 'Year Ahead',
        value: '2027',
        note: 'Health, serenity, and joyful gatherings',
      },
    ],
    memories: [
      {
        id: 'fa1',
        month: 'February 2026',
        title: 'Sunday Courtyard Mornings',
        caption:
          'Winter sunlight, hot tea, and unhurried stories that make time slow down in the best possible way.',
        tag: 'Home',
        palette: 'champagne',
      },
      {
        id: 'fa2',
        month: 'May 2026',
        title: 'Quiet Care in Busy Times',
        caption:
          'The thoughtful check-ins, homemade tiffins, and silent prayers that carried me through hectic months.',
        tag: 'Gratitude',
        palette: 'rose',
      },
      {
        id: 'fa3',
        month: 'August 2026',
        title: 'Monsoon Evenings Together',
        caption:
          'Laughter across the living room while rain tapped against the windowpanes — simple, timeless comfort.',
        tag: 'Togetherness',
        palette: 'lavender',
      },
      {
        id: 'fa4',
        month: 'November 2026',
        title: 'Festive Lights at the Doorstep',
        caption:
          'Diyas glowing along the porch and the whole family gathered under one roof.',
        tag: 'Tradition',
        palette: 'plum',
      },
    ],
    lanterns: [
      {
        id: 'fal1',
        title: 'Good Health & Peace',
        detail: 'Wishing both of you abundant health, restful mornings, and days free of worry throughout 2027.',
      },
      {
        id: 'fal2',
        title: 'A Family Holiday Together',
        detail: 'Let us take a slow, memorable trip together this year — no rushing, just time well spent.',
      },
      {
        id: 'fal3',
        title: 'More Moments Around One Table',
        detail: 'No matter how busy calendars get, making time to come home remains priority number one.',
      },
      {
        id: 'fal4',
        title: 'Moments That Make You Proud',
        detail: 'May 2027 bring news that fills our home with celebration and quiet pride.',
      },
    ],
    letterSalutation: 'Dear Maa & Papa,',
    letterParagraphs: [
      'We rarely pause mid-year to say how deeply we notice everything you do behind the scenes — the gentle guidance, the unconditional support, and the quiet sacrifices you never talk about.',
      'As 2027 arrives, my biggest prayer is for your happiness, health, and moments of pure rest. Everything I build stands on the foundation of love you gave first.',
    ],
    letterSignOff: 'With love and gratitude,',
  },
};

export const PRESET_LABELS: Record<PresetMode, { title: string; subtitle: string }> = {
  partner: {
    title: 'Special Someone',
    subtitle: 'Romantic heart constellation & warm keepsake',
  },
  friend: {
    title: 'Best Friend',
    subtitle: 'Starburst memories, inside laughs & bold 2027',
  },
  family: {
    title: 'Family & Home',
    subtitle: 'Crescent blessings, gratitude & warm moments',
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

export function buildShareUrl(config: WishConfig, previewMode = true): string {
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

  // Strip ephemeral blob: or huge base64 images when sharing via URL
  const cleanedMemories = config.memories.map((m) => ({
    ...m,
    imageUrl: m.imageUrl && /^https?:\/\//i.test(m.imageUrl) ? m.imageUrl : undefined,
  }));
  if (JSON.stringify(cleanedMemories) !== JSON.stringify(base.memories)) {
    payload.mem = cleanedMemories;
  }

  if (JSON.stringify(config.lanterns) !== JSON.stringify(base.lanterns)) {
    payload.lan = config.lanterns;
  }

  if (config.customAudioUrl && /^https?:\/\//i.test(config.customAudioUrl)) {
    payload.au = config.customAudioUrl;
    if (config.customAudioLabel) payload.al = config.customAudioLabel;
  }

  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('w', toBase64Url(JSON.stringify(payload)));
  if (previewMode) {
    url.searchParams.set('preview', '1');
  }
  return url.toString();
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
      // Fall back cleanly if URL token is malformed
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

