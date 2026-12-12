import Link from 'next/link';
import { headers } from 'next/headers';
import { Badge, Button, CiriUi } from '@denexapp/ciri-ui';
import { PasskeyAuthActions } from '@/components/passkey-auth-actions';
import { auth } from '@/lib/auth';
import { linkReset, row, stack } from './auth.css';
import { actionsRow, mainContent, pageContainer } from './page.css';

export default async function HomePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div className={pageContainer}>
      <main className={mainContent}>
        <CiriUi
          title="BorderTracker"
          description="Keep a clean, private timeline of your cross-border arrivals, departures, border checkpoints, and travel documents."
          elevation="surface0"
        >
          <div className={stack}>
            <div className={row}>
              <Badge variant="accent" size="md">
                Passkey-only Auth
              </Badge>
              <Badge variant="success" size="md">
                Smart Movement Heuristics
              </Badge>
              <Badge variant="neutral" size="md">
                Custom Checkpoints
              </Badge>
              <Badge variant="neutral" size="md">
                Travel Documents
              </Badge>
            </div>

            {session ? (
              <div className={stack}>
                <p>
                  Signed in as <strong>{session.user.name}</strong>.
                </p>
                <div className={actionsRow}>
                  <Link href="/movements" className={linkReset}>
                    <Button variant="primary">View Movements</Button>
                  </Link>
                  <Link href="/movements/new" className={linkReset}>
                    <Button variant="secondary">+ Add movement</Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className={actionsRow}>
                <PasskeyAuthActions redirectTo="/movements" />
              </div>
            )}
          </div>
        </CiriUi>
      </main>
    </div>
  );
}
