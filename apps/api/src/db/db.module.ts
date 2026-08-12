import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

import { requireEnv } from '../env'
import * as schema from './schema'

export const PG_POOL = Symbol('PG_POOL')
export const DB = Symbol('DB')

export type Database = NodePgDatabase<typeof schema>

@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      useFactory: (): Pool => new Pool({ connectionString: requireEnv('DATABASE_URL') }),
    },
    {
      provide: DB,
      inject: [PG_POOL],
      useFactory: (pool: Pool): Database => drizzle(pool, { schema }),
    },
  ],
  exports: [PG_POOL, DB],
})
export class DbModule implements OnApplicationShutdown {
  // The provider token is a symbol, so the type alone cannot resolve it.
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  // Without this the process hangs on shutdown holding open connections.
  async onApplicationShutdown(): Promise<void> {
    await this.pool.end()
  }
}
