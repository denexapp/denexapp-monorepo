'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Callout } from '@denexapp/ciri-ui';
import { authClient } from '@/lib/auth-client';
import { row, stack } from '@/app/auth.css';

interface PasskeyAuthActionsProps {
  redirectTo?: string;
  onSuccess?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export function PasskeyAuthActions({
  redirectTo,
  onSuccess,
  size = 'md',
}: PasskeyAuthActionsProps) {
  const router = useRouter();
  const [pendingAction, setPendingAction] = useState<'sign-in' | 'create' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isBusy = pendingAction !== null;

  const completeAuth = () => {
    onSuccess?.();
    if (redirectTo) {
      router.push(redirectTo);
    }
    router.refresh();
  };

  const handleSignIn = async () => {
    setErrorMessage(null);
    setPendingAction('sign-in');
    try {
      const result = await authClient.signIn.passkey();
      if (result.error) {
        setErrorMessage(result.error.message ?? 'Passkey sign-in failed.');
        return;
      }
      completeAuth();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Passkey sign-in was canceled.');
    } finally {
      setPendingAction(null);
    }
  };

  const handleCreateAccount = async () => {
    setErrorMessage(null);
    setPendingAction('create');
    try {
      const result = await authClient.passkey.addPasskey({
        createSession: true,
      });
      if (result.error) {
        setErrorMessage(result.error.message ?? 'Passkey registration failed.');
        return;
      }
      completeAuth();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Passkey creation was canceled.');
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <div className={stack}>
      {errorMessage ? (
        <Callout variant="danger" role="alert">
          {errorMessage}
        </Callout>
      ) : null}

      <div className={row}>
        <Button variant="primary" size={size} disabled={isBusy} onClick={handleSignIn}>
          {pendingAction === 'sign-in' ? 'Waiting for passkey…' : 'Sign in with Passkey'}
        </Button>
        <Button variant="secondary" size={size} disabled={isBusy} onClick={handleCreateAccount}>
          {pendingAction === 'create' ? 'Creating passkey…' : 'Create Passkey Account'}
        </Button>
      </div>
    </div>
  );
}
