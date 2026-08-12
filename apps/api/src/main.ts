import 'reflect-metadata'

import { NestFactory } from '@nestjs/core'

import { AppModule } from './app.module'
import { optionalEnv } from './env'

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule)

  // Required for OnApplicationShutdown to fire — without it the pool is never
  // closed and the process hangs on SIGTERM.
  app.enableShutdownHooks()

  const port = Number(optionalEnv('PORT', '3000'))
  await app.listen(port)
  console.log(`API listening on http://localhost:${port}`)
}

void bootstrap()
