export const MAX_DISPLAY_NAME_LENGTH = 64;

export const FUNNY_USERNAMES = [
  'Aspiring Nomad',
  'Jetlagged Owl',
  'Wandering Penguin',
  'Caffeinated Voyager',
  'Curious Backpacker',
  'Restless Cartographer',
  'Daydreaming Pilot',
  'Breezy Globetrotter',
  'Sleepy Wayfarer',
  'Daring Explorer',
  'Cheerful Hitchhiker',
  'Tactical Tourist',
  'Cosmic Commuter',
  'Mighty Stowaway',
  'Snazzy Navigator',
  'Ambitious Rambler',
  'Whimsical Drifter',
  'Plucky Seafarer',
  'Baffled Sightseer',
  'Scrappy Mountaineer',
  'Velvet Aviator',
  'Nimble Jetsetter',
  'Chaotic Adventurer',
  'Zen Alpinist',
  'Grumpy Trekker',
  'Sunny Islander',
  'Bold Pathfinder',
  'Lucky Roamer',
  'Clever Scout',
  'Chill Mariner',
] as const;

export function pickRandomFunnyName(exclude?: string): string {
  const normalizedExclude = exclude?.trim().toLowerCase();
  const filtered = normalizedExclude
    ? FUNNY_USERNAMES.filter((name) => name.toLowerCase() !== normalizedExclude)
    : FUNNY_USERNAMES;
  const pool = filtered.length > 0 ? filtered : FUNNY_USERNAMES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function sanitizeDisplayName(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') {
    return null;
  }

  let withoutControlChars = '';
  for (const ch of raw) {
    const code = ch.charCodeAt(0);
    if (code >= 0x20 && code !== 0x7f) {
      withoutControlChars += ch;
    }
  }

  const normalized = withoutControlChars
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_DISPLAY_NAME_LENGTH)
    .trim();

  return normalized.length > 0 ? normalized : null;
}
