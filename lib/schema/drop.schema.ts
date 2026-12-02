import * as z from "zod"

import { Config } from "@/config"

export const LANGUAGES = [
  { value: "plaintext", label: "Plain text" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "tsx", label: "TSX" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "c", label: "C" },
  { value: "cpp", label: "C++" },
  { value: "csharp", label: "C#" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "php", label: "PHP" },
  { value: "kotlin", label: "Kotlin" },
  { value: "swift", label: "Swift" },
  { value: "sql", label: "SQL" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "json", label: "JSON" },
  { value: "yaml", label: "YAML" },
  { value: "bash", label: "Shell" },
  { value: "markdown", label: "Markdown" },
] as const

export type LanguageValue = (typeof LANGUAGES)[number]["value"]

const languageValues = LANGUAGES.map((l) => l.value) as [
  LanguageValue,
  ...LanguageValue[],
]

const expiryValues = Config.expiryOptions.map((o) => o.value) as [
  string,
  ...string[],
]

export const pinSchema = z
  .string()
  .transform((v) => v.replace(/\D/g, ""))
  .pipe(z.string().length(6, "The code has 6 digits"))

const passwordSchema = z
  .string()
  .min(
    Config.limits.minPasswordLength,
    `Use at least ${Config.limits.minPasswordLength} characters`
  )
  .max(Config.limits.maxPasswordLength)

const baseDropSchema = z.object({
  expiry: z.enum(expiryValues),
  maxDownloads: z.number().int().min(1).max(100),
  password: passwordSchema.optional(),
})

export const createTextDropSchema = baseDropSchema.extend({
  type: z.literal("text"),
  text: z
    .string()
    .trim()
    .min(1, "Write or paste something first")
    .max(
      Config.limits.maxTextLength,
      `Keep it under ${Config.limits.maxTextLength.toLocaleString("en-US")} characters`
    ),
  language: z.enum(languageValues).default("plaintext"),
})

export const dropFileSchema = z.object({
  name: z.string().trim().min(1).max(255),
  size: z.number().int().min(1, "Empty files can't be sent"),
  contentType: z.string().max(255).default("application/octet-stream"),
})

export const createFileDropSchema = baseDropSchema.extend({
  type: z.literal("file"),
  files: z
    .array(dropFileSchema)
    .min(1, "Add at least one file")
    .max(Config.limits.maxFiles, `Up to ${Config.limits.maxFiles} files`)
    .refine(
      (files) =>
        files.reduce((sum, f) => sum + f.size, 0) <=
        Config.limits.maxDropBytes,
      `Files add up to more than ${Config.limits.maxDropBytes / 1024 / 1024} MB`
    ),
})

export const createDropSchema = z.discriminatedUnion("type", [
  createTextDropSchema,
  createFileDropSchema,
])

export const claimDropSchema = z.object({
  password: z.string().max(Config.limits.maxPasswordLength).optional(),
})

export type CreateDropInput = z.infer<typeof createDropSchema>
