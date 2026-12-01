import { McpServer } from '@modelcontextprotocol/server'
import { ListSessionDto, CreateSessionDto, UpdateSessionDto, DeleteSessionDto } from './schemas'
import { PublicApiClient } from '../../api/publicApiClient'
import { hasScopes } from '../../auth/scope-check'

/**
 * Register session-related tools with the MCP server.
 * Only tools covered by the granted scopes are registered.
 * @param server MCP Server instance
 * @param ks Kaltura Session for this connection (captured in closure)
 * @param publicApiClient Public API client instance
 * @param scopes Granted OAuth scopes for this request
 */
export function registerSessionTools(
  server: McpServer,
  ks: string,
  publicApiClient: PublicApiClient,
  scopes: string[],
): void {
  if (hasScopes(scopes, ['mcp:events:write'])) {
    server.registerTool(
      'create-event-session',
      {
        title: 'Create an Event Session',
        description:
          "Creates a new session for a specific event. Required fields: name, type, startDate and endDate (ISO 8601). Optional: description, tags, visibility (defaults to 'published'), and other settings.",
        inputSchema: CreateSessionDto,
        annotations: {
          destructiveHint: false,
          idempotentHint: false,
          openWorldHint: true,
          readOnlyHint: false,
        },
      },
      async ({ id, session }) => {
        try {
          const result = await publicApiClient.createSession(ks, id, session)
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return {
            content: [
              {
                type: 'text',
                text: `Error creating event session: ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
          }
        }
      },
    )

    server.registerTool(
      'update-event-session',
      {
        title: 'Update an Event Session',
        description:
          "Updates an existing session's properties (name, description, start/end dates, tags) and/or its visibility. Only the provided fields are changed.",
        inputSchema: UpdateSessionDto,
        annotations: {
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
          readOnlyHint: false,
        },
      },
      async ({ eventId, sessionId, name, description, startDate, endDate, tags, visibility }) => {
        try {
          const result = await publicApiClient.updateSession(ks, {
            eventId,
            sessionId,
            name,
            description,
            startDate,
            endDate,
            tags,
            visibility,
          })
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return {
            content: [
              {
                type: 'text',
                text: `Error updating event session: ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
          }
        }
      },
    )

    server.registerTool(
      'delete-event-session',
      {
        title: 'Delete an Event Session',
        description: 'Permanently deletes a session from an event. This cannot be undone.',
        inputSchema: DeleteSessionDto,
        annotations: {
          destructiveHint: true,
          idempotentHint: false,
          openWorldHint: true,
          readOnlyHint: false,
        },
      },
      async ({ eventId, sessionId }) => {
        try {
          const result = await publicApiClient.deleteSession(ks, { eventId, sessionId })
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return {
            content: [
              {
                type: 'text',
                text: `Error deleting event session: ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
          }
        }
      },
    )
  }

  if (hasScopes(scopes, ['mcp:events:read'])) {
    server.registerTool(
      'list-event-sessions',
      {
        title: 'List Event Sessions',
        description: 'Retrieves a list of sessions for a specific event',
        inputSchema: ListSessionDto,
        annotations: {
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
          readOnlyHint: true,
        },
      },
      async ({ eventId }) => {
        try {
          const result = await publicApiClient.listSessions(ks, eventId)
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return {
            content: [
              {
                type: 'text',
                text: `Error listing event sessions: ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
          }
        }
      },
    )
  }
}
