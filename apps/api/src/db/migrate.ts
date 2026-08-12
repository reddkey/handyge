import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Client } from 'pg'

import { requireEnv } from '../env'

const MIGRATIONS_DIR = join(__dirname, '../../drizzle')

/**
 * Forward-only migration runner.
 *
 * Deliberately hand-written and dependency-free, because the rules of this
 * project are stricter than what a generic tool gives us:
 *
 *   - forward only, no down migrations and no `push` mode that diffs a schema
 *     against a live database;
 *   - plain SQL files, so a reviewer reads exactly what will run;
 *   - one transaction per file, so a failure leaves no half-applied migration.
 *
 * Applied files are recorded by name. Renaming an applied migration makes it
 * run twice — treat migration filenames as immutable once merged.
 */
export async function runMigrations(connectionString: string): Promise<string[]> {
  const client = new Client({ connectionString })
  await client.connect()

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename   text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )
    `)

    const files = (await readdir(MIGRATIONS_DIR))
      .filter((name) => name.endsWith('.sql'))
      .sort()

    const { rows } = await client.query<{ filename: string }>(
      'SELECT filename FROM schema_migrations',
    )
    const applied = new Set(rows.map((row) => row.filename))

    const executed: string[] = []
    for (const file of files) {
      if (applied.has(file)) continue

      const sql = await readFile(join(MIGRATIONS_DIR, file), 'utf8')
      await client.query('BEGIN')
      try {
        await client.query(sql)
        await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file])
        await client.query('COMMIT')
      } catch (error) {
        await client.query('ROLLBACK')
        throw new Error(`Migration failed and was rolled back: ${file}`, { cause: error })
      }
      executed.push(file)
    }

    return executed
  } finally {
    await client.end()
  }
}

if (require.main === module) {
  runMigrations(requireEnv('DATABASE_URL'))
    .then((executed) => {
      if (executed.length === 0) {
        console.log('No pending migrations.')
        return
      }
      console.log(`Applied ${executed.length} migration(s):`)
      for (const file of executed) console.log(`  ${file}`)
    })
    .catch((error: unknown) => {
      console.error(error)
      process.exit(1)
    })
}
