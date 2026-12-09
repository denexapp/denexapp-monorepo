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

export interface DashboardSummary {
  activeMovementsCount: number;
  canceledMovementsCount: number;
  uniqueRegionsCount: number;
  crossingsThisYear: number;
  currentStatus:
    | {
        kind: 'in_region';
        region: RegionDto | null;
        sinceDate: string;
        daysInRegion: number;
        movement: CrossBorderMovementDto;
      }
    | {
        kind: 'departed';
        region: RegionDto | null;
        onDate: string;
        movement: CrossBorderMovementDto;
      }
    | { kind: 'empty' };
  topRegions: Array<{ region: RegionDto; count: number }>;
  recentMovements: CrossBorderMovementDto[];
}

export function computeDashboardSummary(
  movements: ReadonlyArray<CrossBorderMovementDto>,
  regionsById: ReadonlyMap<string, RegionDto>,
): DashboardSummary {
  const sorted = [...movements].sort((a, b) => {
    if (b.number !== a.number) return b.number - a.number;
    return b.date.localeCompare(a.date);
  });

  const active = sorted.filter((m) => !m.additionalStatus.includes('canceled'));
  const canceledCount = sorted.length - active.length;
  const currentYear = new Date().getUTCFullYear();

  const regionCounts = new Map<string, number>();
  let crossingsThisYear = 0;

  for (const m of active) {
    const year = new Date(m.date).getUTCFullYear();
    if (year === currentYear) {
      crossingsThisYear += 1;
    }
    if (m.regionId) {
      regionCounts.set(m.regionId, (regionCounts.get(m.regionId) ?? 0) + 1);
    }
  }

  const topRegions = Array.from(regionCounts.entries())
    .map(([regionId, count]) => {
      const region = regionsById.get(regionId);
      return region ? { region, count } : null;
    })
    .filter((entry): entry is { region: RegionDto; count: number } => entry !== null)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const latestActive = active[0];
  let currentStatus: DashboardSummary['currentStatus'] = { kind: 'empty' };

  if (latestActive) {
    const latestRegion = latestActive.regionId
      ? (regionsById.get(latestActive.regionId) ?? null)
      : null;

    if (latestActive.type === 'arrival') {
      const arrivalMs = Date.parse(latestActive.date.slice(0, 10));
      const todayMs = Date.parse(new Date().toISOString().slice(0, 10));
      const daysInRegion = Number.isNaN(arrivalMs)
        ? 0
        : Math.max(0, Math.floor((todayMs - arrivalMs) / 86_400_000));

      currentStatus = {
        kind: 'in_region',
        region: latestRegion,
        sinceDate: latestActive.date,
        daysInRegion,
        movement: latestActive,
      };
    } else {
      currentStatus = {
        kind: 'departed',
        region: latestRegion,
        onDate: latestActive.date,
        movement: latestActive,
      };
    }
  }

  return {
    activeMovementsCount: active.length,
    canceledMovementsCount: canceledCount,
    uniqueRegionsCount: regionCounts.size,
    crossingsThisYear,
    currentStatus,
    topRegions,
    recentMovements: sorted.slice(0, 5),
  };
}
