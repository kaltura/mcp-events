import { McpServer } from '@modelcontextprotocol/server'
import { ListMediaDto, UpdateMediaDto, DeleteMediaDto } from './schemas'
import { PublicApiClient } from '../../api/publicApiClient'
import { hasScopes } from '../../auth/scope-check'

/**
 * Register event media tools with the MCP server.
 * Only tools covered by the granted scopes are registered.
 * @param server MCP Server instance
 * @param ks Kaltura Session for this connection (captured in closure)
 * @param publicApiClient Public API client instance
 * @param scopes Granted OAuth scopes for this request
 */
export function registerMediaTools(
  server: McpServer,
  ks: string,
  publicApiClient: PublicApiClient,
  scopes: string[],
): void {
  if (hasScopes(scopes, ['mcp:events:write'])) {
    server.registerTool(
      'update-event-media',
      {
        title: 'Update Event Media',
        description:
          "Updates a media entry's name, description and/or visibility. At least one of these fields must be provided. 'unlisted' visibility is supported on KMS-based events only.",
        inputSchema: UpdateMediaDto,
        annotations: {
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
          readOnlyHint: false,
        },
      },
      async ({ eventId, mediaId, name, description, visibility }) => {
        try {
          const result = await publicApiClient.updateMedia(ks, {
            eventId,
            mediaId,
            name,
            description,
            visibility,
          })
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return {
            content: [
              {
                type: 'text',
                text: `Error updating event media: ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
          }
        }
      },
    )

    server.registerTool(
      'delete-event-media',
      {
        title: 'Delete Event Media',
        description:
          'Permanently deletes a media entry from an event. Sessions that use this media as their source lose it. This cannot be undone.',
        inputSchema: DeleteMediaDto,
        annotations: {
          destructiveHint: true,
          idempotentHint: false,
          openWorldHint: true,
          readOnlyHint: false,
        },
      },
      async ({ eventId, mediaId }) => {
        try {
          const result = await publicApiClient.deleteMedia(ks, { eventId, mediaId })
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return {
            content: [
              {
                type: 'text',
                text: `Error deleting event media: ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
          }
        }
      },
    )
  }

  if (hasScopes(scopes, ['mcp:events:read'])) {
    server.registerTool(
      'list-event-media',
      {
        title: 'List Event Media',
        description:
          'Returns a paginated list of media entries (video, audio, image, document) belonging to an event, with optional filtering and sorting',
        inputSchema: ListMediaDto,
        annotations: {
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
          readOnlyHint: true,
        },
      },
      async ({ eventId, filter, pager, orderBy }) => {
        try {
          const result = await publicApiClient.listMedia(ks, { eventId, filter, pager, orderBy })
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return {
            content: [
              {
                type: 'text',
                text: `Error listing event media: ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
          }
        }
      },
    )
  }
}
