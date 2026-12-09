'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Badge,
  Button,
  Callout,
  Checkbox,
  CiriUi,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldLabel,
  Input,
  Select,
  type SelectOption,
} from '@denexapp/ciri-ui';
import { MovementFormDialog } from '@/components/movement-form-dialog';
import { deleteCrossBorderMovement, toggleMovementCanceled } from '@/lib/actions/movements';
import {
  ADDITIONAL_STATUS_LABELS,
  MOVEMENT_TYPE_LABELS,
  TRANSPORT_MODE_LABELS,
  TRANSPORT_MODES,
  type BorderCheckpointDto,
  type CrossBorderMovementDto,
  type DocumentDto,
  type MovementDefaults,
  type RegionDto,
} from '@/lib/domain/types';
import { row, stack } from '../auth.css';
import { headerRow, pageSubtitle, pageTitle, titleBlock } from '../dashboard/dashboard.css';
import { appContainer } from '../page.css';
import {
  cardActions,
  cardHeading,
  cardSubtitle,
  cardTitleGroup,
  cardTopRow,
  filterFooter,
  filterGrid,
  metaGrid,
  movementCard,
  movementCardCanceled,
  timelineList,
} from './movements.css';

const ALL_VALUE = '__all__';

export interface MovementsFilterState {
  q: string;
  type: string;
  region: string;
  way: string;
  showCanceled: boolean;
}

interface MovementsClientProps {
  movements: CrossBorderMovementDto[];
  regions: RegionDto[];
  checkpoints: BorderCheckpointDto[];
  documents: DocumentDto[];
  defaults: MovementDefaults;
  initialFilters: MovementsFilterState;
}

