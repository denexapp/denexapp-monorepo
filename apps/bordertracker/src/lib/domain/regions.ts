export interface IsoRegionSeed {
  isoCode: string;
  name: string;
  icon: string;
}

export interface PredefinedCheckpointSeed {
  isoCode: string;
  name: string;
}

const CODE_POINT_A = 65;
const CODE_POINT_Z = 90;
const EMOJI_FLAG_OFFSET = 127397;

// Deprecated or alias ISO 3166-1 codes that Intl.DisplayNames maps to the same English name as a canonical code.
const DEPRECATED_ISO_CODES = new Set([
  'AN',
  'BU',
  'CS',
  'DD',
  'DY',
  'FX',
  'HV',
  'NH',
  'RH',
  'SU',
  'TP',
  'UK',
  'VD',
  'YD',
  'YU',
  'ZR',
]);

function isFlagEmoji(str: string): boolean {
  const codePoints = Array.from(str).map((c) => c.codePointAt(0) ?? 0);
  return codePoints.length === 2 && codePoints.every((cp) => cp >= 127462 && cp <= 127487);
}

/**
 * Generates all standard 2-letter ISO 3166-1 regions with English display names
 * and regional indicator flag emojis, matching the legacy border-tracker model.
 */
export function getAllIsoRegions(): IsoRegionSeed[] {
  const displayNames = new Intl.DisplayNames(['en'], {
    type: 'region',
    fallback: 'none',
  });
  const regions: IsoRegionSeed[] = [];

  for (let first = CODE_POINT_A; first <= CODE_POINT_Z; first++) {
    for (let second = CODE_POINT_A; second <= CODE_POINT_Z; second++) {
      const isoCode = String.fromCharCode(first) + String.fromCharCode(second);
      if (DEPRECATED_ISO_CODES.has(isoCode)) continue;
      const name = displayNames.of(isoCode);
      if (!name) continue;

      const icon = String.fromCodePoint(
        isoCode.charCodeAt(0) + EMOJI_FLAG_OFFSET,
        isoCode.charCodeAt(1) + EMOJI_FLAG_OFFSET,
      );

      if (!isFlagEmoji(icon)) continue;

      regions.push({ isoCode, name, icon });
    }
  }

  return regions.sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

export const PREDEFINED_CHECKPOINTS: ReadonlyArray<PredefinedCheckpointSeed> = [
  { isoCode: 'KZ', name: 'Almaty International Airport (ALA)' },
  { isoCode: 'KZ', name: 'Nursultan Nazarbayev Airport (NQZ)' },
  { isoCode: 'KZ', name: 'Мамлютка' },
  { isoCode: 'KZ', name: 'Кордай' },
  { isoCode: 'HK', name: 'Hong Kong International Airport (HKG)' },
  { isoCode: 'HK', name: 'West Kowloon Station' },
  { isoCode: 'HK', name: 'Lo Wu' },
  { isoCode: 'CN', name: 'Beijing Capital Airport (PEK)' },
  { isoCode: 'CN', name: 'Shanghai Pudong Airport (PVG)' },
  { isoCode: 'CN', name: 'Guangzhou Baiyun Airport (CAN)' },
  { isoCode: 'CN', name: 'Shenzhen Bay' },
  { isoCode: 'RU', name: 'Sheremetyevo Airport (SVO)' },
  { isoCode: 'RU', name: 'Domodedovo Airport (DME)' },
  { isoCode: 'RU', name: 'Pulkovo Airport (LED)' },
  { isoCode: 'RU', name: 'Верхний Ларс' },
  { isoCode: 'GE', name: 'Tbilisi International Airport (TBS)' },
  { isoCode: 'GE', name: 'Batumi Airport (BUS)' },
  { isoCode: 'GE', name: 'Sarpi' },
  { isoCode: 'GE', name: 'Kazbegi' },
  { isoCode: 'AM', name: 'Zvartnots Airport (EVN)' },
  { isoCode: 'UZ', name: 'Tashkent Airport (TAS)' },
  { isoCode: 'TR', name: 'Istanbul Airport (IST)' },
  { isoCode: 'TR', name: 'Sabiha Gökçen Airport (SAW)' },
  { isoCode: 'TR', name: 'Antalya Airport (AYT)' },
  { isoCode: 'AE', name: 'Dubai International Airport (DXB)' },
  { isoCode: 'AE', name: 'Abu Dhabi International Airport (AUH)' },
  { isoCode: 'TH', name: 'Suvarnabhumi Airport (BKK)' },
  { isoCode: 'TH', name: 'Phuket International Airport (HKT)' },
  { isoCode: 'SG', name: 'Singapore Changi Airport (SIN)' },
  { isoCode: 'JP', name: 'Narita International Airport (NRT)' },
  { isoCode: 'JP', name: 'Haneda Airport (HND)' },
  { isoCode: 'JP', name: 'Kansai International Airport (KIX)' },
  { isoCode: 'KR', name: 'Incheon International Airport (ICN)' },
  { isoCode: 'GB', name: 'London Heathrow Airport (LHR)' },
  { isoCode: 'GB', name: 'London Gatwick Airport (LGW)' },
  { isoCode: 'DE', name: 'Frankfurt Airport (FRA)' },
  { isoCode: 'DE', name: 'Munich Airport (MUC)' },
  { isoCode: 'FR', name: 'Charles de Gaulle Airport (CDG)' },
  { isoCode: 'ES', name: 'Madrid-Barajas Airport (MAD)' },
  { isoCode: 'ES', name: 'Barcelona-El Prat Airport (BCN)' },
  { isoCode: 'IT', name: 'Rome Fiumicino Airport (FCO)' },
  { isoCode: 'US', name: 'John F. Kennedy Airport (JFK)' },
  { isoCode: 'US', name: 'Los Angeles Airport (LAX)' },
  { isoCode: 'US', name: 'San Francisco Airport (SFO)' },
  { isoCode: 'CY', name: 'Larnaca Airport (LCA)' },
  { isoCode: 'RS', name: 'Belgrade Nikola Tesla Airport (BEG)' },
  { isoCode: 'ME', name: 'Podgorica Airport (TGD)' },
];
