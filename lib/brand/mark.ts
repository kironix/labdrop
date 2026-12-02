/**
 * LabDrop mark: a claim ticket with punched side notches and a
 * perforated stub. One path, drawn with fill-rule evenodd so the
 * perforation dashes are holes. viewBox 0 0 32 22.
 */
export const MARK_VIEWBOX = "0 0 32 22"

export const MARK_PATH =
  "M0 0H32V7.5A3.5 3.5 0 0 0 32 14.5V22H0V14.5A3.5 3.5 0 0 0 0 7.5Z" +
  "M21.25 3.5h1.5v3h-1.5zM21.25 9.5h1.5v3h-1.5zM21.25 15.5h1.5v3h-1.5z"

/** Brand crimson, oklch(0.4092 0.1643 5.63) */
export const BRAND_CRIMSON = "#8b003d"
/** Off-white with a faint crimson tint, for marks on crimson */
export const BRAND_PAPER = "#fbf6f7"
export const BRAND_INK = "#1a1a1a"

export function markSvg(color: string, size?: number) {
  const dims = size ? ` width="${size}" height="${(size * 22) / 32}"` : ""
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_VIEWBOX}"${dims}><path fill="${color}" fill-rule="evenodd" d="${MARK_PATH}"/></svg>`
}

/**
 * App icon: the ticket, tilted a few degrees like one handed over a
 * counter, in paper on a crimson tile.
 */
export function appIconSvg({ rounded = true }: { rounded?: boolean } = {}) {
  const r = rounded ? 112 : 0
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${r}" fill="${BRAND_CRIMSON}"/>
  <g transform="translate(256 256) rotate(-8) translate(-176 -121) scale(11)">
    <path fill="${BRAND_PAPER}" fill-rule="evenodd" d="${MARK_PATH}"/>
  </g>
</svg>`
}
