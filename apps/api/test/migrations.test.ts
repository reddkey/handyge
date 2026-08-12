import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql'
import { Client } from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { runMigrations } from '../src/db/migrate'

/**
 * Runs against a real Postgres, not a mock.
 *
 * Everything checked here — that extensions load, that a constraint exists,
 * that a migration is idempotent — is a property of the database engine.
 * A mock would happily confirm all of it while the real thing fails.
 *
 * The image must match infra/docker-compose.yml: plain `postgres` has neither
 * postgis nor btree_gist, and the difference only shows up at migration time.
 */
const IMAGE = 'postgis/postgis:16-3.4'

describe('migrations on a real Postgres', () => {
  let container: StartedPostgreSqlContainer
  let client: Client
  let connectionString: string

  beforeAll(async () => {
    container = await new PostgreSqlContainer(IMAGE).start()
    connectionString = container.getConnectionUri()
    await runMigrations(connectionString)
    client = new Client({ connectionString })
    await client.connect()
  })

  afterAll(async () => {
    await client?.end()
    await container?.stop()
  })

  it('loads the extensions the domain depends on', async () => {
    const { rows } = await client.query<{ extname: string }>(
      `SELECT extname FROM pg_extension WHERE extname IN ('postgis', 'btree_gist')`,
    )
    const loaded = rows.map((row) => row.extname).sort()

    // btree_gist is the one that matters: without it an exclusion constraint
    // cannot combine `master_id WITH =` and `slot WITH &&`, and the key
    // invariant becomes unenforceable in the database.
    expect(loaded).toEqual(['btree_gist', 'postgis'])
  })

  it('records applied migrations and skips them on a second run', async () => {
    const secondRun = await runMigrations(connectionString)
    expect(secondRun).toEqual([])

    const { rows } = await client.query<{ filename: string }>(
      'SELECT filename FROM schema_migrations ORDER BY filename',
    )
    expect(rows.map((row) => row.filename)).toEqual([
      '0000_extensions.sql',
      '0001_skeleton_ping.sql',
    ])
  })

  it('creates skeleton_ping with created_at in UTC', async () => {
    await client.query(`INSERT INTO skeleton_ping (note) VALUES ('walking skeleton')`)

    const { rows } = await client.query<{ note: string; created_at: Date }>(
      'SELECT note, created_at FROM skeleton_ping',
    )

    expect(rows).toHaveLength(1)
    expect(rows[0]?.note).toBe('walking skeleton')

    // timestamptz, not timestamp: the column must carry a zone, otherwise
    // "all times are UTC in the database" is a convention nobody enforces.
    const { rows: columns } = await client.query<{ data_type: string }>(
      `SELECT data_type FROM information_schema.columns
       WHERE table_name = 'skeleton_ping' AND column_name = 'created_at'`,
    )
    expect(columns[0]?.data_type).toBe('timestamp with time zone')
  })
})
