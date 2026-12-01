import { z } from 'zod'

export const MediaTypeEnum = z.enum(['video', 'audio', 'image', 'document'])
export type MediaType = z.infer<typeof MediaTypeEnum>

export const MediaVisibilityEnum = z.enum(['published', 'unlisted', 'private'])
export type MediaVisibility = z.infer<typeof MediaVisibilityEnum>

export const MediaOrderByEnum = z
  .enum(['+createdAt', '-createdAt', '+updatedAt', '-updatedAt'])
  .describe(
    "Sort order. '+createdAt' oldest first, '-createdAt' newest first, '+updatedAt' least recently updated first, '-updatedAt' most recently updated first. Default: '-createdAt'.",
  )
export type MediaOrderBy = z.infer<typeof MediaOrderByEnum>

export const ListMediaDto = z.object({
  eventId: z.number().describe('Event ID. Example: 98765'),
  filter: z
    .object({
      searchTerm: z
        .string()
        .max(120)
        .optional()
        .describe("Partial match on media name, description and uploader name. Example: 'keynote'"),
      mediaType: MediaTypeEnum.optional().describe("Filter by media type. Example: 'video'"),
      visibility: MediaVisibilityEnum.optional().describe(
        "Filter by visibility. Supported on KMS-based events only. Example: 'published'",
      ),
      idIn: z
        .array(z.string())
        .min(1)
        .max(100)
        .optional()
        .describe("Filter by media entry IDs (up to 100). Example: ['1_abc12345']"),
    })
    .optional()
    .describe('Filter options'),
  pager: z
    .object({
      offset: z.number().min(0).default(0).describe('Offset (0-based). Default: 0'),
      limit: z.number().min(1).max(150).default(30).describe('Page size (1-150). Default: 30'),
    })
    .optional()
    .describe('Pagination options'),
  orderBy: MediaOrderByEnum.optional(),
})

export const UpdateMediaDto = z
  .object({
    eventId: z.number().describe('Event ID the media belongs to. Example: 98765'),
    mediaId: z.string().describe("Media entry ID to update. Example: '1_abc12345'"),
    name: z.string().max(120).optional().describe("Media name. Example: 'Keynote recording'"),
    description: z
      .string()
      .max(50000)
      .optional()
      .describe(
        "Media description. Clearing the description is not supported. Example: 'Recording of the opening keynote'",
      ),
    visibility: MediaVisibilityEnum.optional().describe(
      "Media visibility on the event. 'unlisted' is supported on KMS-based events only. Example: 'private'",
    ),
  })
  .refine((v) => v.name !== undefined || v.description !== undefined || v.visibility !== undefined, {
    message: 'At least one of name, description or visibility must be provided',
  })

export const DeleteMediaDto = z.object({
  eventId: z.number().describe('Event ID the media belongs to. Example: 98765'),
  mediaId: z.string().describe("Media entry ID to delete. Example: '1_abc12345'"),
})
