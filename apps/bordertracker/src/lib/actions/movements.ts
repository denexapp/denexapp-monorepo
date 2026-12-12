'use server';

import { and, eq, inArray, isNull, or, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { db } from '@/db';
import {
  borderCheckpoint,
  crossBorderMovement,
  crossBorderMovementDocument,
  document,
  region,
} from '@/db/domain-schema';
import { auth } from '@/lib/auth';
import { formatMovementName } from '@/lib/domain/heuristics';
import {
  MOVEMENT_ADDITIONAL_STATUSES,
  MOVEMENT_TYPES,
  TRANSPORT_MODES,
  type ActionResult,
  type CrossBorderMovementDto,
  type MovementAdditionalStatus,
  type MovementType,
  type TransportMode,
} from '@/lib/domain/types';

export interface MovementMutationInput {
  type: MovementType;
  date: string;
  isDatetime: boolean;
  way: TransportMode | null;
  additionalStatus: MovementAdditionalStatus[];
  stampPage: number | null;
  number: number | null;
  name: string;
  regionId: string | null;
  borderCheckpointId: string | null;
  newCheckpointName?: string | null;
  proofOfCrossingDocumentId: string | null;
  documentIds: string[];
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function parseMovementDate(dateInput: string, isDatetime: boolean): Date | null {
  const trimmed = dateInput.trim();
  if (!trimmed) return null;
  const iso = isDatetime ? trimmed : trimmed.length === 10 ? `${trimmed}T12:00:00.000Z` : trimmed;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isPgErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === code
  );
}

function revalidateMovementPaths() {
  revalidatePath('/dashboard');
  revalidatePath('/movements');
  revalidatePath('/movements/new');
  revalidatePath('/account');
}

async function validateAndNormalizeInput(
  input: MovementMutationInput,
  userId: string,
): Promise<
  | {
      ok: true;
      data: {
        type: MovementType;
        parsedDate: Date;
        isDatetime: boolean;
        way: TransportMode | null;
        additionalStatus: MovementAdditionalStatus[];
        stampPage: number | null;
        number: number | null;
        name: string;
        regionId: string | null;
        borderCheckpointId: string | null;
        newCheckpointName: string | null;
        proofOfCrossingDocumentId: string | null;
        documentIds: string[];
      };
    }
  | { ok: false; code: 'VALIDATION_ERROR' | 'FORBIDDEN' | 'NOT_FOUND'; error: string }
> {
  if (!MOVEMENT_TYPES.includes(input.type)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid movement direction.' };
  }

  const parsedDate = parseMovementDate(input.date, input.isDatetime);
  if (!parsedDate) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Please provide a valid crossing date.' };
  }

  if (input.way !== null && !TRANSPORT_MODES.includes(input.way)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid transport mode.' };
  }

  const additionalStatus = Array.from(new Set(input.additionalStatus)).filter((s) =>
    MOVEMENT_ADDITIONAL_STATUSES.includes(s),
  );

  if (input.stampPage !== null && (!Number.isInteger(input.stampPage) || input.stampPage < 1)) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Stamp page must be a positive integer.',
    };
  }

  if (input.number !== null && (!Number.isInteger(input.number) || input.number < 1)) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Movement number must be a positive integer.',
    };
  }

  const regionId = input.regionId?.trim() || null;
  if (regionId) {
    if (!isUuid(regionId)) {
      return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid region identifier.' };
    }
    const [foundRegion] = await db
      .select({ id: region.id })
      .from(region)
      .where(eq(region.id, regionId))
      .limit(1);
    if (!foundRegion) {
      return { ok: false, code: 'NOT_FOUND', error: 'Selected region does not exist.' };
    }
  }

  const newCheckpointName = input.newCheckpointName?.trim() || null;
  let borderCheckpointId = input.borderCheckpointId?.trim() || null;

  if (newCheckpointName && !regionId) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Select a region before adding a custom checkpoint.',
    };
  }

  if (newCheckpointName) {
    borderCheckpointId = null;
  } else if (borderCheckpointId) {
    if (!isUuid(borderCheckpointId)) {
      return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid checkpoint identifier.' };
    }
    const [cp] = await db
      .select({
        id: borderCheckpoint.id,
        regionId: borderCheckpoint.regionId,
        userId: borderCheckpoint.userId,
      })
      .from(borderCheckpoint)
      .where(eq(borderCheckpoint.id, borderCheckpointId))
      .limit(1);

    if (!cp) {
      return { ok: false, code: 'NOT_FOUND', error: 'Selected checkpoint does not exist.' };
    }
    if (cp.userId !== null && cp.userId !== userId) {
      return { ok: false, code: 'FORBIDDEN', error: 'You cannot use another user’s checkpoint.' };
    }
    if (regionId && cp.regionId !== regionId) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Selected checkpoint belongs to a different region.',
      };
    }
  }

  const proofOfCrossingDocumentId = input.proofOfCrossingDocumentId?.trim() || null;
  const documentIds = Array.from(new Set(input.documentIds.map((id) => id.trim()).filter(Boolean)));
  const allReferencedDocIds = Array.from(
    new Set([...documentIds, ...(proofOfCrossingDocumentId ? [proofOfCrossingDocumentId] : [])]),
  );

  if (allReferencedDocIds.some((id) => !isUuid(id))) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid document identifier.' };
  }

  if (allReferencedDocIds.length > 0) {
    const ownedDocs = await db
      .select({ id: document.id, userId: document.userId })
      .from(document)
      .where(inArray(document.id, allReferencedDocIds));

    if (ownedDocs.length !== allReferencedDocIds.length) {
      return { ok: false, code: 'NOT_FOUND', error: 'One or more linked documents do not exist.' };
    }
    if (ownedDocs.some((doc) => doc.userId !== userId)) {
      return {
        ok: false,
        code: 'FORBIDDEN',
        error: 'All linked documents must belong to your account.',
      };
    }
  }

  const trimmedName = input.name.trim();
  const resolvedName = trimmedName || formatMovementName(input.type, input.date);

  return {
    ok: true,
    data: {
      type: input.type,
      parsedDate,
      isDatetime: Boolean(input.isDatetime),
      way: input.way,
      additionalStatus,
      stampPage: input.stampPage,
      number: input.number,
      name: resolvedName,
      regionId,
      borderCheckpointId,
      newCheckpointName,
      proofOfCrossingDocumentId,
      documentIds,
    },
  };
}

