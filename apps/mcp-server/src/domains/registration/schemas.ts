import { z } from 'zod'

export const SetRegistrationStatusDto = z.object({
  eventId: z.number().describe('Event ID. Example: 98765'),
  isRegistrationOpen: z
    .boolean()
    .describe('Whether registration should be open (true) or closed (false). Example: true'),
})
