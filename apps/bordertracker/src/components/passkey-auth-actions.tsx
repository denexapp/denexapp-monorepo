'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Callout,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
} from '@denexapp/ciri-ui';
import { authClient } from '@/lib/auth-client';
import {
  MAX_DISPLAY_NAME_LENGTH,
  pickRandomFunnyName,
  sanitizeDisplayName,
} from '@/lib/funny-names';
import { inputActionRow, inputGrow, randomButton, row, stack } from '@/app/auth.css';

interface PasskeyAuthActionsProps {
  redirectTo?: string;
  onSuccess?: () => void;
  size?: 'sm' | 'md' | 'lg';
  inDialog?: boolean;
  onStepChange?: (step: 'actions' | 'create') => void;
  onBusyChange?: (busy: boolean) => void;
}

function DiceIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="12" height="12" rx="2.5" />
      <circle cx="5.5" cy="5.5" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="5.5" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="8" cy="8" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="5.5" cy="10.5" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="10.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

interface CreatePasskeyNameFormProps {
  displayName: string;
  onDisplayNameChange: (value: string) => void;
  onPickRandom: () => void;
  onCancel: () => void;
  onSubmit: (e: FormEvent) => void;
  errorMessage: string | null;
  isBusy: boolean;
  isCreating: boolean;
  cancelLabel: string;
}

function CreatePasskeyNameForm({
  displayName,
  onDisplayNameChange,
  onPickRandom,
  onCancel,
  onSubmit,
  errorMessage,
  isBusy,
  isCreating,
  cancelLabel,
}: CreatePasskeyNameFormProps) {
  const canSubmit = !isBusy && sanitizeDisplayName(displayName) !== null;

  return (
    <div className={stack}>
      {errorMessage ? (
        <Callout variant="danger" role="alert">
          {errorMessage}
        </Callout>
      ) : null}

      <form onSubmit={onSubmit} className={stack}>
        <Field>
          <FieldLabel>Display name</FieldLabel>
          <div className={inputActionRow}>
            <div className={inputGrow}>
              <Input
                type="text"
                value={displayName}
                onChange={(e) => onDisplayNameChange(e.target.value)}
                placeholder="e.g. Aspiring Nomad"
                maxLength={MAX_DISPLAY_NAME_LENGTH}
                disabled={isBusy}
                autoFocus
                fullWidth
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isBusy}
              onClick={onPickRandom}
              aria-label="Pick a random funny name"
              title="Pick a random funny name"
              className={randomButton}
            >
              <DiceIcon />
              <span>Random</span>
            </Button>
          </div>
          <FieldDescription>Pick a fun alias or enter your own name.</FieldDescription>
        </Field>

        <DialogFooter>
          <Button type="button" variant="ghost" disabled={isBusy} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button type="submit" variant="primary" disabled={!canSubmit}>
            {isCreating ? 'Creating passkey…' : 'Create Passkey'}
          </Button>
        </DialogFooter>
      </form>
    </div>
  );
}

export function PasskeyAuthActions({
  redirectTo,
  onSuccess,
  size = 'md',
  inDialog = false,
  onStepChange,
  onBusyChange,
}: PasskeyAuthActionsProps) {
  const router = useRouter();
  const [pendingAction, setPendingAction] = useState<'sign-in' | 'create' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [step, setStep] = useState<'actions' | 'create'>('actions');
  const [displayName, setDisplayName] = useState('');

  const isBusy = pendingAction !== null;

  useEffect(() => {
    onBusyChange?.(isBusy);
    return () => {
      onBusyChange?.(false);
    };
  }, [isBusy, onBusyChange]);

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

  const handleOpenCreate = () => {
    setErrorMessage(null);
    setDisplayName(pickRandomFunnyName());
    setStep('create');
    onStepChange?.('create');
  };

  const handleCloseCreate = () => {
    if (isBusy) return;
    setErrorMessage(null);
    setStep('actions');
    onStepChange?.('actions');
  };

  const handlePickRandomName = () => {
    setDisplayName((current) => pickRandomFunnyName(current));
  };

  const handleCreateAccount = async (e: FormEvent) => {
    e.preventDefault();
    const sanitized = sanitizeDisplayName(displayName);
    if (!sanitized) return;

    setErrorMessage(null);
    setPendingAction('create');
    try {
      const result = await authClient.passkey.addPasskey({
        createSession: true,
        context: sanitized,
      });
      if (result.error) {
        setErrorMessage(result.error.message ?? 'Passkey registration failed.');
        return;
      }
      setStep('actions');
      onStepChange?.('actions');
      completeAuth();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Passkey creation was canceled.');
    } finally {
      setPendingAction(null);
    }
  };

  if (inDialog && step === 'create') {
    return (
      <CreatePasskeyNameForm
        displayName={displayName}
        onDisplayNameChange={setDisplayName}
        onPickRandom={handlePickRandomName}
        onCancel={handleCloseCreate}
        onSubmit={handleCreateAccount}
        errorMessage={errorMessage}
        isBusy={isBusy}
        isCreating={pendingAction === 'create'}
        cancelLabel="Back"
      />
    );
  }

  return (
    <div className={stack}>
      {errorMessage && step !== 'create' ? (
        <Callout variant="danger" role="alert">
          {errorMessage}
        </Callout>
      ) : null}

      <div className={row}>
        <Button variant="primary" size={size} disabled={isBusy} onClick={handleSignIn}>
          {pendingAction === 'sign-in' ? 'Waiting for passkey…' : 'Sign in with Passkey'}
        </Button>
        <Button variant="secondary" size={size} disabled={isBusy} onClick={handleOpenCreate}>
          {pendingAction === 'create' ? 'Creating passkey…' : 'Create Passkey Account'}
        </Button>
      </div>

      {!inDialog ? (
        <Dialog
          open={step === 'create'}
          onOpenChange={(open) => {
            if (!open) handleCloseCreate();
          }}
        >
          <DialogContent size="sm" showCloseButton={!isBusy}>
            <DialogHeader>
              <DialogTitle>How should we refer to you?</DialogTitle>
              <DialogDescription>
                This name is saved in your passkey description and shown on your BorderTracker
                profile. You can change it later in Account settings.
              </DialogDescription>
            </DialogHeader>
            <CreatePasskeyNameForm
              displayName={displayName}
              onDisplayNameChange={setDisplayName}
              onPickRandom={handlePickRandomName}
              onCancel={handleCloseCreate}
              onSubmit={handleCreateAccount}
              errorMessage={errorMessage}
              isBusy={isBusy}
              isCreating={pendingAction === 'create'}
              cancelLabel="Cancel"
            />
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}
