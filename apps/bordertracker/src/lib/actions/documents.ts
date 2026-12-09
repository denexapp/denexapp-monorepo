'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { db } from '@/db';
import { document, region } from '@/db/domain-schema';
import { auth } from '@/lib/auth';
import type { ActionResult, DocumentDto } from '@/lib/domain/types';

export interface DocumentMutationInput {
  name: string;
  number: string | null;
  issueDate: string | null;
  expiryDate: string | null;
  regionId: string | null;
  mainDocumentId: string | null;
  mainDocumentPage: number | null;
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function revalidateDocumentPaths() {
  revalidatePath('/account');
  revalidatePath('/movements');
  revalidatePath('/dashboard');
}

async function validateDocumentInput(
  input: DocumentMutationInput,
  userId: string,
  selfId?: string,
): Promise<
  | {
      ok: true;
      data: {
        name: string;
        number: string | null;
        issueDate: string | null;
        expiryDate: string | null;
        regionId: string | null;
        mainDocumentId: string | null;
        mainDocumentPage: number | null;
      };
    }
  | { ok: false; code: 'VALIDATION_ERROR' | 'NOT_FOUND' | 'FORBIDDEN'; error: string }
> {
  const name = input.name.trim();
  if (!name) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Document title is required.' };
  }

  const number = input.number?.trim() || null;
  const issueDate = input.issueDate?.trim() || null;
  const expiryDate = input.expiryDate?.trim() || null;

  if (issueDate && expiryDate && expiryDate < issueDate) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Expiry date must be on or after the issue date.',
    };
  }

  const regionId = input.regionId?.trim() || null;
  if (regionId) {
    if (!isUuid(regionId)) {
      return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid issuing region.' };
    }
    const [foundRegion] = await db
      .select({ id: region.id })
      .from(region)
      .where(eq(region.id, regionId))
      .limit(1);
    if (!foundRegion) {
      return { ok: false, code: 'NOT_FOUND', error: 'Selected issuing region does not exist.' };
    }
  }

  const mainDocumentId = input.mainDocumentId?.trim() || null;
  const mainDocumentPage = input.mainDocumentPage;

  if (mainDocumentPage !== null && (!Number.isInteger(mainDocumentPage) || mainDocumentPage < 1)) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Main document page must be a positive integer.',
    };
  }

  if (mainDocumentPage !== null && !mainDocumentId) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Select a main document when specifying a page number.',
    };
  }

  if (mainDocumentId) {
    if (!isUuid(mainDocumentId)) {
      return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid main document identifier.' };
    }
    if (selfId && mainDocumentId === selfId) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'A document cannot reference itself as its main document.',
      };
    }

    const userDocs = await db
      .select({
        id: document.id,
        userId: document.userId,
        mainDocumentId: document.mainDocumentId,
      })
      .from(document)
      .where(eq(document.userId, userId));

    const docsById = new Map(userDocs.map((d) => [d.id, d]));
    const parentDoc = docsById.get(mainDocumentId);

    if (!parentDoc) {
      const [anyParent] = await db
        .select({ id: document.id })
        .from(document)
        .where(eq(document.id, mainDocumentId))
        .limit(1);
      if (anyParent) {
        return {
          ok: false,
          code: 'FORBIDDEN',
          error: 'Main document must belong to your account.',
        };
      }
      return { ok: false, code: 'NOT_FOUND', error: 'Selected main document does not exist.' };
    }

    if (selfId) {
      let cursor: string | null = mainDocumentId;
      const visited = new Set<string>([selfId]);
      while (cursor) {
        if (visited.has(cursor)) {
          return {
            ok: false,
            code: 'VALIDATION_ERROR',
            error: 'Main document selection creates a circular hierarchy.',
          };
        }
        visited.add(cursor);
        cursor = docsById.get(cursor)?.mainDocumentId ?? null;
      }
    }
  }

  return {
    ok: true,
    data: {
      name,
      number,
      issueDate,
      expiryDate,
      regionId,
      mainDocumentId,
      mainDocumentPage,
    },
  };
}

export async function createDocument(
  input: DocumentMutationInput,
): Promise<ActionResult<DocumentDto>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Please sign in with your passkey first.' };
  }

  const validated = await validateDocumentInput(input, session.user.id);
  if (!validated.ok) return validated;

  const payload = validated.data;

  const [created] = await db
    .insert(document)
    .values({
      userId: session.user.id,
      name: payload.name,
      number: payload.number,
      issueDate: payload.issueDate,
      expiryDate: payload.expiryDate,
      regionId: payload.regionId,
      mainDocumentId: payload.mainDocumentId,
      mainDocumentPage: payload.mainDocumentPage,
    })
    .returning();

  revalidateDocumentPaths();

  return {
    ok: true,
    data: {
      id: created.id,
      name: created.name,
      number: created.number,
      issueDate: created.issueDate,
      expiryDate: created.expiryDate,
      regionId: created.regionId,
      mainDocumentId: created.mainDocumentId,
      mainDocumentPage: created.mainDocumentPage,
      scans: created.scans,
    },
  };
}

export async function updateDocument(
  id: string,
  input: DocumentMutationInput,
): Promise<ActionResult<DocumentDto>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Please sign in with your passkey first.' };
  }

  if (!isUuid(id)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid document identifier.' };
  }

  const [existing] = await db
    .select({ id: document.id, userId: document.userId })
    .from(document)
    .where(eq(document.id, id))
    .limit(1);

  if (!existing) {
    return { ok: false, code: 'NOT_FOUND', error: 'Document not found.' };
  }
  if (existing.userId !== session.user.id) {
    return { ok: false, code: 'FORBIDDEN', error: 'You cannot modify this document.' };
  }

  const validated = await validateDocumentInput(input, session.user.id, id);
  if (!validated.ok) return validated;

  const payload = validated.data;

  const [updated] = await db
    .update(document)
    .set({
      name: payload.name,
      number: payload.number,
      issueDate: payload.issueDate,
      expiryDate: payload.expiryDate,
      regionId: payload.regionId,
      mainDocumentId: payload.mainDocumentId,
      mainDocumentPage: payload.mainDocumentPage,
    })
    .where(and(eq(document.id, id), eq(document.userId, session.user.id)))
    .returning();

  revalidateDocumentPaths();

  return {
    ok: true,
    data: {
      id: updated.id,
      name: updated.name,
      number: updated.number,
      issueDate: updated.issueDate,
      expiryDate: updated.expiryDate,
      regionId: updated.regionId,
      mainDocumentId: updated.mainDocumentId,
      mainDocumentPage: updated.mainDocumentPage,
      scans: updated.scans,
    },
  };
}

export async function deleteDocument(id: string): Promise<ActionResult<{ id: string }>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Please sign in with your passkey first.' };
  }

  if (!isUuid(id)) {
    return { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid document identifier.' };
  }

  const [existing] = await db
    .select({ id: document.id, userId: document.userId })
    .from(document)
    .where(eq(document.id, id))
    .limit(1);

  if (!existing) {
    return { ok: false, code: 'NOT_FOUND', error: 'Document not found.' };
  }
  if (existing.userId !== session.user.id) {
    return { ok: false, code: 'FORBIDDEN', error: 'You cannot delete this document.' };
  }

  await db.delete(document).where(and(eq(document.id, id), eq(document.userId, session.user.id)));

  revalidateDocumentPaths();

  return { ok: true, data: { id } };
}
