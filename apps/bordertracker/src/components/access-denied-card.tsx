import Link from 'next/link';
import { Button, Callout, CiriUi } from '@denexapp/ciri-ui';
import { linkReset, stack } from '@/app/auth.css';
import { mainContent, pageContainer } from '@/app/page.css';
import { PasskeyAuthActions } from './passkey-auth-actions';

interface AccessDeniedCardProps {
  resource?: string;
}

export function AccessDeniedCard({ resource = 'this page' }: AccessDeniedCardProps) {
  return (
    <div className={pageContainer}>
      <main className={mainContent}>
        <CiriUi
          title="Access Denied"
          description={`You must be signed in with a passkey to view ${resource}.`}
          elevation="surface0"
        >
          <div className={stack}>
            <Callout variant="danger" role="alert">
              You are not signed in. Sign in with an existing passkey or create a new passkey
              account to continue right here.
            </Callout>
            <PasskeyAuthActions />
            <div>
              <Link href="/" className={linkReset}>
                <Button variant="ghost" size="sm">
                  Back to home
                </Button>
              </Link>
            </div>
          </div>
        </CiriUi>
      </main>
    </div>
  );
}
