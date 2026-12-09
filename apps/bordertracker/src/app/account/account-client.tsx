'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  Badge,
  Button,
  Callout,
  CiriUi,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Select,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  type SelectOption,
} from '@denexapp/ciri-ui';
import {
  createBorderCheckpoint,
  deleteBorderCheckpoint,
  updateBorderCheckpoint,
} from '@/lib/actions/checkpoints';
import { createDocument, deleteDocument, updateDocument } from '@/lib/actions/documents';
import { authClient } from '@/lib/auth-client';
import type { BorderCheckpointDto, DocumentDto, RegionDto } from '@/lib/domain/types';
import { helperText, passkeyMeta, row, rowBetween, sectionTitle, stack } from '../auth.css';
import { headerRow, pageSubtitle, pageTitle, titleBlock } from '../dashboard/dashboard.css';
import { appContainer } from '../page.css';
import {
  accountSectionGrid,
  formStack,
  gridTwoCols,
  itemCard,
  itemList,
  itemMeta,
  itemTitle,
} from './account.css';

export type AccountTab = 'profile' | 'checkpoints' | 'documents';

const ALL_VALUE = '__all__';
const NONE_VALUE = '__none__';

interface AccountClientProps {
  initialUser: {
    id: string;
    name: string;
  };
  initialTab: AccountTab;
  regions: RegionDto[];
  checkpoints: BorderCheckpointDto[];
  documents: DocumentDto[];
}

