import assert from 'node:assert'

const Envs = Object.freeze({
  NVP: {
    publicApi: 'https://events-api.nvp1.ovp.kaltura.com/api/v1',
  },
  EU: {
    publicApi: 'https://events-api.irp2.ovp.kaltura.com/api/v1',
  },
  DE: {
    publicApi: 'https://events-api.frp2.ovp.kaltura.com/api/v1',
  },
  _CUSTOM: {
    publicApi: process.env.KALTURA_PUBLIC_API,
  },
})

// IF one of the custom env vars is not set, we fallback to defaults
const isCustom = process.env.KALTURA_PUBLIC_API
const env = isCustom ? '_CUSTOM' : process.env.KALTURA_ENV || 'NVP'
assert(env in Envs, `Invalid ENV value: ${env}`)

// Unset (or empty) falls back to the default; a set-but-invalid value fails fast at startup.
function positiveIntFromEnv(name: string, fallback: number): number {
  const raw = process.env[name]
  if (raw === undefined || raw.trim() === '') return fallback
  const value = Number(raw)
  assert(Number.isInteger(value) && value >= 1, `Invalid ${name}: "${raw}" must be a positive integer`)
  return value
}

export const config = {
  output: {
    maxLengthLongForm: positiveIntFromEnv('KALTURA_MAX_LENGTH_LONG_FORM', 10),
    maxLengthShortForm: positiveIntFromEnv('KALTURA_MAX_LENGTH_SHORT_FORM', 200),
  },
  kaltura: {
    urls: Envs[env as keyof typeof Envs],
    ks: process.env.KALTURA_KS,
    api_endpoint: process.env.KALTURA_API_URL,
  },
  server: {
    port: process.env.KALTURA_MCP_SERVER_PORT ?? 3000,
    name: 'Kaltura Events Server',
    version: '1.0.0',
  },
  auth: {
    gatewayUrl: process.env._AUTH_GATEWAY_URL ?? 'https://auth-gateway.kaltura.com',
    serverUrl: process.env._MCP_SERVER_URL ? process.env._MCP_SERVER_URL + '/mcp' : undefined,
    // Include verbose cause/detail in JWT rejection responses & logs. Defaults to off
    // (this detail is attacker-influenceable pre-verification and goes to the client
    // response, not just logs); set _AUTH_DEBUG=1 or =true to enable for diagnosing
    // OAuth issues.
    debug: !!['1', 'true'].includes((process.env._AUTH_DEBUG ?? '').toLowerCase()),
  },
}
