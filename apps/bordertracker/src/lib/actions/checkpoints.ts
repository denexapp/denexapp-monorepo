'use server';

import { and, eq, isNull, or } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { db } from '@/db';
import { borderCheckpoint, crossBorderMovement, region } from '@/db/domain-schema';
import { auth } from '@/lib/auth';
import type { ActionResult, BorderCheckpointDto } from '@/lib/domain/types';

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function revalidateCheckpointPaths() {
  revalidatePath('/account');
  revalidatePath('/movements');
  revalidatePath('/dashboard');
}

export async function createBorderCheckpoint(input: {
  name: string;
  regionId: string;
}): Promise<ActionResult<BorderCheckpointDto>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Please sign in with your passkey first.' };
  }

  const name = input.name.trim();
  const regionId = input.regionId.trim();

  if (!name) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Checkpoint name is required.' };
  }
  if (!isUuid(regionId)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Please select a valid region.' };
  }

  const [foundRegion] = await db
    .select({ id: region.id })
    .from(region)
    .where(eq(region.id, regionId))
    .limit(1);

  if (!foundRegion) {
    return { ok: false, code: 'NOT_FOUND', error: 'Selected region does not exist.' };
  }

  const existingInRegion = await db
    .select({ id: borderCheckpoint.id, name: borderCheckpoint.name })
    .from(borderCheckpoint)
    .where(
      and(
        eq(borderCheckpoint.regionId, regionId),
        or(isNull(borderCheckpoint.userId), eq(borderCheckpoint.userId, session.user.id)),
      ),
    );

  if (existingInRegion.some((cp) => cp.name.toLowerCase() === name.toLowerCase())) {
    return {
      ok: false,
      code: 'CONFLICT',
      error: 'A checkpoint with this name already exists in the selected region.',
    };
  }

  const [created] = await db
    .insert(borderCheckpoint)
    .values({
      name,
      regionId,
      userId: session.user.id,
    })
    .returning();

  revalidateCheckpointPaths();

  return {
    ok: true,
    data: {
      id: created.id,
      name: created.name,
      regionId: created.regionId,
      userId: created.userId,
    },
  };
}

export async function updateBorderCheckpoint(
  id: string,
  input: { name: string; regionId: string },
): Promise<ActionResult<BorderCheckpointDto>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Please sign in with your passkey first.' };
  }

  if (!isUuid(id)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid checkpoint identifier.' };
  }

  const name = input.name.trim();
  const regionId = input.regionId.trim();
  if (!name) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Checkpoint name is required.' };
  }
  if (!isUuid(regionId)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Please select a valid region.' };
  }

  const [existing] = await db
    .select()
    .from(borderCheckpoint)
    .where(eq(borderCheckpoint.id, id))
    .limit(1);

  if (!existing) {
    return { ok: false, code: 'NOT_FOUND', error: 'Checkpoint not found.' };
  }
  if (existing.userId === null || existing.userId !== session.user.id) {
    return {
      ok: false,
      code: 'FORBIDDEN',
      error: 'Only your own custom checkpoints can be modified.',
    };
  }

  const [foundRegion] = await db
    .select({ id: region.id })
    .from(region)
    .where(eq(region.id, regionId))
    .limit(1);
  if (!foundRegion) {
    return { ok: false, code: 'NOT_FOUND', error: 'Selected region does not exist.' };
  }

  if (existing.regionId !== regionId) {
    const referencingMovements = await db
      .select({ regionId: crossBorderMovement.regionId })
      .from(crossBorderMovement)
      .where(eq(crossBorderMovement.borderCheckpointId, id));

    if (referencingMovements.some((m) => m.regionId !== null && m.regionId !== regionId)) {
      return {
        ok: false,
        code: 'CONFLICT',
        error:
          'Cannot change region while existing movements reference this checkpoint under another region.',
      };
    }
  }

  const existingInRegion = await db
    .select({ id: borderCheckpoint.id, name: borderCheckpoint.name })
    .from(borderCheckpoint)
    .where(
      and(
        eq(borderCheckpoint.regionId, regionId),
        or(isNull(borderCheckpoint.userId), eq(borderCheckpoint.userId, session.user.id)),
      ),
    );

  if (existingInRegion.some((cp) => cp.id !== id && cp.name.toLowerCase() === name.toLowerCase())) {
    return {
      ok: false,
      code: 'CONFLICT',
      error: 'A checkpoint with this name already exists in the selected region.',
    };
  }

  const [updated] = await db
    .update(borderCheckpoint)
    .set({ name, regionId })
    .where(and(eq(borderCheckpoint.id, id), eq(borderCheckpoint.userId, session.user.id)))
    .returning();

  revalidateCheckpointPaths();

  return {
    ok: true,
    data: {
      id: updated.id,
      name: updated.name,
      regionId: updated.regionId,
      userId: updated.userId,
    },
  };
}

export async function deleteBorderCheckpoint(id: string): Promise<ActionResult<{ id: string }>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Please sign in with your passkey first.' };
  }

  if (!isUuid(id)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid checkpoint identifier.' };
  }

  const [existing] = await db
    .select({ id: borderCheckpoint.id, userId: borderCheckpoint.userId })
    .from(borderCheckpoint)
    .where(eq(borderCheckpoint.id, id))
    .limit(1);

  if (!existing) {
    return { ok: false, code: 'NOT_FOUND', error: 'Checkpoint not found.' };
  }
  if (existing.userId === null || existing.userId !== session.user.id) {
    return {
      ok: false,
      code: 'FORBIDDEN',
      error: 'Only your own custom checkpoints can be deleted.',
    };
  }

  await db
    .delete(borderCheckpoint)
    .where(and(eq(borderCheckpoint.id, id), eq(borderCheckpoint.userId, session.user.id)));

  revalidateCheckpointPaths();

  return { ok: true, data: { id } };
}