export function AccountClient({
  initialUser,
  initialTab,
  regions,
  checkpoints,
  documents,
}: AccountClientProps) {
  const router = useRouter();
  const { data: passkeys, isPending: isLoadingPasskeys, refetch } = authClient.useListPasskeys();

  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);
  const [accountName, setAccountName] = useState(initialUser.name);
  const [savedAccountName, setSavedAccountName] = useState(initialUser.name);
  const [editingPasskeyId, setEditingPasskeyId] = useState<string | null>(null);
  const [editingPasskeyName, setEditingPasskeyName] = useState('');

  const [newCpName, setNewCpName] = useState('');
  const [newCpRegionId, setNewCpRegionId] = useState<string>(regions[0]?.id ?? NONE_VALUE);
  const [editingCpId, setEditingCpId] = useState<string | null>(null);
  const [editingCpName, setEditingCpName] = useState('');
  const [editingCpRegionId, setEditingCpRegionId] = useState<string>(NONE_VALUE);
  const [predefinedRegionFilter, setPredefinedRegionFilter] = useState<string>(ALL_VALUE);

  const [docDialogOpen, setDocDialogOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentDto | null>(null);
  const [deleteDocTarget, setDeleteDocTarget] = useState<DocumentDto | null>(null);

  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const regionsById = useMemo(() => new Map(regions.map((r) => [r.id, r])), [regions]);
  const docsById = useMemo(() => new Map(documents.map((d) => [d.id, d])), [documents]);

  const customCheckpoints = useMemo(
    () => checkpoints.filter((cp) => cp.userId !== null),
    [checkpoints],
  );
  const predefinedCheckpoints = useMemo(() => {
    const base = checkpoints.filter((cp) => cp.userId === null);
    if (predefinedRegionFilter === ALL_VALUE) return base;
    return base.filter((cp) => cp.regionId === predefinedRegionFilter);
  }, [checkpoints, predefinedRegionFilter]);

  const regionOptions: SelectOption[] = regions.map((r) => ({
    value: r.id,
    label: r.icon ? `${r.icon} ${r.name} (${r.isoCode})` : `${r.name} (${r.isoCode})`,
  }));

  const regionFilterOptions: SelectOption[] = [
    { value: ALL_VALUE, label: 'All regions' },
    ...regionOptions,
  ];

  const handleTabChange = (nextTab: unknown) => {
    const tab = (nextTab as AccountTab) ?? 'profile';
    setActiveTab(tab);
    router.replace(tab === 'profile' ? '/account' : `/account?tab=${tab}`, { scroll: false });
  };

  const handleRenameAccount = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = accountName.trim();
    if (!trimmed) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const result = await authClient.updateUser({ name: trimmed });
      if (result.error) {
        setErrorMessage(result.error.message ?? 'Failed to update account label.');
        return;
      }
      setSavedAccountName(trimmed);
      setStatusMessage('Account label updated.');
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddPasskey = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const result = await authClient.passkey.addPasskey();
      if (result.error) {
        setErrorMessage(result.error.message ?? 'Failed to add passkey.');
        return;
      }
      setStatusMessage('Backup passkey added.');
      refetch();
    } finally {
      setIsBusy(false);
    }
  };

  const handleRenamePasskey = async (id: string) => {
    const trimmed = editingPasskeyName.trim();
    if (!trimmed) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const result = await authClient.passkey.updatePasskey({ id, name: trimmed });
      if (result.error) {
        setErrorMessage(result.error.message ?? 'Failed to rename passkey.');
        return;
      }
      setEditingPasskeyId(null);
      setEditingPasskeyName('');
      setStatusMessage('Passkey renamed.');
      refetch();
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeletePasskey = async (id: string) => {
    if ((passkeys?.length ?? 0) <= 1) {
      setErrorMessage(
        'Add a second passkey before removing your last one so you do not lose access.',
      );
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const result = await authClient.passkey.deletePasskey({ id });
      if (result.error) {
        setErrorMessage(result.error.message ?? 'Failed to delete passkey.');
        return;
      }
      setStatusMessage('Passkey removed.');
      refetch();
    } finally {
      setIsBusy(false);
    }
  };

  const handleSignOut = async () => {
    setIsBusy(true);
    try {
      await authClient.signOut();
      router.push('/');
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateCheckpoint = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCpName.trim() || newCpRegionId === NONE_VALUE) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const result = await createBorderCheckpoint({
        name: newCpName,
        regionId: newCpRegionId,
      });
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      setNewCpName('');
      setStatusMessage(`Added custom checkpoint "${result.data.name}".`);
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  };

  const handleSaveCheckpoint = async (id: string) => {
    if (!editingCpName.trim() || editingCpRegionId === NONE_VALUE) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const result = await updateBorderCheckpoint(id, {
        name: editingCpName,
        regionId: editingCpRegionId,
      });
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      setEditingCpId(null);
      setEditingCpName('');
      setStatusMessage(`Updated checkpoint "${result.data.name}".`);
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteCheckpoint = async (cp: BorderCheckpointDto) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const result = await deleteBorderCheckpoint(cp.id);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      setStatusMessage(`Deleted custom checkpoint "${cp.name}".`);
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmDeleteDocument = async () => {
    if (!deleteDocTarget) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const result = await deleteDocument(deleteDocTarget.id);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      setStatusMessage(`Deleted document "${deleteDocTarget.name}".`);
      setDeleteDocTarget(null);
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <main className={appContainer}>
      <div className={headerRow}>
        <div className={titleBlock}>
          <div className={row}>
            <h1 className={pageTitle}>{savedAccountName}</h1>
            <Badge variant="accent" size="md">
              Passkey Account
            </Badge>
          </div>
          <p className={pageSubtitle}>
            Manage your account label, registered passkeys, custom border checkpoints, and travel
            documents.
          </p>
        </div>

        <Button variant="secondary" size="sm" disabled={isBusy} onClick={handleSignOut}>
          Sign out
        </Button>
      </div>

      {errorMessage ? (
        <Callout variant="danger" role="alert">
          {errorMessage}
        </Callout>
      ) : null}

      {statusMessage ? (
        <Callout variant="success" role="status">
          {statusMessage}
        </Callout>
      ) : null}

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList>
          <Tab value="profile">Profile & Passkeys</Tab>
          <Tab value="checkpoints">Checkpoints ({customCheckpoints.length})</Tab>
          <Tab value="documents">Documents ({documents.length})</Tab>
        </TabsList>

        <TabsPanel value="profile">
          <div className={stack}>
            <CiriUi
              title="Account Label"
              description="Personalize how your passkey account is displayed."
              elevation="surface0"
            >
              <form onSubmit={handleRenameAccount} className={stack} style={{ marginTop: '12px' }}>
                <Field>
                  <FieldLabel>Account Label</FieldLabel>
                  <div className={row}>
                    <div style={{ flex: '1 1 240px' }}>
                      <Input
                        type="text"
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value)}
                        placeholder="Account label"
                        fullWidth
                      />
                    </div>
                    <Button
                      type="submit"
                      variant="secondary"
                      size="sm"
                      disabled={
                        isBusy || accountName.trim() === savedAccountName || !accountName.trim()
                      }
                    >
                      Save Label
                    </Button>
                  </div>
                </Field>
              </form>
            </CiriUi>

            <CiriUi
              title="Registered Passkeys"
              description="Add backup passkeys across devices so you never lose access."
              elevation="surface0"
            >
              <div className={stack} style={{ marginTop: '12px' }}>
                <div className={rowBetween}>
                  <h2 className={sectionTitle}>Your Passkeys</h2>
                  <Button variant="primary" size="sm" disabled={isBusy} onClick={handleAddPasskey}>
                    Add Backup Passkey
                  </Button>
                </div>

                {isLoadingPasskeys ? (
                  <p className={helperText}>Loading passkeys…</p>
                ) : !passkeys || passkeys.length === 0 ? (
                  <p className={helperText}>No passkeys found.</p>
                ) : (
                  <ul className={itemList}>
                    {passkeys.map((pk) => {
                      const isEditing = editingPasskeyId === pk.id;
                      const isLastPasskey = passkeys.length <= 1;

                      return (
                        <li key={pk.id} className={itemCard}>
                          {isEditing ? (
                            <div className={row}>
                              <div style={{ flex: '1 1 220px' }}>
                                <Input
                                  type="text"
                                  value={editingPasskeyName}
                                  onChange={(e) => setEditingPasskeyName(e.target.value)}
                                  aria-label="Passkey name"
                                  fullWidth
                                />
                              </div>
                              <Button
                                variant="primary"
                                size="sm"
                                disabled={isBusy || !editingPasskeyName.trim()}
                                onClick={() => handleRenamePasskey(pk.id)}
                              >
                                Save
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => {
                                  setEditingPasskeyId(null);
                                  setEditingPasskeyName('');
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <div className={rowBetween}>
                              <div className={stack}>
                                <span className={itemTitle}>{pk.name || 'Unnamed Passkey'}</span>
                                <span className={passkeyMeta}>
                                  {pk.deviceType} · {pk.backedUp ? 'synced' : 'device-bound'}
                                </span>
                              </div>
                              <div className={row}>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setEditingPasskeyId(pk.id);
                                    setEditingPasskeyName(pk.name ?? '');
                                  }}
                                >
                                  Rename
                                </Button>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  disabled={isBusy || isLastPasskey}
                                  title={
                                    isLastPasskey
                                      ? 'Add another passkey before deleting your last one'
                                      : 'Delete passkey'
                                  }
                                  onClick={() => handleDeletePasskey(pk.id)}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </CiriUi>
          </div>
        </TabsPanel>

        <TabsPanel value="checkpoints">
          <div className={stack}>
            <CiriUi
              title="Add Custom Checkpoint"
              description="Create private ports of entry or exit for your account."
              elevation="surface0"
            >
              <form
                onSubmit={handleCreateCheckpoint}
                className={accountSectionGrid}
                style={{ marginTop: '12px' }}
              >
                <Field>
                  <FieldLabel>Checkpoint Name</FieldLabel>
                  <Input
                    value={newCpName}
                    onChange={(e) => setNewCpName(e.target.value)}
                    placeholder="e.g. Khorgos Border Gate"
                    required
                    fullWidth
                  />
                </Field>
                <Field>
                  <FieldLabel>Region</FieldLabel>
                  <Select
                    items={regionOptions}
                    value={newCpRegionId}
                    onValueChange={(v) => setNewCpRegionId(v ?? NONE_VALUE)}
                    fullWidth
                  />
                </Field>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isBusy || !newCpName.trim() || newCpRegionId === NONE_VALUE}
                >
                  Add Checkpoint
                </Button>
              </form>
            </CiriUi>

            <CiriUi
              title="Your Custom Checkpoints"
              description="Checkpoints created by your account."
              elevation="surface0"
            >
              <div style={{ marginTop: '12px' }}>
                {customCheckpoints.length === 0 ? (
                  <p className={helperText}>
                    No custom checkpoints yet. Add one above or inline while logging a movement.
                  </p>
                ) : (
                  <ul className={itemList}>
                    {customCheckpoints.map((cp) => {
                      const region = regionsById.get(cp.regionId);
                      const isEditing = editingCpId === cp.id;

                      return (
                        <li key={cp.id} className={itemCard}>
                          {isEditing ? (
                            <div className={accountSectionGrid}>
                              <Input
                                value={editingCpName}
                                onChange={(e) => setEditingCpName(e.target.value)}
                                aria-label="Checkpoint name"
                                fullWidth
                              />
                              <Select
                                items={regionOptions}
                                value={editingCpRegionId}
                                onValueChange={(v) => setEditingCpRegionId(v ?? NONE_VALUE)}
                                fullWidth
                              />
                              <div className={row}>
                                <Button
                                  variant="primary"
                                  size="sm"
                                  disabled={isBusy || !editingCpName.trim()}
                                  onClick={() => handleSaveCheckpoint(cp.id)}
                                >
                                  Save
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => setEditingCpId(null)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className={rowBetween}>
                              <div className={row}>
                                <span className={itemTitle}>{cp.name}</span>
                                {region ? (
                                  <Badge variant="neutral">
                                    {region.icon ? `${region.icon} ` : ''}
                                    {region.name}
                                  </Badge>
                                ) : null}
                                <Badge variant="accent">Custom</Badge>
                              </div>
                              <div className={row}>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setEditingCpId(cp.id);
                                    setEditingCpName(cp.name);
                                    setEditingCpRegionId(cp.regionId);
                                  }}
                                >
                                  Rename
                                </Button>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => handleDeleteCheckpoint(cp)}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </CiriUi>

            <CiriUi
              title="Predefined Checkpoints"
              description="Shared reference airports and border crossings (read-only)."
              elevation="surface0"
            >
              <div className={stack} style={{ marginTop: '12px' }}>
                <Field>
                  <FieldLabel>Filter by Region</FieldLabel>
                  <Select
                    items={regionFilterOptions}
                    value={predefinedRegionFilter}
                    onValueChange={(v) => setPredefinedRegionFilter(v ?? ALL_VALUE)}
                  />
                </Field>

                {predefinedCheckpoints.length === 0 ? (
                  <p className={helperText}>No predefined checkpoints match this region.</p>
                ) : (
                  <ul className={itemList}>
                    {predefinedCheckpoints.map((cp) => {
                      const region = regionsById.get(cp.regionId);
                      return (
                        <li key={cp.id} className={itemCard}>
                          <div className={rowBetween}>
                            <div className={row}>
                              <span className={itemTitle}>{cp.name}</span>
                              {region ? (
                                <Badge variant="neutral">
                                  {region.icon ? `${region.icon} ` : ''}
                                  {region.name}
                                </Badge>
                              ) : null}
                            </div>
                            <Badge variant="neutral">Predefined</Badge>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </CiriUi>
          </div>
        </TabsPanel>

        <TabsPanel value="documents">
          <CiriUi
            title="Travel Documents"
            description="Passports, visas, residence permits, and proof-of-crossing records you can link to movements."
            elevation="surface0"
          >
            <div className={stack} style={{ marginTop: '12px' }}>
              <div className={rowBetween}>
                <h2 className={sectionTitle}>Your Documents</h2>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setEditingDoc(null);
                    setDocDialogOpen(true);
                  }}
                >
                  + Add document
                </Button>
              </div>

              {documents.length === 0 ? (
                <p className={helperText}>
                  No travel documents saved yet. Add a passport or visa to attach it to movements.
                </p>
              ) : (
                <ul className={itemList}>
                  {documents.map((doc) => {
                    const region = doc.regionId ? regionsById.get(doc.regionId) : null;
                    const parentDoc = doc.mainDocumentId ? docsById.get(doc.mainDocumentId) : null;

                    return (
                      <li key={doc.id} className={itemCard}>
                        <div className={rowBetween}>
                          <div className={stack}>
                            <div className={row}>
                              <span className={itemTitle}>{doc.name}</span>
                              {doc.number ? <Badge variant="neutral">{doc.number}</Badge> : null}
                              {region ? (
                                <Badge variant="neutral">
                                  {region.icon ? `${region.icon} ` : ''}
                                  {region.isoCode}
                                </Badge>
                              ) : null}
                              {parentDoc ? (
                                <Badge variant="accent">
                                  In {parentDoc.name}
                                  {doc.mainDocumentPage ? ` p.${doc.mainDocumentPage}` : ''}
                                </Badge>
                              ) : null}
                            </div>
                            <span className={itemMeta}>
                              {doc.issueDate ? `Issued: ${doc.issueDate}` : 'No issue date'}
                              {doc.expiryDate ? ` · Expires: ${doc.expiryDate}` : ''}
                            </span>
                          </div>
                          <div className={row}>
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => {
                                setEditingDoc(doc);
                                setDocDialogOpen(true);
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => setDeleteDocTarget(doc)}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </CiriUi>
        </TabsPanel>
      </Tabs>

      <DocumentFormDialog
        open={docDialogOpen}
        onOpenChange={setDocDialogOpen}
        document={editingDoc}
        regions={regions}
        documents={documents}
        onSaved={(msg) => {
          setErrorMessage(null);
          setStatusMessage(msg);
        }}
      />

      <Dialog
        open={deleteDocTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteDocTarget(null);
        }}
      >
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Delete Document</DialogTitle>
            <DialogDescription>
              {deleteDocTarget
                ? `Delete "${deleteDocTarget.name}"? Movements referencing it will keep their history with the document link cleared.`
                : ''}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost">Cancel</Button>} />
            <Button variant="danger" disabled={isBusy} onClick={handleConfirmDeleteDocument}>
              {isBusy ? 'Deleting…' : 'Delete document'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

interface DocumentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: DocumentDto | null;
  regions: ReadonlyArray<RegionDto>;
  documents: ReadonlyArray<DocumentDto>;
  onSaved: (message: string) => void;
}

function DocumentFormDialog({
  open,
  onOpenChange,
  document,
  regions,
  documents,
  onSaved,
}: DocumentFormDialogProps) {
  const formKey = `${document?.id ?? 'new'}-${open ? 'open' : 'closed'}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        {open ? (
          <DocumentFormBody
            key={formKey}
            document={document}
            regions={regions}
            documents={documents}
            onClose={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function DocumentFormBody({
  document,
  regions,
  documents,
  onClose,
  onSaved,
}: {
  document: DocumentDto | null;
  regions: ReadonlyArray<RegionDto>;
  documents: ReadonlyArray<DocumentDto>;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const router = useRouter();
  const isEditing = document !== null;

  const [name, setName] = useState(document?.name ?? '');
  const [number, setNumber] = useState(document?.number ?? '');
  const [regionId, setRegionId] = useState(document?.regionId ?? NONE_VALUE);
  const [issueDate, setIssueDate] = useState(document?.issueDate ?? '');
  const [expiryDate, setExpiryDate] = useState(document?.expiryDate ?? '');
  const [mainDocumentId, setMainDocumentId] = useState(document?.mainDocumentId ?? NONE_VALUE);
  const [mainDocumentPage, setMainDocumentPage] = useState(
    document?.mainDocumentPage ? String(document.mainDocumentPage) : '',
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const regionOptions: SelectOption[] = [
    { value: NONE_VALUE, label: 'None' },
    ...regions.map((r) => ({
      value: r.id,
      label: r.icon ? `${r.icon} ${r.name} (${r.isoCode})` : `${r.name} (${r.isoCode})`,
    })),
  ];

  const parentOptions: SelectOption[] = [
    { value: NONE_VALUE, label: 'None (standalone document)' },
    ...documents
      .filter((d) => d.id !== document?.id)
      .map((d) => ({
        value: d.id,
        label: d.number ? `${d.name} (${d.number})` : d.name,
      })),
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const payload = {
        name,
        number: number.trim() || null,
        issueDate: issueDate.trim() || null,
        expiryDate: expiryDate.trim() || null,
        regionId: regionId === NONE_VALUE ? null : regionId,
        mainDocumentId: mainDocumentId === NONE_VALUE ? null : mainDocumentId,
        mainDocumentPage: mainDocumentPage.trim() ? Number(mainDocumentPage) : null,
      };

      const result = isEditing
        ? await updateDocument(document.id, payload)
        : await createDocument(payload);

      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      onSaved(
        isEditing
          ? `Updated document "${result.data.name}".`
          : `Added document "${result.data.name}".`,
      );
      onClose();
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={formStack}>
      <DialogHeader>
        <DialogTitle>{isEditing ? 'Edit Document' : 'Add Travel Document'}</DialogTitle>
        <DialogDescription>
          Store passports, visas, residence permits, or proof-of-crossing statements.
        </DialogDescription>
      </DialogHeader>

      {errorMessage ? (
        <Callout variant="danger" role="alert">
          {errorMessage}
        </Callout>
      ) : null}

      <div className={gridTwoCols}>
        <Field>
          <FieldLabel>Document Title</FieldLabel>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. International Passport"
            required
            fullWidth
          />
        </Field>
        <Field>
          <FieldLabel>Document Number</FieldLabel>
          <Input
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="Optional"
            fullWidth
          />
        </Field>
      </div>

      <Field>
        <FieldLabel>Issuing Region</FieldLabel>
        <Select
          items={regionOptions}
          value={regionId}
          onValueChange={(v) => setRegionId(v ?? NONE_VALUE)}
          fullWidth
        />
      </Field>

      <div className={gridTwoCols}>
        <Field>
          <FieldLabel>Issue Date</FieldLabel>
          <Input
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            fullWidth
          />
        </Field>
        <Field>
          <FieldLabel>Expiry Date</FieldLabel>
          <Input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            fullWidth
          />
        </Field>
      </div>

      <div className={gridTwoCols}>
        <Field>
          <FieldLabel>Main Document</FieldLabel>
          <Select
            items={parentOptions}
            value={mainDocumentId}
            onValueChange={(v) => {
              const next = v ?? NONE_VALUE;
              setMainDocumentId(next);
              if (next === NONE_VALUE) setMainDocumentPage('');
            }}
            fullWidth
          />
          <FieldDescription>Optional parent passport holding a visa sticker.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Page in Main Document</FieldLabel>
          <Input
            type="number"
            min={1}
            value={mainDocumentPage}
            onChange={(e) => setMainDocumentPage(e.target.value)}
            disabled={mainDocumentId === NONE_VALUE}
            placeholder="Optional"
            fullWidth
          />
        </Field>
      </div>

      <DialogFooter>
        <DialogClose
          render={
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          }
        />
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Document'}
        </Button>
      </DialogFooter>
    </form>
  );
}
