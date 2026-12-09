import { headers } from 'next/headers';
import { AccessDeniedCard } from '@/components/access-denied-card';
import { auth } from '@/lib/auth';
import {
  getAvailableCheckpoints,
  getMovementDefaultsForUser,
  getRegions,
  getUserDocuments,
  getUserMovements,
} from '@/lib/domain/queries';
import { MOVEMENT_TYPES, TRANSPORT_MODES } from '@/lib/domain/types';
import { MovementsClient, type MovementsFilterState } from './movements-client';

const ALL_VALUE = '__all__';

interface MovementsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
}

export default async function MovementsPage({ searchParams }: MovementsPageProps) {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  if (!session) {
    return <AccessDeniedCard resource="your border movements" />;
  }

  const [resolvedParams, movements, regions, checkpoints, documents] = await Promise.all([
    searchParams,
    getUserMovements(session.user.id),
    getRegions(),
    getAvailableCheckpoints(session.user.id),
    getUserDocuments(session.user.id),
  ]);

  const rawType = getParam(resolvedParams.type);
  const rawWay = getParam(resolvedParams.way);
  const rawRegion = getParam(resolvedParams.region);
  const rawCanceled = getParam(resolvedParams.canceled);

  const initialFilters: MovementsFilterState = {
    q: getParam(resolvedParams.q),
    type: MOVEMENT_TYPES.includes(rawType as (typeof MOVEMENT_TYPES)[number]) ? rawType : ALL_VALUE,
    region: regions.some((r) => r.id === rawRegion) ? rawRegion : ALL_VALUE,
    way: TRANSPORT_MODES.includes(rawWay as (typeof TRANSPORT_MODES)[number]) ? rawWay : ALL_VALUE,
    showCanceled: rawCanceled !== '0',
  };

  const defaults = getMovementDefaultsForUser(movements, regions, requestHeaders);

  return (
    <MovementsClient
      movements={movements}
      regions={regions}
      checkpoints={checkpoints}
      documents={documents}
      defaults={defaults}
      initialFilters={initialFilters}
    />
  );
}
