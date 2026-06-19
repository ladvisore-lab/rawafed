/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Define the 'users' table linking with Firebase Auth
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  role: text('role').default('lawyer'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'cases' table
export const cases = pgTable('cases', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  title: text('title').notNull(),
  clientName: text('client_name').notNull(),
  opponentName: text('opponent_name').notNull(),
  status: text('status').notNull(), // e.g., 'active', 'closed'
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'documents' table
export const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define relationships
export const usersRelations = relations(users, ({ many }) => ({
  cases: many(cases),
  documents: many(documents),
}));

export const casesRelations = relations(cases, ({ one }) => ({
  author: one(users, {
    fields: [cases.userId],
    references: [users.id],
  }),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  author: one(users, {
    fields: [documents.userId],
    references: [users.id],
  }),
}));
