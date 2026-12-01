import { McpServer } from '@modelcontextprotocol/server'
import { SetRegistrationStatusDto } from './schemas'
import { PublicApiClient } from '../../api/publicApiClient'
import { hasScopes } from '../../auth/scope-check'

/**
 * Register event registration tools with the MCP server.
 * Only tools covered by the granted scopes are registered.
 * @param server MCP Server instance
 * @param ks Kaltura Session for this connection (captured in closure)
 * @param publicApiClient Public API client instance
 * @param scopes Granted OAuth scopes for this request
 */
export function registerRegistrationTools(
  server: McpServer,
  ks: string,
  publicApiClient: PublicApiClient,
  scopes: string[],
): void {
  if (hasScopes(scopes, ['mcp:events:write'])) {
    server.registerTool(
      'set-event-registration-status',
      {
        title: 'Open or Close Event Registration',
        description:
          'Opens or closes registration for an event. The current status is shown as isRegistrationOpen in list-events.',
        inputSchema: SetRegistrationStatusDto,
        annotations: {
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
          readOnlyHint: false,
        },
      },
      async ({ eventId, isRegistrationOpen }) => {
        try {
          const result = await publicApiClient.setRegistrationStatus(ks, { eventId, isRegistrationOpen })
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return {
            content: [
              {
                type: 'text',
                text: `Error setting registration status: ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
          }
        }
      },
    )
  }
}
