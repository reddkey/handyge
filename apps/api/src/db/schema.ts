import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

/**
 * Throwaway entity for the walking skeleton.
 *
 * It exists only to prove that migrations apply, the ORM talks to Postgres and
 * the test container behaves like the real database. It carries no domain
 * meaning and gets dropped once the real schema lands — the domain model is
 * still blocked on docs/product/open-questions.md.
 */
export const skeletonPing = pgTable('skeleton_ping', {
  id: serial('id').primaryKey(),
  note: text('note').notNull(),
  // timestamptz everywhere: the database stores UTC, business rules convert to
  // Asia/Tbilisi at the boundary.
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
