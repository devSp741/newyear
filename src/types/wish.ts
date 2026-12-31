export type PresetMode = 'partner' | 'friend' | 'family';

export type ConstellationShape = 'heart' | 'starburst' | 'crescent';

export type MemoryPalette = 'rose' | 'champagne' | 'lavender' | 'plum';

export interface MemoryChapter {
  id: string;
  caption: string;
  imageUrl?: string;
  palette: MemoryPalette;
}

export interface LanternWish {
  id: string;
  title: string;
  detail: string;
}

export interface WishConfig {
  preset: PresetMode;
  recipientName: string;
  senderName: string;
  targetYear: number;
  constellationShape: ConstellationShape;
  eyebrow: string;
  headline: string;
  subheadline: string;
  constellationTag: string;
  memories: MemoryChapter[];
  lanterns: LanternWish[];
  letterSalutation: string;
  letterParagraphs: string[];
  letterSignOff: string;
  customAudioUrl?: string;
  customAudioLabel?: string;
}
