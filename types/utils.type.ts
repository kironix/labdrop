export type TApiError = {
  success: false
  message: string
  errorSources?: { path: string; message: string }[]
  requestId?: string
  retryAfter?: number
}

export type TApiResponse<T> = {
  success: true
  message: string
  data: T
}

export type TLimits = {
  uploadQuota?: { maxFiles: number; maxBytes: number; windowMs: number }
  maxFileBytes: number
  maxDropBytes: number
  maxFiles: number
  maxTextLength: number
}