export async function createCrossBorderMovement(
  input: MovementMutationInput,
): Promise<ActionResult<CrossBorderMovementDto>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Please sign in with your passkey first.' };
  }

  const validated = await validateAndNormalizeInput(input, session.user.id);
  if (!validated.ok) return validated;

  const payload = validated.data;

  try {
    const created = await db.transaction(async (tx) => {
      let resolvedNumber = payload.number;
      if (resolvedNumber === null) {
        const [maxRow] = await tx
          .select({ maxNum: sql<number>`coalesce(max(${crossBorderMovement.number}), 0)` })
          .from(crossBorderMovement)
          .where(eq(crossBorderMovement.userId, session.user.id));
        resolvedNumber = Number(maxRow?.maxNum ?? 0) + 1;
      }

      let resolvedCheckpointId = payload.borderCheckpointId;
      if (payload.newCheckpointName && payload.regionId) {
        const existing = await tx
          .select({ id: borderCheckpoint.id, name: borderCheckpoint.name })
          .from(borderCheckpoint)
          .where(
            and(
              eq(borderCheckpoint.regionId, payload.regionId),
              or(isNull(borderCheckpoint.userId), eq(borderCheckpoint.userId, session.user.id)),
            ),
          );

        const match = existing.find(
          (cp) => cp.name.toLowerCase() === payload.newCheckpointName!.toLowerCase(),
        );

        if (match) {
          resolvedCheckpointId = match.id;
        } else {
          const [insertedCp] = await tx
            .insert(borderCheckpoint)
            .values({
              name: payload.newCheckpointName,
              regionId: payload.regionId,
              userId: session.user.id,
            })
            .returning({ id: borderCheckpoint.id });
          resolvedCheckpointId = insertedCp.id;
        }
      }

      const [inserted] = await tx
        .insert(crossBorderMovement)
        .values({
          userId: session.user.id,
          number: resolvedNumber,
          name: payload.name,
          date: payload.parsedDate,
          isDatetime: payload.isDatetime,
          type: payload.type,
          way: payload.way,
          additionalStatus: payload.additionalStatus,
          stampPage: payload.stampPage,
          regionId: payload.regionId,
          borderCheckpointId: resolvedCheckpointId,
          proofOfCrossingDocumentId: payload.proofOfCrossingDocumentId,
        })
        .returning();

      if (payload.documentIds.length > 0) {
        await tx.insert(crossBorderMovementDocument).values(
          payload.documentIds.map((documentId) => ({
            movementId: inserted.id,
            documentId,
          })),
        );
      }

      return inserted;
    });

    revalidateMovementPaths();

    return {
      ok: true,
      data: {
        id: created.id,
        number: created.number,
        name: created.name,
        date: created.date.toISOString(),
        isDatetime: created.isDatetime,
        type: created.type,
        way: created.way,
        additionalStatus: created.additionalStatus,
        stampPage: created.stampPage,
        regionId: created.regionId,
        borderCheckpointId: created.borderCheckpointId,
        proofOfCrossingDocumentId: created.proofOfCrossingDocumentId,
        documentIds: payload.documentIds,
      },
    };
  } catch (error) {
    if (isPgErrorCode(error, '23505')) {
      return {
        ok: false,
        code: 'CONFLICT',
        error: 'A movement with this number already exists in your log.',
      };
    }
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: error instanceof Error ? error.message : 'Failed to create movement.',
    };
  }
}

