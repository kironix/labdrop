import "server-only"

import { codeToHtml } from "shiki"

/**
 * Renders a snippet with both themes inlined as CSS variables, so the
 * client switches with the site theme without a second request.
 */
export async function highlightCode(code: string, language: string | null) {
  if (!language || language === "plaintext") return null

  try {
    return await codeToHtml(code, {
      lang: language,
      themes: { light: "github-light", dark: "github-dark-default" },
      defaultColor: false,
    })
  } catch {
    return null
  }
}