function formatDateDisplay(iso: string, isDatetime: boolean): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  if (isDatetime) {
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function MovementsClient({
  movements,
  regions,
  checkpoints,
  documents,
  defaults,
  initialFilters,
}: MovementsClientProps) {
  const router = useRouter();
  const [filters, setFilters] = useState<MovementsFilterState>(initialFilters);
  const [formOpen, setFormOpen] = useState(false);
  const [editingMovement, setEditingMovement] = useState<CrossBorderMovementDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CrossBorderMovementDto | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const regionsById = useMemo(() => new Map(regions.map((r) => [r.id, r])), [regions]);
  const checkpointsById = useMemo(
    () => new Map(checkpoints.map((cp) => [cp.id, cp])),
    [checkpoints],
  );
  const documentsById = useMemo(() => new Map(documents.map((d) => [d.id, d])), [documents]);

  const syncFilters = (next: MovementsFilterState) => {
    setFilters(next);
    const params = new URLSearchParams();
    if (next.q.trim()) params.set('q', next.q.trim());
    if (next.type !== ALL_VALUE) params.set('type', next.type);
    if (next.region !== ALL_VALUE) params.set('region', next.region);
    if (next.way !== ALL_VALUE) params.set('way', next.way);
    if (!next.showCanceled) params.set('canceled', '0');
    const qs = params.toString();
    router.replace(qs ? `/movements?${qs}` : '/movements', { scroll: false });
  };

  const resetFilters = () => {
    syncFilters({
      q: '',
      type: ALL_VALUE,
      region: ALL_VALUE,
      way: ALL_VALUE,
      showCanceled: true,
    });
  };

  const hasActiveFilters =
    filters.q.trim() !== '' ||
    filters.type !== ALL_VALUE ||
    filters.region !== ALL_VALUE ||
    filters.way !== ALL_VALUE ||
    !filters.showCanceled;

  const filteredMovements = useMemo(() => {
    const query = filters.q.trim().toLowerCase();
    return [...movements]
      .sort((a, b) => {
        if (b.number !== a.number) return b.number - a.number;
        return b.date.localeCompare(a.date);
      })
      .filter((m) => {
        const isCanceled = m.additionalStatus.includes('canceled');
        if (!filters.showCanceled && isCanceled) return false;
        if (filters.type !== ALL_VALUE && m.type !== filters.type) return false;
        if (filters.region !== ALL_VALUE && m.regionId !== filters.region) return false;
        if (filters.way !== ALL_VALUE && m.way !== filters.way) return false;

        if (query) {
          const region = m.regionId ? regionsById.get(m.regionId) : null;
          const cp = m.borderCheckpointId ? checkpointsById.get(m.borderCheckpointId) : null;
          const haystack = [
            `#${m.number}`,
            m.name,
            region?.name ?? '',
            region?.isoCode ?? '',
            cp?.name ?? '',
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      });
  }, [movements, filters, regionsById, checkpointsById]);

  const directionOptions: SelectOption[] = [
    { value: ALL_VALUE, label: 'All directions' },
    { value: 'arrival', label: '⏪ Arrival' },
    { value: 'departure', label: '⏩ Departure' },
  ];

  const regionOptions: SelectOption[] = [
    { value: ALL_VALUE, label: 'All regions' },
    ...regions.map((r) => ({
      value: r.id,
      label: r.icon ? `${r.icon} ${r.name}` : r.name,
    })),
  ];

  const wayOptions: SelectOption[] = [
    { value: ALL_VALUE, label: 'All transport modes' },
    ...TRANSPORT_MODES.map((mode) => ({
      value: mode,
      label: TRANSPORT_MODE_LABELS[mode],
    })),
  ];

  const handleOpenCreate = () => {
    setEditingMovement(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (movement: CrossBorderMovementDto) => {
    setEditingMovement(movement);
    setFormOpen(true);
  };

  const handleToggleCanceled = async (movement: CrossBorderMovementDto) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setPendingId(movement.id);
    try {
      const result = await toggleMovementCanceled(movement.id);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      setStatusMessage(
        result.data.canceled
          ? `Marked movement #${movement.number} as canceled.`
          : `Restored movement #${movement.number}.`,
      );
      router.refresh();
    } finally {
      setPendingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    setPendingId(deleteTarget.id);
    try {
      const result = await deleteCrossBorderMovement(deleteTarget.id);
      if (!result.ok) {
        setDeleteError(result.error);
        return;
      }
      setStatusMessage(`Deleted movement #${deleteTarget.number}.`);
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setPendingId(null);
    }
  };

  return (
    <main className={appContainer}>
      <div className={headerRow}>
        <div className={titleBlock}>
          <div className={row}>
            <h1 className={pageTitle}>Cross-Border Movements</h1>
            <Badge variant="neutral" size="md">
              {filteredMovements.length} of {movements.length}
            </Badge>
          </div>
          <p className={pageSubtitle}>
            Filter your crossing history, toggle canceled trips, or log a new crossing.
          </p>
        </div>

        <Button variant="primary" onClick={handleOpenCreate}>
          + Add movement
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

      <CiriUi
        title="Filter Timeline"
        description="Narrow down movements by text, direction, region, or mode."
        elevation="surface1"
      >
        <div className={stack}>
          <div className={filterGrid}>
            <Field>
              <FieldLabel>Search</FieldLabel>
              <Input
                value={filters.q}
                onChange={(e) => syncFilters({ ...filters, q: e.target.value })}
                placeholder="Name, #number, country, checkpoint…"
                fullWidth
              />
            </Field>

            <Field>
              <FieldLabel>Direction</FieldLabel>
              <Select
                items={directionOptions}
                value={filters.type}
                onValueChange={(v) => syncFilters({ ...filters, type: v ?? ALL_VALUE })}
                fullWidth
              />
            </Field>

            <Field>
              <FieldLabel>Region</FieldLabel>
              <Select
                items={regionOptions}
                value={filters.region}
                onValueChange={(v) => syncFilters({ ...filters, region: v ?? ALL_VALUE })}
                fullWidth
              />
            </Field>

            <Field>
              <FieldLabel>Transport Mode</FieldLabel>
              <Select
                items={wayOptions}
                value={filters.way}
                onValueChange={(v) => syncFilters({ ...filters, way: v ?? ALL_VALUE })}
                fullWidth
              />
            </Field>
          </div>

          <div className={filterFooter}>
            <Checkbox
              checked={filters.showCanceled}
              onCheckedChange={(checked) => syncFilters({ ...filters, showCanceled: checked })}
            >
              Show canceled movements
            </Checkbox>

            {hasActiveFilters ? (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                Reset filters
              </Button>
            ) : null}
          </div>
        </div>
      </CiriUi>

      {movements.length === 0 ? (
        <CiriUi
          title="No movements logged yet"
          description="Create your first arrival or departure to start building your timeline."
          elevation="surface0"
        >
          <div style={{ marginTop: '12px' }}>
            <Button variant="primary" onClick={handleOpenCreate}>
              + Log your first movement
            </Button>
          </div>
        </CiriUi>
      ) : filteredMovements.length === 0 ? (
        <CiriUi
          title="No movements match your filters"
          description="Try clearing or adjusting one of the active filters."
          elevation="surface0"
        >
          <div style={{ marginTop: '12px' }}>
            <Button variant="secondary" onClick={resetFilters}>
              Reset filters
            </Button>
          </div>
        </CiriUi>
      ) : (
        <ul className={timelineList}>
          {filteredMovements.map((m) => {
            const region = m.regionId ? regionsById.get(m.regionId) : null;
            const checkpoint = m.borderCheckpointId
              ? checkpointsById.get(m.borderCheckpointId)
              : null;
            const proofDoc = m.proofOfCrossingDocumentId
              ? documentsById.get(m.proofOfCrossingDocumentId)
              : null;
            const linkedDocs = m.documentIds
              .map((docId) => documentsById.get(docId))
              .filter((doc): doc is DocumentDto => Boolean(doc));

            const isCanceled = m.additionalStatus.includes('canceled');
            const isRowBusy = pendingId === m.id;

            return (
              <li
                key={m.id}
                className={[movementCard, isCanceled ? movementCardCanceled : undefined]
                  .filter(Boolean)
                  .join(' ')}
              >
                <div className={cardTopRow}>
                  <div className={cardTitleGroup}>
                    <div className={cardHeading}>
                      <span>#{m.number}</span>
                      <span>{m.name}</span>
                      <Badge variant={m.type === 'arrival' ? 'success' : 'accent'}>
                        {MOVEMENT_TYPE_LABELS[m.type]}
                      </Badge>
                      {isCanceled ? <Badge variant="danger">Canceled</Badge> : null}
                    </div>
                    <div className={cardSubtitle}>
                      {formatDateDisplay(m.date, m.isDatetime)}
                      {region
                        ? ` · ${region.icon ? `${region.icon} ` : ''}${region.name} (${region.isoCode})`
                        : ''}
                      {checkpoint ? ` · ${checkpoint.name}` : ''}
                    </div>
                  </div>

                  <div className={cardActions}>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isRowBusy}
                      onClick={() => handleOpenEdit(m)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isRowBusy}
                      onClick={() => handleToggleCanceled(m)}
                    >
                      {isCanceled ? 'Restore' : 'Cancel'}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={isRowBusy}
                      onClick={() => {
                        setDeleteError(null);
                        setDeleteTarget(m);
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </div>

                <div className={metaGrid}>
                  {m.way ? (
                    <Badge variant="neutral">Mode: {TRANSPORT_MODE_LABELS[m.way]}</Badge>
                  ) : null}
                  {m.stampPage ? <Badge variant="neutral">Stamp p.{m.stampPage}</Badge> : null}
                  {m.additionalStatus
                    .filter((s) => s !== 'canceled')
                    .map((status) => (
                      <Badge key={status} variant="warning">
                        {ADDITIONAL_STATUS_LABELS[status]}
                      </Badge>
                    ))}
                  {linkedDocs.map((doc) => (
                    <Badge key={doc.id} variant="neutral">
                      Doc: {doc.name}
                    </Badge>
                  ))}
                  {proofDoc ? <Badge variant="accent">Proof: {proofDoc.name}</Badge> : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <MovementFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        movement={editingMovement}
        defaults={defaults}
        regions={regions}
        checkpoints={checkpoints}
        documents={documents}
        onSaved={(msg) => {
          setErrorMessage(null);
          setStatusMessage(msg);
        }}
      />

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
      >
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Delete Movement</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `Are you sure you want to permanently delete movement #${deleteTarget.number} (${deleteTarget.name})?`
                : ''}
            </DialogDescription>
          </DialogHeader>

          {deleteError ? (
            <Callout variant="danger" role="alert">
              {deleteError}
            </Callout>
          ) : null}

          <DialogFooter>
            <DialogClose render={<Button variant="ghost">Keep movement</Button>} />
            <Button variant="danger" disabled={pendingId !== null} onClick={handleConfirmDelete}>
              {pendingId ? 'Deleting…' : 'Delete movement'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
