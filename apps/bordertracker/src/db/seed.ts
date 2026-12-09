import { Pool } from '@neondatabase/serverless';
import { isNull, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/neon-serverless';
import * as schema from './schema';
import { getAllIsoRegions, PREDEFINED_CHECKPOINTS } from '../lib/domain/regions';

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not configured.');
  }

  const pool = new Pool({ connectionString });
  const db = drizzle(pool, { schema });

  try {
    const isoRegions = getAllIsoRegions();
    await db
      .insert(schema.region)
      .values(isoRegions)
      .onConflictDoUpdate({
        target: schema.region.name,
        set: {
          isoCode: sql`excluded.iso_code`,
          icon: sql`excluded.icon`,
        },
      });

    const allRegions = await db
      .select({ id: schema.region.id, isoCode: schema.region.isoCode })
      .from(schema.region);
    const regionIdByIso = new Map(allRegions.map((r) => [r.isoCode, r.id]));

    const existingPredefined = await db
      .select({ regionId: schema.borderCheckpoint.regionId, name: schema.borderCheckpoint.name })
      .from(schema.borderCheckpoint)
      .where(isNull(schema.borderCheckpoint.userId));

    const existingKeys = new Set(existingPredefined.map((c) => `${c.regionId}:${c.name}`));

    const checkpointsToInsert = PREDEFINED_CHECKPOINTS.map((cp) => {
      const regionId = regionIdByIso.get(cp.isoCode);
      if (!regionId) return null;
      if (existingKeys.has(`${regionId}:${cp.name}`)) return null;
      return {
        name: cp.name,
        regionId,
        userId: null,
      };
    }).filter((row): row is { name: string; regionId: string; userId: null } => row !== null);

    if (checkpointsToInsert.length > 0) {
      await db.insert(schema.borderCheckpoint).values(checkpointsToInsert).onConflictDoNothing();
    }

    console.log(
      `Seeded ${isoRegions.length} regions and inserted ${checkpointsToInsert.length} predefined checkpoints.`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
