import Link from 'next/link';
import { headers } from 'next/headers';
import { Button, Callout, CiriUi } from '@denexapp/ciri-ui';
import { AccessDeniedCard } from '@/components/access-denied-card';
import { auth } from '@/lib/auth';
import {
  getAvailableCheckpoints,
  getMovementDefaultsForUser,
  getRegions,
  getUserDocuments,
  getUserMovements,
} from '@/lib/domain/queries';
import { linkReset, row, stack } from '../../auth.css';
import { appContainer } from '../../page.css';
import { resolveFlowStep, resolveReturnHref } from './flow-steps';
import { NewMovementFlowClient } from './new-movement-flow-client';

interface NewMovementPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function NewMovementPage({ searchParams }: NewMovementPageProps) {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  if (!session) {
    return <AccessDeniedCard resource="logging a new movement" />;
  }

  const [resolvedParams, movements, regions, checkpoints, documents] = await Promise.all([
    searchParams,
    getUserMovements(session.user.id),
    getRegions(),
    getAvailableCheckpoints(session.user.id),
    getUserDocuments(session.user.id),
  ]);

  const rawId = getParam(resolvedParams.id)?.trim() || undefined;
  const rawStep = getParam(resolvedParams.step);
  const rawFrom = getParam(resolvedParams.from);
  const returnHref = resolveReturnHref(rawFrom);

  const initialMovement = rawId ? (movements.find((m) => m.id === rawId) ?? null) : null;

  if (rawId && !initialMovement) {
    return (
      <main className={appContainer}>
        <CiriUi
          title="Movement Not Found"
          description="We could not find the requested movement draft in your account."
          elevation="surface0"
        >
          <div className={stack}>
            <Callout variant="danger" role="alert">
              This movement could not be found or you do not have access to it.
            </Callout>
            <div className={row}>
              <Link href="/movements/new" className={linkReset}>
                <Button variant="primary">Start a new movement</Button>
              </Link>
              <Link href="/movements" className={linkReset}>
                <Button variant="ghost">Back to movements</Button>
              </Link>
            </div>
          </div>
        </CiriUi>
      </main>
    );
  }

  const priorMovements = initialMovement
    ? movements.filter((m) => m.id !== initialMovement.id)
    : movements;

  const defaults = getMovementDefaultsForUser(priorMovements, regions, requestHeaders);
  const initialStep = initialMovement ? resolveFlowStep(rawStep) : 'basics';

  return (
    <NewMovementFlowClient
      currentUserId={session.user.id}
      initialMovement={initialMovement}
      initialStep={initialStep}
      returnHref={returnHref}
      defaults={defaults}
      regions={regions}
      checkpoints={checkpoints}
      documents={documents}
    />
  );
}
