'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Button,
  Callout,
  Checkbox,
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
  RadioGroup,
  RadioItem,
  Select,
  type SelectOption,
} from '@denexapp/ciri-ui';
import { createCrossBorderMovement, updateCrossBorderMovement } from '@/lib/actions/movements';
import { formatMovementName, getTodayLocalDateString } from '@/lib/domain/heuristics';
import {
  ADDITIONAL_STATUS_LABELS,
  MOVEMENT_ADDITIONAL_STATUSES,
  TRANSPORT_MODE_LABELS,
  TRANSPORT_MODES,
  type BorderCheckpointDto,
  type CrossBorderMovementDto,
  type DocumentDto,
  type MovementAdditionalStatus,
  type MovementDefaults,
  type MovementType,
  type RegionDto,
  type TransportMode,
} from '@/lib/domain/types';
import {
  checkboxGrid,
  docsBox,
  formStack,
  gridTwoCols,
  inlineRow,
  mutedNote,
} from './movement-form-dialog.css';

const NONE_VALUE = '__none__';

interface MovementFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  movement?: CrossBorderMovementDto | null;
  defaults?: MovementDefaults;
  regions: ReadonlyArray<RegionDto>;
  checkpoints: ReadonlyArray<BorderCheckpointDto>;
  documents: ReadonlyArray<DocumentDto>;
  onSaved?: (message: string) => void;
}

