import { headers } from 'next/headers';
import { AccessDeniedCard } from '@/components/access-denied-card';
import { auth } from '@/lib/auth';
import { getAvailableCheckpoints, getRegions, getUserDocuments } from '@/lib/domain/queries';
import { AccountClient, type AccountTab } from './account-client';

interface AccountPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function resolveTab(raw: string | string[] | undefined): AccountTab {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === 'checkpoints' || value === 'documents') return value;
  return 'profile';
}

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return <AccessDeniedCard resource="your account" />;
  }

  const [resolvedParams, regions, checkpoints, documents] = await Promise.all([
    searchParams,
    getRegions(),
    getAvailableCheckpoints(session.user.id),
    getUserDocuments(session.user.id),
  ]);

  return (
    <AccountClient
      initialUser={{
        id: session.user.id,
        name: session.user.name,
      }}
      initialTab={resolveTab(resolvedParams.tab)}
      regions={regions}
      checkpoints={checkpoints}
      documents={documents}
    />
  );
}
