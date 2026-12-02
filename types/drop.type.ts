export type TDropType = "text" | "file"

export type TDropFileMeta = {
  name: string
  size: number
  contentType: string
}

/** Public metadata returned by GET /api/drops/:code. Never contains content. */
export type TDropMeta = {
  code: string
  type: TDropType
  language: string | null
  files: TDropFileMeta[]
  totalSize: number
  passwordProtected: boolean
  maxDownloads: number
  downloadCount: number
  remainingDownloads: number
  expiresAt: string
  createdAt: string
}

export type TUploadTarget = {
  url: string
  method: "PUT" | "POST"
  headers: Record<string, string>
  /**
   * When set, send multipart form data: these fields plus the file under
   * "file". Otherwise the raw file is the request body.
   */
  fields?: Record<string, string>
}

export type TCreateDropResponse = {
  code: string
  destroyToken: string
  expiresAt: string
  maxDownloads: number
  /** One per file, in the order the files were sent. Empty for text drops. */
  uploads: TUploadTarget[]
}

export type TClaimedFile = TDropFileMeta & { url: string }

export type TClaimResponse =
  | {
      type: "text"
      text: string
      language: string | null
      html: string | null
      remainingDownloads: number
    }
  | {
      type: "file"
      files: TClaimedFile[]
      remainingDownloads: number
    }

/** What the sender's browser keeps in sessionStorage to manage a drop */
export type TSenderTicket = {
  code: string
  destroyToken: string
  expiresAt: string
  maxDownloads: number
  type: TDropType
  label: string
  passwordProtected: boolean
  createdAt: string
}
