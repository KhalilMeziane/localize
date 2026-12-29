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

export const sharePayloadV1Schema = z.object({
  version: z.literal(1),
  format: z.literal('translation-project'),
  project: translationProjectSchema,
  checksum: z.string().optional(),
})

export type ParsedSharePayload = z.infer<typeof sharePayloadV1Schema>