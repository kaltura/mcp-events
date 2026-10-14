import { McpServer } from '@modelcontextprotocol/server'
import { KalturaClient } from '@kaltura/commons-utils'
import { z } from 'zod'
import { config } from '../../config/config'
import { ObjectProfile } from '../shared/object-profile'
import { EntryFormatter } from './entry-formatter'

const entryProfile = new ObjectProfile({
  mode: 'include',
  fields: [
    'id',
    'name',
    'description',
    'tags',
    'categories',
    'type',
    'mediaType',
    'status',
    'duration',
    'createdAt',
    'updatedAt',
    'userId',
    'thumbnailUrl',
    'downloadUrl',
    'plays',
    'views',
  ],
  labels: {
    id: 'Entry ID',
    name: 'Name',
    description: 'Description',
    tags: 'Tags',
    categories: 'Categories',
    type: 'Entry Type',
    mediaType: 'Media Type',
    status: 'Status',
    duration: 'Duration (seconds)',
    createdAt: 'Creation Date',
    updatedAt: 'Last Updated',
    userId: 'Entry Owner',
    thumbnailUrl: 'Thumbnail URL',
    downloadUrl: 'Download URL',
    plays: 'Plays',
    views: 'Views',
  },
  maxLength: {
    name: config.output.maxLengthShortForm,
    description: config.output.maxLengthLongForm,
  },
})
const entryFormatter = new EntryFormatter(entryProfile)

export function registerMediaTools(server: McpServer, ks: string, publicApiClient: KalturaClient): void {
  server.registerTool(
    'media-get',
    {
      title: 'media-get',
      description: 'Retrieve a single media entry by its unique ID',
      inputSchema: {
        entry_id: z
          .string()
          .min(1)
          .max(10)
          .regex(/^[A-Za-z0-9_-]+$/)
          .describe("The media entry's unique ID, exactly as returned by search_media."),
        verbose: z
          .boolean()
          .optional()
          .describe('When true, return the full raw entry object instead of the trimmed, labeled summary.'),
      },
      annotations: { title: 'Get media', readOnlyHint: true, openWorldHint: false },
    },
    async ({ entry_id, verbose }, extra) => {
      try {
        const result = await publicApiClient.execute<Record<string, unknown>>('media', 'get', {
          ks: ks,
          entryId: entry_id,
        })
        const output = verbose ? result : entryFormatter.format(result)
        return { content: [{ type: 'text', text: JSON.stringify(output) }] }
      } catch (error) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Error retrieving entry: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
        }
      }
    },
  )
}
