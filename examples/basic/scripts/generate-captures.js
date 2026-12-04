import { mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '../captures')

const screens = {
  'AppStore-iPhone69': { width: 440, height: 956, scale: 3 },
  'GooglePlay-Phone': { width: 427, height: 952, scale: 3 },
  'AppStore-iPad13': { width: 1032, height: 1376, scale: 2 },
  'GooglePlay-Tablet10': { width: 924, height: 1480, scale: 2 },
}

const copy = {
  'en-US': {
    today: { title: 'Today', rows: ['High 06:12', 'Low 12:31', 'High 18:40', 'Low 00:55'] },
    forecast: { title: 'This week', rows: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
  },
  ko: {
    today: { title: '오늘', rows: ['만조 06:12', '간조 12:31', '만조 18:40', '간조 00:55'] },
    forecast: { title: '이번 주', rows: ['월', '화', '수', '목', '금'] },
  },
}

const accents = { today: '#2f7de1', forecast: '#1fa67a' }

function screen({ width, height, scale }, { title, rows }, accent) {
  const pad = width * 0.055
  const card = Math.min(width * 0.5, 220)
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}" viewBox="0 0 ${width} ${height}" font-family="Helvetica, Arial, sans-serif">
  <rect width="${width}" height="${height}" fill="#f4f7fb"/>
  <text x="${pad}" y="118" font-size="34" font-weight="700" fill="#10243f">${title}</text>
  <rect x="${pad}" y="148" width="${width - pad * 2}" height="${card}" rx="28" fill="${accent}"/>
  <text x="${pad + 24}" y="212" font-size="52" font-weight="700" fill="#ffffff">1.8 m</text>
  ${rows
    .map(
      (row, index) => `
  <rect x="${pad}" y="${176 + card + index * 92}" width="${width - pad * 2}" height="76" rx="20" fill="#ffffff"/>
  <circle cx="${pad + 38}" cy="${214 + card + index * 92}" r="16" fill="${accent}" fill-opacity="0.25"/>
  <text x="${pad + 70}" y="${221 + card + index * 92}" font-size="20" font-weight="600" fill="#10243f">${row}</text>`,
    )
    .join('')}
</svg>`
}

await rm(root, { recursive: true, force: true })
for (const [locale, names] of Object.entries(copy)) {
  for (const [slot, size] of Object.entries(screens)) {
    for (const [name, text] of Object.entries(names)) {
      const output = path.join(root, locale, slot, `${name}.png`)
      await mkdir(path.dirname(output), { recursive: true })
      await sharp(Buffer.from(screen(size, text, accents[name])))
        .png({ palette: true })
        .toFile(output)
    }
  }
}
console.log(`Wrote captures to ${root}`)
