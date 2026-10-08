import { serveStdio, type StdioServerHandle } from '@modelcontextprotocol/server/stdio'
import { McpServer } from '@modelcontextprotocol/server'
import { config } from './config/config'
import { registerAllDomainTools } from './domains'
import { SCOPES } from './auth/scopes'
import { Env, KalturaClient } from '@kaltura/commons-utils'
import { Logger } from '@kaltura/commons-utils'

/**
 * Initialize and start the MCP server (stdio mode for local development)
 * Uses KALTURA_KS environment variable for authentication
 *
 * `serveStdio` owns the era decision for the connection (2025-legacy or
 * 2026-07-28-modern) and calls the factory below to build the one instance
 * pinned for the connection's lifetime — the same factory serves both eras.
 */
export function startServer(): StdioServerHandle {
  try {
    // Get KS from environment (required for stdio mode)
    const ks = config.kaltura.ks
    if (!ks) {
      throw new Error(
        'KALTURA_KS environment variable is required for stdio mode. ' +
          'Set it in .env file or provide it when starting the server.',
      )
    }
    const api_endpoint = config.kaltura.api_endpoint
    if (!api_endpoint) {
      throw new Error(
        'KALTURA_API_URL environment variable is required for stdio mode. ' +
          'Set it in .env file or provide it when starting the server.',
      )
    }

    // Create API client instance
    const stdioLogger: Logger = {
      debug: (msg, obj) => console.error(`[DEBUG] ${msg}`, obj ?? ''),
      error: (msg, obj) => console.error(`[ERROR] ${msg}`, obj ?? ''),
      log: (msg, obj) => console.error(`[INFO]  ${msg}`, obj ?? ''),
      verbose: (msg, obj) => console.error(`[VERB]  ${msg}`, obj ?? ''),
      warn: (msg, obj) => console.error(`[WARN]  ${msg}`, obj ?? ''),
    }
    const publicApiClient = new KalturaClient(api_endpoint, stdioLogger)


    const buildServer = (): McpServer => {
      // Create an MCP server with configuration
      const server = new McpServer({
        name: config.server.name,
        version: config.server.version,
      })

      // Register all tools with KS from environment — stdio mode is trusted, grant all scopes
      registerAllDomainTools(server, ks, publicApiClient, [...SCOPES])

      return server
    }

    const handle = serveStdio(buildServer, {
      onerror: (error) => console.error('MCP stdio transport error:', error),
    })

    console.error('MCP Server started in stdio mode (KS provided)')
    return handle
  } catch (error) {
    console.error('Failed to start MCP server:', error)
    throw error
  }
}
