import { McpServer } from '@modelcontextprotocol/server'
import { KalturaClient } from '@kaltura/commons-utils'
import { z } from 'zod'

export function registerMediaTools(server: McpServer, ks: string, publicApiClient: KalturaClient): void {
  server.registerTool(
    'media-get',
    {
      title: 'media-get',
      description: 'retrieve a single media entry by its unique ID',
      inputSchema: {
        entry_id: z
          .string()
          .min(1)
          .max(64)
          .regex(/^[A-Za-z0-9_-]+$/)
          .describe("The media entry's unique ID, exactly as returned by search_media."),
      },
      annotations: { title: 'Get media', readOnlyHint: true, openWorldHint: false },
    },
    async ({ entry_id }, extra) => {
      try {
        const result = await publicApiClient.execute('media', 'get', { ks: ks, entryId: entry_id })
        return { content: [{ type: 'text', text: JSON.stringify(result) }] }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error listing events: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
        }
      }
    },
  )
}
