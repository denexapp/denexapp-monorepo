import type { CrossBorderMovementDto, MovementDefaults, MovementType, RegionDto } from './types';

/**
 * Formats movement display title matching legacy border-tracker (`createEntryTitle.ts`):
 * `⏪ DD.MM.YYYY` for arrival, `⏩ DD.MM.YYYY` for departure.
 */
export function formatMovementName(type: MovementType, dateInput: string): string {
  const emoji = type === 'arrival' ? '⏪' : '⏩';
  const datePart = dateInput.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);

  if (match) {
    const [, year, month, day] = match;
    return `${emoji} ${Number(day)}.${month}.${year}`;
  }

  const parsed = new Date(dateInput);
  if (!Number.isNaN(parsed.getTime())) {
    const day = parsed.getUTCDate();
    const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
    const year = parsed.getUTCFullYear();
    return `${emoji} ${day}.${month}.${year}`;
  }

  return emoji;
}

export function estimateUserRegionCode(requestHeaders: Headers): string | null {
  const code = requestHeaders.get('x-vercel-ip-country');
  if (!code) return null;
  const normalized = code.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(normalized) ? normalized : null;
}

export function estimateUserDateString(requestHeaders: Headers): string | null {
  const timeZone = requestHeaders.get('x-vercel-ip-timezone');
  if (!timeZone) return null;

  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      numberingSystem: 'latn',
      calendar: 'gregory',
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

    const parts = formatter.formatToParts(new Date());
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;

    if (!year || !month || !day) return null;
    return `${year}-${month}-${day}`;
  } catch {
    return null;
  }
}

export function getTodayLocalDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface ComputeMovementDefaultsParams {
  lastMovement: CrossBorderMovementDto | null;
  nextNumber: number;
  regions: ReadonlyArray<RegionDto>;
  requestHeaders: Headers;
}

/**
 * Computes initial field defaults for creating a new movement using the
 * legacy border-tracker heuristics:
 * - `number`: `max(number) + 1` (starting at 1)
 * - `type`: alternates from previous movement (`arrival` <-> `departure`), defaulting to `departure`
 * - `regionId`: previous movement's region if previous was `arrival`, otherwise `x-vercel-ip-country`
 * - `date`: estimated from `x-vercel-ip-timezone` (client falls back to local date if null)
 * - `way`: copied from previous movement when available
 * - `name`: formatted with `formatMovementName(type, date)` when date is known
 */
export function computeMovementDefaults({
  lastMovement,
  nextNumber,
  regions,
  requestHeaders,
}: ComputeMovementDefaultsParams): MovementDefaults {
  let type: MovementType = 'departure';
  if (lastMovement?.type === 'arrival') {
    type = 'departure';
  } else if (lastMovement?.type === 'departure') {
    type = 'arrival';
  }

  let regionId: string | null = null;
  if (lastMovement?.type === 'arrival' && lastMovement.regionId) {
    regionId = lastMovement.regionId;
  } else {
    const estimatedIso = estimateUserRegionCode(requestHeaders);
    if (estimatedIso) {
      regionId = regions.find((r) => r.isoCode === estimatedIso)?.id ?? null;
    }
  }

  const date = estimateUserDateString(requestHeaders);
  const way = lastMovement?.way ?? null;
  const name = date ? formatMovementName(type, date) : null;

  return {
    number: nextNumber,
    type,
    regionId,
    date,
    way,
    name,
  };
}
