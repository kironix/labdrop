export const MARK_VIEWBOX = "0 0 24 24"

export const MARK_PATH = [
  "M3.5 6H6.5A1 1 0 0 1 7.5 7V11A1 1 0 0 1 6.5 12H3.5A1 1 0 0 1 2.5 11V7A1 1 0 0 1 3.5 6Z",
  "M10.5 6H13.5A1 1 0 0 1 14.5 7V11A1 1 0 0 1 13.5 12H10.5A1 1 0 0 1 9.5 11V7A1 1 0 0 1 10.5 6Z",
  "M17.5 6H20.5A1 1 0 0 1 21.5 7V11A1 1 0 0 1 20.5 12H17.5A1 1 0 0 1 16.5 11V7A1 1 0 0 1 17.5 6Z",
  "M3.5 13.5H6.5A1 1 0 0 1 7.5 14.5V18.5A1 1 0 0 1 6.5 19.5H3.5A1 1 0 0 1 2.5 18.5V14.5A1 1 0 0 1 3.5 13.5Z",
  "M10.5 13.5H13.5A1 1 0 0 1 14.5 14.5V18.5A1 1 0 0 1 13.5 19.5H10.5A1 1 0 0 1 9.5 18.5V14.5A1 1 0 0 1 10.5 13.5Z",
  "M17.5 13.5H20.5A1 1 0 0 1 21.5 14.5V18.5A1 1 0 0 1 20.5 19.5H17.5A1 1 0 0 1 16.5 18.5V14.5A1 1 0 0 1 17.5 13.5Z",
  "M18 15H20V18H18Z",
].join("")

export const BRAND_CRIMSON = "#8b003d"

export const BRAND_PAPER = "#fbf6f7"
export const BRAND_INK = "#1a1a1a"

export function markSvg(color: string, size?: number) {
  const dims = size ? ` width="${size}" height="${size}"` : ""
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_VIEWBOX}"${dims}><path fill="${color}" fill-rule="evenodd" d="${MARK_PATH}"/></svg>`
}

export function appIconSvg({ rounded = true }: { rounded?: boolean } = {}) {
  const r = rounded ? 112 : 0
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${r}" fill="${BRAND_CRIMSON}"/>
  <g transform="translate(256 256) scale(15) translate(-12 -12.75)">
    <path fill="${BRAND_PAPER}" fill-rule="evenodd" d="${MARK_PATH}"/>
  </g>
</svg>`
}
