import { z } from 'zod'

const fileFormatSchema = z.enum(['json', 'yaml'])

const translationFileSchema = z.object({
  id: z.string(),
  language: z.string(),
  filename: z.string(),
  format: fileFormatSchema,
  translations: z.record(z.string(), z.unknown()),
})

export const translationProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  files: z.array(translationFileSchema),
  schemaVersion: z.number(),
})

export const shareScopeSchema = z.object({
  languages: z.array(z.string()),
  filenames: z.array(z.string()),
})

export const sharePayloadV1Schema = z.object({
  version: z.literal(1),
  format: z.literal('translation-project'),
  project: translationProjectSchema,
  scope: shareScopeSchema.optional(),
  checksum: z.string().optional(),
})

const keyPathSchema = z.array(z.string())

const shareGroupMatrixSchema = z.object({
  filename: z.string(),
  format: fileFormatSchema,
  paths: z.record(z.string(), z.string()).optional(),
  keys: z.array(keyPathSchema),
  langs: z.record(z.string(), z.array(z.unknown())),
})

const shareGroupEntriesSchema = z.object({
  filename: z.string(),
  format: fileFormatSchema,
  entries: z.array(
    z.object({
      language: z.string(),
      translations: z.record(z.string(), z.unknown()),
    }),
  ),
})

const shareGroupSchema = z.union([shareGroupMatrixSchema, shareGroupEntriesSchema])

export const sharePayloadV2Schema = z.object({
  version: z.literal(2),
  format: z.literal('translation-project'),
  project: z.object({
    name: z.string(),
    schemaVersion: z.number(),
  }),
  scope: shareScopeSchema.optional(),
  groups: z.array(shareGroupSchema),
})

export type ParsedSharePayload = z.infer<typeof sharePayloadV1Schema>