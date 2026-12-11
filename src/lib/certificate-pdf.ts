import type { jsPDF as JsPDF } from 'jspdf'
import type { EventConfig } from '../config/event'

export interface CertificateData {
  name: string
  id: string
  date: string // already formatted for display
  points: number
}

const NAVY: [number, number, number] = [11, 22, 52]
const NAVY_DEEP: [number, number, number] = [6, 13, 32]
const GOLD: [number, number, number] = [184, 145, 74]
const GOLD_LIGHT: [number, number, number] = [222, 192, 128]
const INK: [number, number, number] = [38, 46, 66]
const IVORY: [number, number, number] = [252, 250, 244]

export function formatCertificateDate(cfg: EventConfig, issuedAt: string): string {
  const d = cfg.eventDate ? new Date(`${cfg.eventDate}T00:00:00`) : new Date(issuedAt)
  const valid = Number.isFinite(d.getTime()) ? d : new Date()
  return valid.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

async function loadImageData(url: string): Promise<{ data: string; w: number; h: number } | null> {
  try {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = url
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.naturalWidth
    c.height = img.naturalHeight
    c.getContext('2d')!.drawImage(img, 0, 0)
    return { data: c.toDataURL('image/png'), w: img.naturalWidth, h: img.naturalHeight }
  } catch {
    return null
  }
}

/** Builds the certificate as a vector A4-landscape PDF (print-ready). */
export async function buildCertificatePdf(cfg: EventConfig, c: CertificateData): Promise<JsPDF> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true })
  const W = 297, H = 210, CX = W / 2
  doc.setProperties({ title: `${cfg.eventName} Certificate: ${c.name}`, subject: cfg.certificate.title, author: `${cfg.department}, ${cfg.collegeName}`, creator: cfg.eventName })

  const spaced = (text: string, y: number, size: number, font: [string, string], color: [number, number, number], spacing = 0) => {
    doc.setFont(font[0], font[1])
    doc.setFontSize(size)
    doc.setTextColor(...color)
    const w = doc.getTextWidth(text) + spacing * Math.max(0, text.length - 1)
    doc.text(text, CX - w / 2, y, { charSpace: spacing })
  }

  // Outer navy frame
  doc.setFillColor(...NAVY_DEEP)
  doc.rect(0, 0, W, H, 'F')
  // Subtle technology traces in the frame
  doc.setDrawColor(30, 52, 102)
  doc.setLineWidth(0.25)
  for (let i = 0; i < 14; i++) {
    const x = 6 + i * 21
    doc.line(x, 0, x, 3.5); doc.line(x, 3.5, x + 4, 7)
  }
  // Ivory panel
  const m = 11
  doc.setFillColor(...IVORY)
  doc.rect(m, m, W - m * 2, H - m * 2, 'F')
  // Faint circuit motif inside panel (very light gold, prints subtly)
  doc.setDrawColor(238, 226, 198)
  doc.setLineWidth(0.3)
  const traces: [number, number][][] = [
    [[m + 6, 40], [m + 22, 40], [m + 30, 48], [m + 30, 70]],
    [[m + 6, 150], [m + 18, 150], [m + 26, 142], [m + 26, 118]],
    [[W - m - 6, 40], [W - m - 22, 40], [W - m - 30, 48], [W - m - 30, 70]],
    [[W - m - 6, 150], [W - m - 18, 150], [W - m - 26, 142], [W - m - 26, 118]],
  ]
  for (const t of traces) {
    for (let i = 0; i < t.length - 1; i++) doc.line(t[i][0], t[i][1], t[i + 1][0], t[i + 1][1])
    doc.setFillColor(238, 226, 198)
    doc.circle(t[t.length - 1][0], t[t.length - 1][1], 1.1, 'F')
  }
  // Gold double rule
  doc.setDrawColor(...GOLD)
  doc.setLineWidth(0.9)
  doc.rect(m + 3.5, m + 3.5, W - (m + 3.5) * 2, H - (m + 3.5) * 2)
  doc.setLineWidth(0.25)
  doc.rect(m + 5.5, m + 5.5, W - (m + 5.5) * 2, H - (m + 5.5) * 2)
  // Corner ornaments: stepped brackets with nodes
  const corner = (x: number, y: number, sx: number, sy: number) => {
    doc.setDrawColor(...GOLD)
    doc.setLineWidth(0.6)
    doc.line(x, y, x + 16 * sx, y); doc.line(x, y, x, y + 16 * sy)
    doc.line(x + 3 * sx, y + 3 * sy, x + 11 * sx, y + 3 * sy); doc.line(x + 3 * sx, y + 3 * sy, x + 3 * sx, y + 11 * sy)
    doc.setFillColor(...GOLD)
    doc.circle(x + 16 * sx, y, 0.8, 'F'); doc.circle(x, y + 16 * sy, 0.8, 'F')
    doc.rect(x + 5 * sx - (sx < 0 ? 2.2 : 0), y + 5 * sy - (sy < 0 ? 2.2 : 0), 2.2, 2.2, 'F')
  }
  const k = m + 8
  corner(k, k, 1, 1); corner(W - k, k, -1, 1); corner(k, H - k, 1, -1); corner(W - k, H - k, -1, -1)

  // Header
  let y = 33
  if (cfg.logoUrl) {
    const img = await loadImageData(cfg.logoUrl)
    if (img) {
      const h = 14, w = (img.w / img.h) * h
      doc.addImage(img.data, 'PNG', CX - w / 2, 21, w, h)
      y = 42
    }
  }
  spaced(cfg.collegeName.toUpperCase(), y, 19, ['times', 'bold'], NAVY, 0.9)
  spaced(cfg.location.toUpperCase(), y + 7, 10, ['helvetica', 'bold'], GOLD, 2.6)
  spaced(cfg.department.toUpperCase(), y + 13.5, 8.5, ['helvetica', 'normal'], INK, 1.4)

  // Ornamental divider
  y += 20
  doc.setDrawColor(...GOLD)
  doc.setLineWidth(0.35)
  doc.line(CX - 46, y, CX - 5, y); doc.line(CX + 5, y, CX + 46, y)
  doc.setFillColor(...GOLD)
  doc.lines([[3, 3], [-3, 3], [-3, -3], [3, -3]], CX, y - 3, [1, 1], 'F', true)

  // Title
  y += 14
  spaced(cfg.certificate.title.toUpperCase(), y, 27, ['times', 'bold'], NAVY, 1.6)
  y += 10
  spaced(cfg.certificate.presentedLine, y, 12, ['times', 'italic'], INK)

  // Name (auto-fit)
  y += 17
  doc.setFont('times', 'bolditalic')
  let size = 38
  doc.setFontSize(size)
  while (doc.getTextWidth(c.name) > 190 && size > 18) { size -= 1; doc.setFontSize(size) }
  doc.setTextColor(...NAVY)
  doc.text(c.name, CX, y, { align: 'center' })
  const nw = Math.max(90, doc.getTextWidth(c.name) + 20)
  doc.setDrawColor(...GOLD_LIGHT)
  doc.setLineWidth(0.5)
  doc.line(CX - nw / 2, y + 4, CX + nw / 2, y + 4)

  // Body
  y += 13
  spaced('for successfully completing the', y, 11.5, ['times', 'normal'], INK)
  y += 7
  spaced(cfg.eventName.toUpperCase(), y, 14, ['helvetica', 'bold'], NAVY, 1.8)
  y += 6
  spaced('INTERACTIVE TECHNOLOGY GAMING EXPERIENCE', y, 9, ['helvetica', 'bold'], GOLD, 1.3)
  y += 8.5
  spaced('and demonstrating enthusiasm for', y, 11, ['times', 'italic'], INK)
  y += 6.5
  const topics = cfg.certificate.enthusiasmFor
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  const gap = 8
  const widths = topics.map((t) => doc.getTextWidth(t.toUpperCase()) + 0.5 * (t.length - 1))
  const total = widths.reduce((a, b) => a + b, 0) + gap * (topics.length - 1)
  let x = CX - total / 2
  topics.forEach((t, i) => {
    doc.setTextColor(...NAVY)
    doc.text(t.toUpperCase(), x, y, { charSpace: 0.5 })
    x += widths[i]
    if (i < topics.length - 1) { doc.setFillColor(...GOLD); doc.circle(x + gap / 2, y - 1.1, 0.7, 'F'); x += gap }
  })
  y += 9
  spaced(cfg.certificate.congratulations, y, 11, ['times', 'italic'], INK)

  // Footer: date (left), achievement mark (centre), HOD (right)
  const fy = 176
  doc.setDrawColor(...NAVY)
  doc.setLineWidth(0.3)
  doc.line(42, fy, 104, fy)
  doc.setFont('times', 'bold'); doc.setFontSize(12); doc.setTextColor(...NAVY)
  doc.text(c.date, 73, fy - 2.5, { align: 'center' })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...INK)
  doc.text('DATE', 73, fy + 4.5, { align: 'center', charSpace: 1.2 })

  // Achievement mark: completion emblem (not an institutional seal)
  doc.setDrawColor(...GOLD)
  doc.setLineWidth(0.8); doc.circle(CX, fy - 6, 11)
  doc.setLineWidth(0.25); doc.circle(CX, fy - 6, 9.3)
  doc.setFont('times', 'bold'); doc.setFontSize(15); doc.setTextColor(...NAVY)
  doc.text('25/25', CX, fy - 5, { align: 'center' })
  doc.setFont('helvetica', 'bold'); doc.setFontSize(5); doc.setTextColor(...GOLD)
  doc.text('LEVELS', CX, fy - 0.5, { align: 'center', charSpace: 0.8 })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(5.5); doc.setTextColor(...INK)
  doc.text(`${c.points.toLocaleString('en-IN')} POINTS`, CX, fy + 9, { align: 'center', charSpace: 0.6 })

  doc.setDrawColor(...NAVY)
  doc.setLineWidth(0.3)
  doc.line(193, fy, 255, fy)
  doc.setFont('times', 'bold'); doc.setFontSize(12); doc.setTextColor(...NAVY)
  doc.text(cfg.hodName, 224, fy + 5, { align: 'center' })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7)
  doc.setTextColor(...INK)
  const hodLines = doc.splitTextToSize(cfg.hodTitle, 70)
  doc.text(hodLines, 224, fy + 9.5, { align: 'center' })

  // Fine print
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.3); doc.setTextColor(176, 188, 214)
  doc.text(`CERTIFICATE ID  ${c.id}`, m + 2, H - 4.2, { charSpace: 0.3 })
  doc.text(cfg.certificate.disclaimer, W - m - 2, H - 4.2, { align: 'right' })

  return doc
}

export function certificateFileName(name: string): string {
  return `KIOT-Futureverse-Certificate-${name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '')}.pdf`
}
