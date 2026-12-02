export type TDropType = "text" | "file"

export type TDropFileMeta = {
  name: string
  size: number
  contentType: string
}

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
  fields?: Record<string, string>
}

export type TCreateDropResponse = {
  code: string
  destroyToken: string
  expiresAt: string
  maxDownloads: number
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
