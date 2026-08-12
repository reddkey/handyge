import { Controller, Get, Inject } from '@nestjs/common'
import { sql } from 'drizzle-orm'

import { DB, type Database } from '../db/db.module'

type HealthResponse = {
  status: 'ok'
  db: 'up'
  dbLatencyMs: number
}

@Controller('health')
export class HealthController {
  constructor(@Inject(DB) private readonly db: Database) {}

  /**
   * Liveness plus a real round trip to Postgres.
   *
   * A health check that does not touch its dependencies reports "ok" while the
   * database is unreachable, which is worse than having no health check.
   */
  @Get()
  async check(): Promise<HealthResponse> {
    const startedAt = Date.now()
    await this.db.execute(sql`SELECT 1`)
    return {
      status: 'ok',
      db: 'up',
      dbLatencyMs: Date.now() - startedAt,
    }
  }
}
