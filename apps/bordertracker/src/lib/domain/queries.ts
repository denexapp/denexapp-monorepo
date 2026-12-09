import { asc, desc, eq, isNull, or } from 'drizzle-orm';
import { db } from '@/db';
import {
  borderCheckpoint,
  crossBorderMovement,
  crossBorderMovementDocument,
  document,
  region,
} from '@/db/domain-schema';
import { computeMovementDefaults } from './heuristics';
import type {
  BorderCheckpointDto,
  CrossBorderMovementDto,
  DocumentDto,
  MovementDefaults,
  RegionDto,
} from './types';

export async function getRegions(): Promise<RegionDto[]> {
  return db
    .select({
      id: region.id,
      name: region.name,
      isoCode: region.isoCode,
      icon: region.icon,
    })
    .from(region)
    .orderBy(asc(region.name));
}

export async function getAvailableCheckpoints(userId: string): Promise<BorderCheckpointDto[]> {
  return db
    .select({
      id: borderCheckpoint.id,
      name: borderCheckpoint.name,
      regionId: borderCheckpoint.regionId,
      userId: borderCheckpoint.userId,
    })
    .from(borderCheckpoint)
    .where(or(isNull(borderCheckpoint.userId), eq(borderCheckpoint.userId, userId)))
    .orderBy(asc(borderCheckpoint.name));
}

export async function getUserDocuments(userId: string): Promise<DocumentDto[]> {
  return db
    .select({
      id: document.id,
      name: document.name,
      number: document.number,
      issueDate: document.issueDate,
      expiryDate: document.expiryDate,
      regionId: document.regionId,
      mainDocumentId: document.mainDocumentId,
      mainDocumentPage: document.mainDocumentPage,
      scans: document.scans,
    })
    .from(document)
    .where(eq(document.userId, userId))
    .orderBy(asc(document.name));
}

export async function getUserMovements(userId: string): Promise<CrossBorderMovementDto[]> {
  const rows = await db
    .select()
    .from(crossBorderMovement)
    .where(eq(crossBorderMovement.userId, userId))
    .orderBy(desc(crossBorderMovement.number), desc(crossBorderMovement.date));

  if (rows.length === 0) return [];

  const links = await db
    .select({
      movementId: crossBorderMovementDocument.movementId,
      documentId: crossBorderMovementDocument.documentId,
    })
    .from(crossBorderMovementDocument)
    .innerJoin(
      crossBorderMovement,
      eq(crossBorderMovement.id, crossBorderMovementDocument.movementId),
    )
    .where(eq(crossBorderMovement.userId, userId));

  const docsByMovement = new Map<string, string[]>();
  for (const link of links) {
    const existing = docsByMovement.get(link.movementId);
    if (existing) {
      existing.push(link.documentId);
    } else {
      docsByMovement.set(link.movementId, [link.documentId]);
    }
  }

  return rows.map((row) => ({
    id: row.id,
    number: row.number,
    name: row.name,
    date: row.date.toISOString(),
    isDatetime: row.isDatetime,
    type: row.type,
    way: row.way,
    additionalStatus: row.additionalStatus,
    stampPage: row.stampPage,
    regionId: row.regionId,
    borderCheckpointId: row.borderCheckpointId,
    proofOfCrossingDocumentId: row.proofOfCrossingDocumentId,
    documentIds: docsByMovement.get(row.id) ?? [],
  }));
}

export function getMovementDefaultsForUser(
  movements: ReadonlyArray<CrossBorderMovementDto>,
  regions: ReadonlyArray<RegionDto>,
  requestHeaders: Headers,
): MovementDefaults {
  const maxNumber = movements.reduce((max, m) => Math.max(max, m.number), 0);
  const lastMovement =
    movements.find((m) => !m.additionalStatus.includes('canceled')) ?? movements[0] ?? null;

  return computeMovementDefaults({
    lastMovement,
    nextNumber: maxNumber + 1,
    regions,
    requestHeaders,
  });
}
