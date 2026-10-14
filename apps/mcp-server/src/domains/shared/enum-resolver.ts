const SCHEMA_PATH = 'api_v3/api_schema.php'
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000
const RETRY_AFTER_FAILURE_MS = 60 * 1000
const FETCH_TIMEOUT_MS = 15_000

type EnumMap = ReadonlyMap<string, ReadonlyMap<string, string>>

function parseEnums(xml: string): EnumMap {
  const enums = new Map<string, Map<string, string>>()
  for (const [, enumName, body] of xml.matchAll(/<enum name="([^"]+)"[^>]*>([\s\S]*?)<\/enum>/g)) {
    const constants = new Map<string, string>()
    for (const [, constName, value] of body.matchAll(/<const name="([^"]+)" value="([^"]*)"/g)) {
      constants.set(value, constName)
    }
    enums.set(enumName, constants)
  }
  return enums
}

function humanize(constName: string): string {
  return constName
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/**
 * Resolves Kaltura enum values (e.g. KalturaEntryStatus "2") to human-readable
 * labels ("Ready"). Definitions are read from the API's own schema on first use
 * and refreshed after the TTL, so nothing is hardcoded or exposed in tool definitions.
 * If the schema can't be loaded, resolve() returns undefined and callers keep the raw value.
 */
export class EnumResolver {
  private enums: EnumMap | null = null
  private loadedAt = 0
  private failedAt = 0
  private inflight: Promise<void> | null = null

  constructor(
    private readonly apiEndpoint: string | undefined,
    private readonly ttlMs = DEFAULT_TTL_MS,
  ) {}

  async resolve(enumName: string, value: unknown): Promise<string | undefined> {
    await this.ensureLoaded()
    const constName = this.enums?.get(enumName)?.get(String(value))
    return constName === undefined ? undefined : humanize(constName)
  }

  private ensureLoaded(): Promise<void> {
    const now = Date.now()
    if (this.enums && now - this.loadedAt < this.ttlMs) return Promise.resolve()
    if (!this.apiEndpoint || now - this.failedAt < RETRY_AFTER_FAILURE_MS) return Promise.resolve()
    this.inflight ??= this.load().finally(() => {
      this.inflight = null
    })
    return this.inflight
  }

  private async load(): Promise<void> {
    try {
      const response = await fetch(`${this.apiEndpoint}/${SCHEMA_PATH}`, {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      })
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
      this.enums = parseEnums(await response.text())
      this.loadedAt = Date.now()
    } catch (error) {
      this.failedAt = Date.now()
      console.error('Failed to load Kaltura enum schema:', error)
    }
  }
}
