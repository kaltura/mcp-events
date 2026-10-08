import { McpServer } from '@modelcontextprotocol/server'
import { KalturaClient } from '@kaltura/commons-utils'
import { registerMediaTools } from './media/tools'

export function registerAllDomainTools(
  server: McpServer,
  ks: string,
  publicApiClient: KalturaClient,
  scopes: string[],
): void {
  //registerEventTools(server, ks, publicApiClient, scopes)
  registerMediaTools(server, ks, publicApiClient)
}

/*export function registerAllDomainResources(
  server: McpServer,
  ks: string,
  publicApiClient: KalturaClient,
  scopes: string[],
): void {
  registerEventResources(server, ks, publicApiClient, scopes)
}*/
