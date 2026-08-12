/**
 * Environment access with fail-fast semantics.
 *
 * A missing variable must kill the process at startup, not surface as a
 * confusing runtime error on the first request that happens to need it.
 */
export function requireEnv(name: string): string {
  const value = process.env[name]
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

export function optionalEnv(name: string, fallback: string): string {
  const value = process.env[name]
  return value === undefined || value === '' ? fallback : value
}