function toInputDateValue(isoString: string, isDatetime: boolean): string {
  if (!isoString) return '';
  if (!isDatetime) return isoString.slice(0, 10);
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString.slice(0, 16);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${mins}`;
}

export function MovementFormDialog({
  open,
  onOpenChange,
  movement = null,
  defaults,
  regions,
  checkpoints,
  documents,
  onSaved,
}: MovementFormDialogProps) {
  const formKey = `${movement?.id ?? 'new'}-${open ? 'open' : 'closed'}`;
  const canRenderBody = open && (movement !== null || defaults !== undefined);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        {canRenderBody ? (
          <MovementFormBody
            key={formKey}
            movement={movement}
            defaults={defaults}
            regions={regions}
            checkpoints={checkpoints}
            documents={documents}
            onClose={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

interface MovementFormBodyProps {
  movement: CrossBorderMovementDto | null;
  defaults?: MovementDefaults;
  regions: ReadonlyArray<RegionDto>;
  checkpoints: ReadonlyArray<BorderCheckpointDto>;
  documents: ReadonlyArray<DocumentDto>;
  onClose: () => void;
  onSaved?: (message: string) => void;
}

function MovementFormBody({
  movement,
  defaults,
  regions,
  checkpoints,
  documents,
  onClose,
  onSaved,
}: MovementFormBodyProps) {
  const router = useRouter();
  const isEditing = movement !== null;

  const initialType: MovementType = movement?.type ?? defaults?.type ?? 'departure';
  const initialIsDatetime = movement?.isDatetime ?? false;
  const initialDate = movement
    ? toInputDateValue(movement.date, movement.isDatetime)
    : (defaults?.date ?? getTodayLocalDateString());
  const initialName = movement?.name ?? formatMovementName(initialType, initialDate);

  const [type, setType] = useState<MovementType>(initialType);
  const [isDatetime, setIsDatetime] = useState(initialIsDatetime);
  const [date, setDate] = useState(initialDate);
  const [name, setName] = useState(initialName);
  const [isNameEdited, setIsNameEdited] = useState(isEditing);
  const [number, setNumber] = useState(String(movement?.number ?? defaults?.number ?? 1));
  const [regionId, setRegionId] = useState<string>(
    movement?.regionId ?? defaults?.regionId ?? NONE_VALUE,
  );
  const [checkpointId, setCheckpointId] = useState<string>(
    movement?.borderCheckpointId ?? NONE_VALUE,
  );
  const [addingCustomCheckpoint, setAddingCustomCheckpoint] = useState(false);
  const [newCheckpointName, setNewCheckpointName] = useState('');
  const [way, setWay] = useState<string>(movement?.way ?? defaults?.way ?? NONE_VALUE);
  const [stampPage, setStampPage] = useState(movement?.stampPage ? String(movement.stampPage) : '');
  const [additionalStatus, setAdditionalStatus] = useState<MovementAdditionalStatus[]>(
    movement?.additionalStatus ?? [],
  );
  const [documentIds, setDocumentIds] = useState<string[]>(movement?.documentIds ?? []);
  const [proofDocId, setProofDocId] = useState<string>(
    movement?.proofOfCrossingDocumentId ?? NONE_VALUE,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedRegionId = regionId === NONE_VALUE ? null : regionId;

  const regionOptions: SelectOption[] = [
    { value: NONE_VALUE, label: 'No region selected' },
    ...regions.map((r) => ({
      value: r.id,
      label: r.icon ? `${r.icon} ${r.name} (${r.isoCode})` : `${r.name} (${r.isoCode})`,
    })),
  ];

  const matchingCheckpoints = selectedRegionId
    ? checkpoints.filter((cp) => cp.regionId === selectedRegionId)
    : [];

  const checkpointOptions: SelectOption[] = [
    {
      value: NONE_VALUE,
      label: selectedRegionId ? 'No checkpoint selected' : 'Select a region first',
    },
    ...matchingCheckpoints.map((cp) => ({
      value: cp.id,
      label: cp.userId === null ? cp.name : `${cp.name} (Custom)`,
    })),
  ];

  const documentOptions: SelectOption[] = [
    { value: NONE_VALUE, label: 'None' },
    ...documents.map((doc) => ({
      value: doc.id,
      label: doc.number ? `${doc.name} (${doc.number})` : doc.name,
    })),
  ];

  const handleTypeChange = (nextType: string) => {
    const typed = nextType as MovementType;
    setType(typed);
    if (!isNameEdited && date) {
      setName(formatMovementName(typed, date));
    }
  };

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    if (!isNameEdited && nextDate) {
      setName(formatMovementName(type, nextDate));
    }
  };

  const handleDatetimeToggle = (checked: boolean) => {
    setIsDatetime(checked);
    if (checked && date.length === 10) {
      setDate(`${date}T12:00`);
    } else if (!checked && date.length > 10) {
      const nextDate = date.slice(0, 10);
      setDate(nextDate);
      if (!isNameEdited) {
        setName(formatMovementName(type, nextDate));
      }
    }
  };

  const handleRegionChange = (nextRegion: string | null) => {
    const resolved = nextRegion ?? NONE_VALUE;
    setRegionId(resolved);
    if (resolved === NONE_VALUE) {
      setCheckpointId(NONE_VALUE);
      setAddingCustomCheckpoint(false);
      setNewCheckpointName('');
      return;
    }
    const stillValid = checkpoints.some((cp) => cp.id === checkpointId && cp.regionId === resolved);
    if (!stillValid) {
      setCheckpointId(NONE_VALUE);
    }
  };

  const toggleAdditionalStatus = (status: MovementAdditionalStatus, checked: boolean) => {
    setAdditionalStatus((prev) =>
      checked ? Array.from(new Set([...prev, status])) : prev.filter((s) => s !== status),
    );
  };

  const toggleDocumentId = (docId: string, checked: boolean) => {
    setDocumentIds((prev) =>
      checked ? Array.from(new Set([...prev, docId])) : prev.filter((id) => id !== docId),
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const parsedNumber = number.trim() ? Number(number) : null;
    const parsedStampPage = stampPage.trim() ? Number(stampPage) : null;

    setIsSubmitting(true);
    try {
      const payload = {
        type,
        date,
        isDatetime,
        way: way === NONE_VALUE ? null : (way as TransportMode),
        additionalStatus,
        stampPage: parsedStampPage,
        number: parsedNumber,
        name: name.trim() || formatMovementName(type, date),
        regionId: selectedRegionId,
        borderCheckpointId:
          addingCustomCheckpoint || checkpointId === NONE_VALUE ? null : checkpointId,
        newCheckpointName: addingCustomCheckpoint ? newCheckpointName.trim() || null : null,
        proofOfCrossingDocumentId: proofDocId === NONE_VALUE ? null : proofDocId,
        documentIds,
      };

      const result = isEditing
        ? await updateCrossBorderMovement(movement.id, payload)
        : await createCrossBorderMovement(payload);

      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      onSaved?.(
        isEditing
          ? `Updated movement #${result.data.number}.`
          : `Added movement #${result.data.number}.`,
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
        <DialogTitle>
          {isEditing ? `Edit Movement #${movement.number}` : 'Add Cross-Border Movement'}
        </DialogTitle>
        <DialogDescription>
          {isEditing
            ? 'Update crossing details, checkpoint, or linked travel documents.'
            : 'Fields are prefilled using heuristics from your latest crossing and locale.'}
        </DialogDescription>
      </DialogHeader>

      {errorMessage ? (
        <Callout variant="danger" role="alert">
          {errorMessage}
        </Callout>
      ) : null}

      <Field>
        <FieldLabel>Direction</FieldLabel>
        <RadioGroup value={type} onValueChange={handleTypeChange} orientation="horizontal">
          <RadioItem value="arrival" variant="card">
            ⏪ Arrival
          </RadioItem>
          <RadioItem value="departure" variant="card">
            ⏩ Departure
          </RadioItem>
        </RadioGroup>
      </Field>

      <div className={gridTwoCols}>
        <Field>
          <FieldLabel>{isDatetime ? 'Crossing Date & Time' : 'Crossing Date'}</FieldLabel>
          <Input
            type={isDatetime ? 'datetime-local' : 'date'}
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            required
            fullWidth
          />
          <Checkbox checked={isDatetime} onCheckedChange={handleDatetimeToggle}>
            Include time of crossing
          </Checkbox>
        </Field>

        <Field>
          <FieldLabel>Region</FieldLabel>
          <Select
            items={regionOptions}
            value={regionId}
            onValueChange={handleRegionChange}
            fullWidth
          />
        </Field>
      </div>

      <Field>
        <FieldLabel>Border Checkpoint</FieldLabel>
        {addingCustomCheckpoint ? (
          <div className={inlineRow}>
            <Input
              value={newCheckpointName}
              onChange={(e) => setNewCheckpointName(e.target.value)}
              placeholder="New custom checkpoint name"
              fullWidth
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setAddingCustomCheckpoint(false);
                setNewCheckpointName('');
              }}
            >
              Use existing
            </Button>
          </div>
        ) : (
          <div className={inlineRow}>
            <div style={{ flex: '1 1 260px' }}>
              <Select
                items={checkpointOptions}
                value={checkpointId}
                onValueChange={(v) => setCheckpointId(v ?? NONE_VALUE)}
                disabled={!selectedRegionId}
                fullWidth
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!selectedRegionId}
              onClick={() => setAddingCustomCheckpoint(true)}
            >
              + Add custom checkpoint
            </Button>
          </div>
        )}
        <FieldDescription>
          {selectedRegionId
            ? 'Choose a predefined/custom checkpoint in this region or create a new one inline.'
            : 'Select a region first to choose or create a border checkpoint.'}
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Transport Mode</FieldLabel>
        <RadioGroup
          value={way}
          onValueChange={(nextWay) => setWay(nextWay)}
          orientation="horizontal"
        >
          <RadioItem value={NONE_VALUE} variant="card">
            Unspecified
          </RadioItem>
          {TRANSPORT_MODES.map((mode) => (
            <RadioItem key={mode} value={mode} variant="card">
              {TRANSPORT_MODE_LABELS[mode]}
            </RadioItem>
          ))}
        </RadioGroup>
      </Field>

      <div className={gridTwoCols}>
        <Field>
          <FieldLabel>Display Name</FieldLabel>
          <div className={inlineRow}>
            <Input
              value={name}
              onChange={(e) => {
                setIsNameEdited(true);
                setName(e.target.value);
              }}
              placeholder="⏩ 06.12.2026"
              required
              fullWidth
            />
            {isNameEdited ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsNameEdited(false);
                  setName(formatMovementName(type, date));
                }}
              >
                Auto
              </Button>
            ) : null}
          </div>
        </Field>

        <div className={gridTwoCols}>
          <Field>
            <FieldLabel>Movement #</FieldLabel>
            <Input
              type="number"
              min={1}
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              required
              fullWidth
            />
          </Field>

          <Field>
            <FieldLabel>Stamp Page</FieldLabel>
            <Input
              type="number"
              min={1}
              value={stampPage}
              onChange={(e) => setStampPage(e.target.value)}
              placeholder="Optional"
              fullWidth
            />
          </Field>
        </div>
      </div>

      <Field>
        <FieldLabel>Additional Statuses</FieldLabel>
        <div className={checkboxGrid}>
          {MOVEMENT_ADDITIONAL_STATUSES.map((status) => (
            <Checkbox
              key={status}
              checked={additionalStatus.includes(status)}
              onCheckedChange={(checked) => toggleAdditionalStatus(status, checked)}
            >
              {ADDITIONAL_STATUS_LABELS[status]}
            </Checkbox>
          ))}
        </div>
      </Field>

      <div className={gridTwoCols}>
        <Field>
          <FieldLabel>Docs on Border Control</FieldLabel>
          {documents.length === 0 ? (
            <p className={mutedNote}>
              No travel documents yet. Add passports or visas in{' '}
              <Link href="/account?tab=documents">Account → Documents</Link>.
            </p>
          ) : (
            <div className={docsBox}>
              {documents.map((doc) => (
                <Checkbox
                  key={doc.id}
                  checked={documentIds.includes(doc.id)}
                  onCheckedChange={(checked) => toggleDocumentId(doc.id, checked)}
                >
                  {doc.number ? `${doc.name} (${doc.number})` : doc.name}
                </Checkbox>
              ))}
            </div>
          )}
        </Field>

        <Field>
          <FieldLabel>Proof of Crossing</FieldLabel>
          <Select
            items={documentOptions}
            value={proofDocId}
            onValueChange={(v) => setProofDocId(v ?? NONE_VALUE)}
            fullWidth
          />
          <FieldDescription>
            Optional supporting entry slip or border crossing statement.
          </FieldDescription>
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
          {isSubmitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Movement'}
        </Button>
      </DialogFooter>
    </form>
  );
}
