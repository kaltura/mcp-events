import { McpServer } from '@modelcontextprotocol/server'
import { EventIdDto, SetCustomDomainDto } from './schemas'
import { PublicApiClient } from '../../api/publicApiClient'
import { hasScopes } from '../../auth/scope-check'

const errorText = (action: string, error: unknown) =>
  `Error ${action}: ${error instanceof Error ? error.message : String(error)}`

/**
 * Register event custom-domain tools with the MCP server.
 * Only tools covered by the granted scopes are registered.
 * @param server MCP Server instance
 * @param ks Kaltura Session for this connection (captured in closure)
 * @param publicApiClient Public API client instance
 * @param scopes Granted OAuth scopes for this request
 */
export function registerCustomDomainTools(
  server: McpServer,
  ks: string,
  publicApiClient: PublicApiClient,
  scopes: string[],
): void {
  if (hasScopes(scopes, ['mcp:events:write'])) {
    server.registerTool(
      'set-event-custom-domain',
      {
        title: 'Set Event Custom Domain',
        description:
          "Assigns (or replaces) a custom domain for an event. The domain must already have a CNAME pointing at Kaltura and its suffix must be returned by list-allowed-custom-domains. Returns status 'pending' until verification completes; poll get-event-custom-domain to see when it becomes 'ready' or 'error'.",
        inputSchema: SetCustomDomainDto,
        annotations: {
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
          readOnlyHint: false,
        },
      },
      async ({ eventId, domain }) => {
        try {
          const result = await publicApiClient.setCustomDomain(ks, { eventId, domain })
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return { content: [{ type: 'text', text: errorText('setting event custom domain', error) }] }
        }
      },
    )

    server.registerTool(
      'unset-event-custom-domain',
      {
        title: 'Remove Event Custom Domain',
        description:
          "Removes the event's custom domain; the event goes back to its default Kaltura host. Fails if no custom domain is set.",
        inputSchema: EventIdDto,
        annotations: {
          destructiveHint: true,
          idempotentHint: false,
          openWorldHint: true,
          readOnlyHint: false,
        },
      },
      async ({ eventId }) => {
        try {
          const result = await publicApiClient.unsetCustomDomain(ks, { eventId })
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return { content: [{ type: 'text', text: errorText('removing event custom domain', error) }] }
        }
      },
    )
  }

  if (hasScopes(scopes, ['mcp:events:read'])) {
    server.registerTool(
      'get-event-custom-domain',
      {
        title: 'Get Event Custom Domain',
        description:
          "Returns the event's current custom domain and its verification status (ready, pending or error, with an errorReason when it failed). domain is null when none is set.",
        inputSchema: EventIdDto,
        annotations: {
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
          readOnlyHint: true,
        },
      },
      async ({ eventId }) => {
        try {
          const result = await publicApiClient.getCustomDomain(ks, { eventId })
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return { content: [{ type: 'text', text: errorText('getting event custom domain', error) }] }
        }
      },
    )

    server.registerTool(
      'list-allowed-custom-domains',
      {
        title: 'List Allowed Custom Domains',
        description:
          'Lists the domain suffixes this account may use for event custom domains. Use before set-event-custom-domain.',
        inputSchema: EventIdDto,
        annotations: {
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: true,
          readOnlyHint: true,
        },
      },
      async ({ eventId }) => {
        try {
          const result = await publicApiClient.listAllowedCustomDomains(ks, { eventId })
          return { content: [{ type: 'text', text: result }] }
        } catch (error) {
          return { content: [{ type: 'text', text: errorText('listing allowed custom domains', error) }] }
        }
      },
    )
  }
}
