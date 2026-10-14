import { ProfileFormatter } from '../shared/profile-formatter'

// KalturaEntryStatus
const ENTRY_STATUS: Readonly<Record<string, string>> = {
  '-2': 'Error Importing',
  '-1': 'Error Converting',
  '0': 'Importing',
  'virusScan.Infected': 'Infected',
  'virusScan.ScanFailure': 'Virus Scan Failed',
  '1': 'Pre-converting',
  '2': 'Ready',
  '3': 'Deleted',
  '4': 'Pending',
  '5': 'Awaiting Moderation',
  '6': 'Blocked',
  '7': 'No Content',
}

// KalturaMediaType
const MEDIA_TYPE: Readonly<Record<string, string>> = {
  '1': 'Video',
  '2': 'Image',
  '5': 'Audio',
  '201': 'Live Stream (Flash)',
  '202': 'Live Stream (Windows Media)',
  '203': 'Live Stream (Real Media)',
  '204': 'Live Stream (QuickTime)',
}

// KalturaEntryType
const ENTRY_TYPE: Readonly<Record<string, string>> = {
  'externalMedia.externalMedia': 'External Media',
  'room.room': 'Room',
  '1': 'Media Clip',
  '5': 'Playlist',
  '6': 'Data',
  '10': 'Document',
}

const ENUM_FIELDS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  status: ENTRY_STATUS,
  mediaType: MEDIA_TYPE,
  type: ENTRY_TYPE,
}

/**
 * Formats a media entry: converts enum-controlled fields (status, mediaType, type) to
 * human-readable text, then applies the profile's field selection and labels.
 * Unrecognized enum values are passed through unchanged.
 */
export class EntryFormatter extends ProfileFormatter {
  override format(entry: Record<string, unknown>): Record<string, unknown> {
    const resolved = { ...entry }
    for (const [field, labels] of Object.entries(ENUM_FIELDS)) {
      if (field in entry) {
        resolved[field] = labels[String(entry[field])] ?? entry[field]
      }
    }
    return super.format(resolved)
  }
}
