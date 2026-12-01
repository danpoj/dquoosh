const numberFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 })

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${numberFormat.format(bytes)} B`
  if (bytes < 1024 ** 2) return `${numberFormat.format(bytes / 1024)} KB`
  return `${numberFormat.format(bytes / 1024 ** 2)} MB`
}
