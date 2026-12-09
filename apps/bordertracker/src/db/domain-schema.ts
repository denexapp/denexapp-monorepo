import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { user } from './auth-schema';

export const movementTypeEnum = pgEnum('movement_type', ['arrival', 'departure']);

export const transportModeEnum = pgEnum('transport_mode', [
  'car',
  'train',
  'bus',
  'plane',
  'ferry',
  'walking',
]);

export const movementAdditionalStatusEnum = pgEnum('movement_additional_status', [
  'transfer',
  'transit_without_visa',
  'canceled',
]);

export const region = pgTable('region', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull().unique(),
  isoCode: text('iso_code').notNull().unique(),
  icon: text('icon'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const borderCheckpoint = pgTable(
  'border_checkpoint',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    regionId: uuid('region_id')
      .notNull()
      .references(() => region.id, { onDelete: 'restrict' }),
    userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('border_checkpoint_region_idx').on(table.regionId),
    index('border_checkpoint_user_idx').on(table.userId),
    uniqueIndex('border_checkpoint_predefined_region_name_uq')
      .on(table.regionId, table.name)
      .where(sql`${table.userId} IS NULL`),
    uniqueIndex('border_checkpoint_user_region_name_uq')
      .on(table.userId, table.regionId, table.name)
      .where(sql`${table.userId} IS NOT NULL`),
  ],
);

export const document = pgTable(
  'document',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    number: text('number'),
    issueDate: date('issue_date', { mode: 'string' }),
    expiryDate: date('expiry_date', { mode: 'string' }),
    regionId: uuid('region_id').references(() => region.id, { onDelete: 'restrict' }),
    mainDocumentId: uuid('main_document_id').references((): AnyPgColumn => document.id, {
      onDelete: 'set null',
    }),
    mainDocumentPage: integer('main_document_page'),
    scans: text('scans')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('document_user_idx').on(table.userId),
    index('document_region_idx').on(table.regionId),
    index('document_main_idx').on(table.mainDocumentId),
  ],
);

export const crossBorderMovement = pgTable(
  'cross_border_movement',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    number: integer('number').notNull(),
    name: text('name').notNull(),
    date: timestamp('date', { withTimezone: true }).notNull(),
    isDatetime: boolean('is_datetime').notNull().default(false),
    type: movementTypeEnum('type').notNull(),
    way: transportModeEnum('way'),
    additionalStatus: movementAdditionalStatusEnum('additional_status')
      .array()
      .notNull()
      .default(sql`'{}'::movement_additional_status[]`),
    stampPage: integer('stamp_page'),
    regionId: uuid('region_id').references(() => region.id, { onDelete: 'restrict' }),
    borderCheckpointId: uuid('border_checkpoint_id').references(() => borderCheckpoint.id, {
      onDelete: 'set null',
    }),
    proofOfCrossingDocumentId: uuid('proof_of_crossing_document_id').references(() => document.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex('cross_border_movement_user_number_uq').on(table.userId, table.number),
    index('cross_border_movement_user_date_idx').on(table.userId, table.date),
    index('cross_border_movement_region_idx').on(table.regionId),
    index('cross_border_movement_checkpoint_idx').on(table.borderCheckpointId),
  ],
);

export const crossBorderMovementDocument = pgTable(
  'cross_border_movement_document',
  {
    movementId: uuid('movement_id')
      .notNull()
      .references(() => crossBorderMovement.id, { onDelete: 'cascade' }),
    documentId: uuid('document_id')
      .notNull()
      .references(() => document.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({ columns: [table.movementId, table.documentId] }),
    index('cbm_document_doc_idx').on(table.documentId),
  ],
);

export const regionRelations = relations(region, ({ many }) => ({
  checkpoints: many(borderCheckpoint),
  movements: many(crossBorderMovement),
  documents: many(document),
}));

export const borderCheckpointRelations = relations(borderCheckpoint, ({ one, many }) => ({
  region: one(region, {
    fields: [borderCheckpoint.regionId],
    references: [region.id],
  }),
  user: one(user, {
    fields: [borderCheckpoint.userId],
    references: [user.id],
  }),
  movements: many(crossBorderMovement),
}));

export const documentRelations = relations(document, ({ one, many }) => ({
  user: one(user, {
    fields: [document.userId],
    references: [user.id],
  }),
  region: one(region, {
    fields: [document.regionId],
    references: [region.id],
  }),
  mainDocument: one(document, {
    fields: [document.mainDocumentId],
    references: [document.id],
    relationName: 'documentHierarchy',
  }),
  childDocuments: many(document, { relationName: 'documentHierarchy' }),
  proofForMovements: many(crossBorderMovement),
  movementLinks: many(crossBorderMovementDocument),
}));

export const crossBorderMovementRelations = relations(crossBorderMovement, ({ one, many }) => ({
  user: one(user, {
    fields: [crossBorderMovement.userId],
    references: [user.id],
  }),
  region: one(region, {
    fields: [crossBorderMovement.regionId],
    references: [region.id],
  }),
  borderCheckpoint: one(borderCheckpoint, {
    fields: [crossBorderMovement.borderCheckpointId],
    references: [borderCheckpoint.id],
  }),
  proofOfCrossingDocument: one(document, {
    fields: [crossBorderMovement.proofOfCrossingDocumentId],
    references: [document.id],
  }),
  documentLinks: many(crossBorderMovementDocument),
}));

export const crossBorderMovementDocumentRelations = relations(
  crossBorderMovementDocument,
  ({ one }) => ({
    movement: one(crossBorderMovement, {
      fields: [crossBorderMovementDocument.movementId],
      references: [crossBorderMovement.id],
    }),
    document: one(document, {
      fields: [crossBorderMovementDocument.documentId],
      references: [document.id],
    }),
  }),
);