export async function updateCrossBorderMovement(
  id: string,
  input: MovementMutationInput,
): Promise<ActionResult<CrossBorderMovementDto>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Please sign in with your passkey first.' };
  }

  if (!isUuid(id)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid movement identifier.' };
  }

  const [existing] = await db
    .select()
    .from(crossBorderMovement)
    .where(eq(crossBorderMovement.id, id))
    .limit(1);

  if (!existing) {
    return { ok: false, code: 'NOT_FOUND', error: 'Movement not found.' };
  }
  if (existing.userId !== session.user.id) {
    return { ok: false, code: 'FORBIDDEN', error: 'You cannot modify this movement.' };
  }

  const validated = await validateAndNormalizeInput(input, session.user.id);
  if (!validated.ok) return validated;

  const payload = validated.data;

  try {
    const updated = await db.transaction(async (tx) => {
      let resolvedCheckpointId = payload.borderCheckpointId;
      if (payload.newCheckpointName && payload.regionId) {
        const existingCheckpoints = await tx
          .select({ id: borderCheckpoint.id, name: borderCheckpoint.name })
          .from(borderCheckpoint)
          .where(
            and(
              eq(borderCheckpoint.regionId, payload.regionId),
              or(isNull(borderCheckpoint.userId), eq(borderCheckpoint.userId, session.user.id)),
            ),
          );

        const match = existingCheckpoints.find(
          (cp) => cp.name.toLowerCase() === payload.newCheckpointName!.toLowerCase(),
        );

        if (match) {
          resolvedCheckpointId = match.id;
        } else {
          const [insertedCp] = await tx
            .insert(borderCheckpoint)
            .values({
              name: payload.newCheckpointName,
              regionId: payload.regionId,
              userId: session.user.id,
            })
            .returning({ id: borderCheckpoint.id });
          resolvedCheckpointId = insertedCp.id;
        }
      }

      const [row] = await tx
        .update(crossBorderMovement)
        .set({
          number: payload.number ?? existing.number,
          name: payload.name,
          date: payload.parsedDate,
          isDatetime: payload.isDatetime,
          type: payload.type,
          way: payload.way,
          additionalStatus: payload.additionalStatus,
          stampPage: payload.stampPage,
          regionId: payload.regionId,
          borderCheckpointId: resolvedCheckpointId,
          proofOfCrossingDocumentId: payload.proofOfCrossingDocumentId,
        })
        .where(and(eq(crossBorderMovement.id, id), eq(crossBorderMovement.userId, session.user.id)))
        .returning();

      await tx
        .delete(crossBorderMovementDocument)
        .where(eq(crossBorderMovementDocument.movementId, id));

      if (payload.documentIds.length > 0) {
        await tx.insert(crossBorderMovementDocument).values(
          payload.documentIds.map((documentId) => ({
            movementId: id,
            documentId,
          })),
        );
      }

      return row;
    });

    revalidateMovementPaths();

    return {
      ok: true,
      data: {
        id: updated.id,
        number: updated.number,
        name: updated.name,
        date: updated.date.toISOString(),
        isDatetime: updated.isDatetime,
        type: updated.type,
        way: updated.way,
        additionalStatus: updated.additionalStatus,
        stampPage: updated.stampPage,
        regionId: updated.regionId,
        borderCheckpointId: updated.borderCheckpointId,
        proofOfCrossingDocumentId: updated.proofOfCrossingDocumentId,
        documentIds: payload.documentIds,
      },
    };
  } catch (error) {
    if (isPgErrorCode(error, '23505')) {
      return {
        ok: false,
        code: 'CONFLICT',
        error: 'A movement with this number already exists in your log.',
      };
    }
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: error instanceof Error ? error.message : 'Failed to update movement.',
    };
  }
}

