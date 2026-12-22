import { toPng } from 'html-to-image'
import JSZip from 'jszip'

// Render a design node at its true size. The preview scales it down with a
// CSS transform, so that transform is removed for export.
export function nodeToPng(node, w, h) {
  return toPng(node, { width: w, height: h, pixelRatio: 1, style: { transform: 'none' } })
}

// Cut one wide carousel image into equal slides, left to right.
export async function sliceStrip(dataUrl, count, w, h) {
  const img = await loadImage(dataUrl)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const out = []
  for (let i = 0; i < count; i++) {
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(img, i * w, 0, w, h, 0, 0, w, h)
    out.push(canvas.toDataURL('image/png'))
  }
  return out
}

export function downloadUrl(url, filename) {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export async function downloadZip(files, filename) {
  const zip = new JSZip()
  for (const f of files) zip.file(f.name, f.dataUrl.split(',')[1], { base64: true })
  const blob = await zip.generateAsync({ type: 'blob' })
  const url = URL.createObjectURL(blob)
  downloadUrl(url, filename)
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
