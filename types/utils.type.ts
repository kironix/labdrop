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
  maxFileBytes: number
  maxDropBytes: number
  maxFiles: number
  maxTextLength: number
}
