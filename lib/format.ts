const numberFormats = new Map<string, Intl.NumberFormat>()

function numberFormat(locale: string) {
  let format = numberFormats.get(locale)
  if (!format) {
    format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
    numberFormats.set(locale, format)
  }
  return format
}

/** 바이트 수를 언어에 맞는 숫자 표기와 단위로 나눠 돌려준다. 예: `['1,234.5', 'KB']` */
export function formatBytesParts(bytes: number, locale: string): [value: string, unit: string] {
  const format = numberFormat(locale)
  if (bytes < 1024) return [format.format(bytes), 'B']
  if (bytes < 1024 ** 2) return [format.format(bytes / 1024), 'KB']
  return [format.format(bytes / 1024 ** 2), 'MB']
}

export function formatBytes(bytes: number, locale: string) {
  return formatBytesParts(bytes, locale).join(' ')
}
