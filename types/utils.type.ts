export type TApiError = {
  message: string
  /** Seconds until the client may retry, set on 429 responses */
  retryAfter?: number
}
