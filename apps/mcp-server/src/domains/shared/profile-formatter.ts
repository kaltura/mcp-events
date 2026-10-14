import { ObjectFormatter } from './object-formatter'
import { ObjectProfile } from './object-profile'

// Strings less than 20% over their limit are returned whole; a marker would cost more than it saves.
const TRUNCATION_SLACK = 1.2
// Only back up to a word boundary if it keeps at least this share of the limit.
const MIN_WORD_BREAK_RATIO = 0.8

/**
 * Applies an ObjectProfile to a full object: drops the fields the profile
 * excludes, clamps string fields that exceed the profile's maxLength, and
 * renames the remaining ones to their human-readable labels.
 */
export class ProfileFormatter implements ObjectFormatter {
  constructor(protected readonly profile: ObjectProfile) {}

  getProfile(): ObjectProfile {
    return this.profile
  }

  format(obj: Record<string, unknown>): Record<string, unknown> {
    const keep = this.profile.mode === 'include'
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([key]) => this.profile.fields.has(key) === keep)
        .map(([key, value]) => [this.profile.labels[key] ?? key, this.clamp(key, value)]),
    )
  }

  private clamp(field: string, value: unknown): unknown {
    const max = this.profile.maxLength[field]
    if (max === undefined || typeof value !== 'string') return value
    return truncate(value, max)
  }
}

function truncate(text: string, max: number): string {
  if (text.length <= max * TRUNCATION_SLACK) return text

  let end = max
  const lastCode = text.charCodeAt(end - 1)
  if (lastCode >= 0xd800 && lastCode <= 0xdbff) end -= 1 // don't split a surrogate pair

  let cut = end
  if (!/\s/.test(text.charAt(end))) {
    const lastBreak = text.slice(0, end).search(/\s\S*$/)
    if (lastBreak >= end * MIN_WORD_BREAK_RATIO) cut = lastBreak
  }

  return `${text.slice(0, cut).trimEnd()}… [truncated; ${text.length.toLocaleString('en-US')} chars total]`
}
