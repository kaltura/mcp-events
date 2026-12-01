import { z } from 'zod'

export const EventIdDto = z.object({
  eventId: z.number().describe('Event ID. Example: 98765'),
})

export const SetCustomDomainDto = z.object({
  eventId: z.number().describe('Event ID. Example: 98765'),
  domain: z
    .string()
    .max(253)
    .describe(
      "Custom domain to assign to the event. It must already have a CNAME pointing at Kaltura, and its suffix (everything after the first label) must be one of the domains returned by list-allowed-custom-domains. Replaces any custom domain already set on the event. Example: 'join.acme.com'",
    ),
})
