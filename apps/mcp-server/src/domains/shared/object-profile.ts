export type ObjectProfileMode = 'include' | 'exclude'

export interface ObjectProfileOptions {
  mode: ObjectProfileMode
  fields: readonly string[]
  labels?: Readonly<Record<string, string>>
  maxLength?: Readonly<Record<string, number>>
}

/**
 * Describes which object fields are returned (include = whitelist, exclude = blacklist),
 * the human-readable label for each field, and the max length of string fields.
 * maxLength is keyed by the original field name, not the label.
 */
export class ObjectProfile {
  readonly mode: ObjectProfileMode
  readonly fields: ReadonlySet<string>
  readonly labels: Readonly<Record<string, string>>
  readonly maxLength: Readonly<Record<string, number>>

  constructor(options: ObjectProfileOptions) {
    this.mode = options.mode
    this.fields = new Set(options.fields)
    this.labels = options.labels ?? {}
    this.maxLength = options.maxLength ?? {}

    for (const [field, max] of Object.entries(this.maxLength)) {
      if (!Number.isInteger(max) || max < 1) {
        throw new Error(`ObjectProfile maxLength for "${field}" must be a positive integer, got ${max}`)
      }
    }
  }
}
