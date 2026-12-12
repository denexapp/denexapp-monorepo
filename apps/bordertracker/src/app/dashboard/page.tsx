import { headers } from 'next/headers';
import { AccessDeniedCard } from '@/components/access-denied-card';
import { auth } from '@/lib/auth';
import {
  getAvailableCheckpoints,
  getRegions,
  getUserDocuments,
  getUserMovements,
} from '@/lib/domain/queries';
import { DashboardClient } from './dashboard-client';

export default async function DashboardPage() {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  if (!session) {
    return <AccessDeniedCard resource="your dashboard" />;
  }

  const [movements, regions, checkpoints, documents] = await Promise.all([
    getUserMovements(session.user.id),
    getRegions(),
    getAvailableCheckpoints(session.user.id),
    getUserDocuments(session.user.id),
  ]);

  return (
    <DashboardClient
      user={{ id: session.user.id, name: session.user.name }}
      movements={movements}
      regions={regions}
      checkpoints={checkpoints}
      documents={documents}
    />
  );
}
