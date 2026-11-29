export function downloadCSV(filename, rows) {
  const header = Object.keys(rows[0] || {})
  const lines = [
    header.join(','),
    ...rows.map((row) =>
      header.map((key) => `"${String(row[key] ?? '').replace(/"/g, '""')}"`).join(','),
    ),
  ]
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
