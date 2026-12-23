// Save generated text as a file. Browsers strip leading dots and slashes, so only the base name is used.
export function downloadText(path, content, doc = document) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
  const link = doc.createElement('a')
  link.href = url
  link.download = path.split('/').pop()
  link.click()
  // Revoking in the same tick can cancel the download in Safari.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
