import { ObjectProfile } from './object-profile'

export interface ObjectFormatter<TIn extends Record<string, unknown> = Record<string, unknown>> {
  getProfile(): ObjectProfile
  format(obj: TIn): Record<string, unknown>
}