export async function toggleMovementCanceled(
  id: string,
): Promise<ActionResult<{ id: string; canceled: boolean }>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Please sign in with your passkey first.' };
  }

  if (!isUuid(id)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid movement identifier.' };
  }

  const [existing] = await db
    .select({
      id: crossBorderMovement.id,
      userId: crossBorderMovement.userId,
      additionalStatus: crossBorderMovement.additionalStatus,
    })
    .from(crossBorderMovement)
    .where(eq(crossBorderMovement.id, id))
    .limit(1);

  if (!existing) {
    return { ok: false, code: 'NOT_FOUND', error: 'Movement not found.' };
  }
  if (existing.userId !== session.user.id) {
    return { ok: false, code: 'FORBIDDEN', error: 'You cannot modify this movement.' };
  }

  const isCurrentlyCanceled = existing.additionalStatus.includes('canceled');
  const nextStatuses = isCurrentlyCanceled
    ? existing.additionalStatus.filter((s) => s !== 'canceled')
    : Array.from(new Set([...existing.additionalStatus, 'canceled' as const]));

  await db
    .update(crossBorderMovement)
    .set({ additionalStatus: nextStatuses })
    .where(and(eq(crossBorderMovement.id, id), eq(crossBorderMovement.userId, session.user.id)));

  revalidateMovementPaths();

  return { ok: true, data: { id, canceled: !isCurrentlyCanceled } };
}

export async function deleteCrossBorderMovement(id: string): Promise<ActionResult<{ id: string }>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Please sign in with your passkey first.' };
  }

  if (!isUuid(id)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid movement identifier.' };
  }

  const [existing] = await db
    .select({ id: crossBorderMovement.id, userId: crossBorderMovement.userId })
    .from(crossBorderMovement)
    .where(eq(crossBorderMovement.id, id))
    .limit(1);

  if (!existing) {
    return { ok: false, code: 'NOT_FOUND', error: 'Movement not found.' };
  }
  if (existing.userId !== session.user.id) {
    return { ok: false, code: 'FORBIDDEN', error: 'You cannot delete this movement.' };
  }

  await db
    .delete(crossBorderMovement)
    .where(and(eq(crossBorderMovement.id, id), eq(crossBorderMovement.userId, session.user.id)));

  revalidateMovementPaths();

  return { ok: true, data: { id } };
}
