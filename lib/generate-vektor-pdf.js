import { jsPDF } from 'jspdf'

const cleanText = (val) => {
  if (!val) return ''
  return String(val)
    .replace(/₹/g, 'INR ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/•/g, '-')
    .replace(/[^\x20-\x7E\n]/g, '')
    .trim()
}

export function generateVektorPdf(assessment) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })

  const pageWidth = 210
  const pageHeight = 297
  const margin = 16
  const contentWidth = pageWidth - margin * 2
  const bottomLimit = pageHeight - 16
  let y = 16

  const studentName = cleanText(assessment?.users?.name || assessment?.user?.name || 'Student')
  const college = cleanText(assessment?.users?.college || assessment?.user?.college || '')
  const analysis = assessment?.ai_analysis || {}
  const profile = analysis?.psychometric_profile || {}
  const roadmap = analysis?.five_year_roadmap || {}
  const action = analysis?.immediate_action_plan || {}
  const scores = analysis?.radar_chart_scores || {}

  const addPageFooter = (pageNum, totalPages) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(120, 113, 108)
    doc.text('Vektor AI - Psychometric Career Architecture', margin, pageHeight - 8)
    doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' })
  }

  const ensureSpace = (neededMm) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage()
      y = 18
    }
  }

  const drawSectionHeading = (title) => {
    ensureSpace(14)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(6, 95, 70) // #065F46
    doc.text(cleanText(title).toUpperCase(), margin, y)
    y += 2.5
    doc.setDrawColor(231, 229, 228)
    doc.setLineWidth(0.4)
    doc.line(margin, y, pageWidth - margin, y)
    y += 5.5
  }

  const drawParagraph = (text, fontSize = 9.5, color = [68, 64, 60], lineGap = 4.6) => {
    const cleaned = cleanText(text)
    if (!cleaned) return
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(fontSize)
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(cleaned, contentWidth)
    for (const line of lines) {
      ensureSpace(lineGap + 2)
      doc.text(line, margin, y)
      y += lineGap
    }
    y += 2
  }

  // ── 1. HERO HEADER BANNER ──
  const archetype = cleanText(analysis?.user_archetype || 'Career Dossier')
  doc.setFillColor(28, 25, 23) // #1C1917
  doc.roundedRect(margin, y, contentWidth, 34, 3, 3, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.setTextColor(245, 158, 11) // amber
  doc.text('VEKTOR AI  |  60-POINT PSYCHOMETRIC DOSSIER', margin + 6, y + 8)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.setTextColor(250, 248, 244)
  doc.text(`${studentName} - ${archetype}`, margin + 6, y + 17)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(214, 211, 209)
  const metaLine = [
    college,
    new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
  ]
    .filter(Boolean)
    .join('  |  ')
  doc.text(metaLine, margin + 6, y + 25)

  y += 42

  // ── 2. PSYCHOMETRIC DIMENSION SCORES ──
  drawSectionHeading('Psychometric Dimension Scores')
  const dimensions = [
    ['Personality', Number(scores['Personality']) || 0],
    ['Aptitude', Number(scores['Aptitude']) || 0],
    ['Motivation', Number(scores['Motivation']) || 0],
    ['Career Interests', Number(scores['Career Interests']) || 0],
    ['Behavioural Tendencies', Number(scores['Behavioural Tendencies']) || 0],
  ]

  for (const [label, val] of dimensions) {
    ensureSpace(8)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(28, 25, 23)
    doc.text(label, margin, y)

    const barX = margin + 48
    const barW = contentWidth - 65
    doc.setFillColor(243, 239, 230)
    doc.roundedRect(barX, y - 3.2, barW, 3.6, 1, 1, 'F')

    const fillW = Math.max(2, (Math.min(100, val) / 100) * barW)
    doc.setFillColor(6, 95, 70)
    doc.roundedRect(barX, y - 3.2, fillW, 3.6, 1, 1, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setTextColor(6, 95, 70)
    doc.text(`${val}/100`, pageWidth - margin, y, { align: 'right' })
    y += 7
  }
  y += 3

  // ── 3. EXECUTIVE SUMMARY ──
  drawSectionHeading('Strategic Executive Summary')
  const rawSummary = analysis?.executive_summary || ''
  const paragraphs =
    typeof rawSummary === 'string'
      ? rawSummary.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
      : Array.isArray(rawSummary)
      ? rawSummary
      : Object.values(rawSummary || {})

  for (const para of paragraphs) {
    drawParagraph(para)
  }
  y += 2

  // ── 4. PSYCHOMETRIC DNA ──
  drawSectionHeading('Psychometric DNA')
  if (Array.isArray(profile?.dominant_personality_traits) && profile.dominant_personality_traits.length > 0) {
    drawParagraph(`Dominant Traits: ${profile.dominant_personality_traits.join(', ')}`, 9.5, [28, 25, 23])
  }
  if (profile?.learning_style) drawParagraph(`Learning Style: ${profile.learning_style}`)
  if (profile?.work_environment_fit) drawParagraph(`Ideal Work Environment: ${profile.work_environment_fit}`)
  if (profile?.collaboration_style) drawParagraph(`Collaboration Style: ${profile.collaboration_style}`)
  y += 2

  // ── 5. RECOMMENDED CAREER PATHS ──
  const matches = Array.isArray(analysis?.top_career_matches) ? analysis.top_career_matches : []
  if (matches.length > 0) {
    drawSectionHeading('Recommended Career Paths')
    matches.forEach((match, idx) => {
      const title = cleanText(match.career_title || `Career Match ${idx + 1}`)
      const salary = cleanText(match.starting_salary_inr || '')
      const reason = cleanText(match.match_reason || match.why_it_fits || '')
      const certs = Array.isArray(match.key_certifications) ? cleanText(match.key_certifications.join(', ')) : ''

      const reasonLines = doc.splitTextToSize(reason, contentWidth - 10)
      const certLines = certs ? doc.splitTextToSize(`Credentials: ${certs}`, contentWidth - 10) : []
      const boxHeight = 16 + reasonLines.length * 4.4 + (certLines.length ? certLines.length * 4.2 + 2 : 0)

      ensureSpace(boxHeight + 4)

      doc.setFillColor(250, 248, 244)
      doc.setDrawColor(231, 229, 228)
      doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD')

      doc.setFillColor(6, 95, 70)
      doc.rect(margin, y, 1.8, boxHeight, 'F')

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10.5)
      doc.setTextColor(28, 25, 23)
      doc.text(`${idx + 1}. ${title}`, margin + 5, y + 6.5)

      if (salary) {
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(9)
        doc.setTextColor(180, 83, 9)
        doc.text(salary, pageWidth - margin - 4, y + 6.5, { align: 'right' })
      }

      let innerY = y + 12
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(68, 64, 60)
      for (const l of reasonLines) {
        doc.text(l, margin + 5, innerY)
        innerY += 4.4
      }
      if (certLines.length > 0) {
        innerY += 1
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(8.5)
        doc.setTextColor(6, 95, 70)
        for (const l of certLines) {
          doc.text(l, margin + 5, innerY)
          innerY += 4.2
        }
      }

      y += boxHeight + 4
    })
  }

  // ── 6. GROWTH WARNINGS & BLIND SPOTS ──
  const blindSpots = Array.isArray(analysis?.potential_blind_spots) ? analysis.potential_blind_spots : []
  if (blindSpots.length > 0) {
    drawSectionHeading('Growth Warnings & Blind Spots')
    for (const spot of blindSpots) {
      const txt = typeof spot === 'string' ? spot : Object.values(spot || {}).join(' - ')
      const isSevere = txt.toUpperCase().includes('SEVERE')
      drawParagraph(`- ${txt}`, 9.5, isSevere ? [185, 28, 28] : [68, 64, 60])
    }
    y += 2
  }

  // ── 7. IMMEDIATE ACTION PLAN ──
  if (action?.next_30_days || action?.next_90_days) {
    drawSectionHeading('Immediate Action Plan')
    if (action?.next_30_days) drawParagraph(`Next 30 Days: ${action.next_30_days}`, 9.5, [28, 25, 23])
    if (action?.next_90_days) drawParagraph(`Next 90 Days: ${action.next_90_days}`, 9.5, [28, 25, 23])
    if (action?.success_metric) drawParagraph(`Success Metric: ${action.success_metric}`, 9.5, [6, 95, 70])
    y += 2
  }

  // ── 8. INDIA VS ABROAD ──
  if (analysis?.india_vs_abroad_guidance) {
    drawSectionHeading('Geographic Routing (India vs. Abroad)')
    drawParagraph(analysis.india_vs_abroad_guidance)
    y += 2
  }

  // ── 9. 5-YEAR ROADMAP ──
  const years = [
    ['Year 1 - Foundation & Skill Launch', roadmap?.year_1],
    ['Year 2 - Skill Application & Execution', roadmap?.year_2],
    ['Year 3 - Market Acceleration', roadmap?.year_3],
    ['Year 4 - Strategic Positioning', roadmap?.year_4],
    ['Year 5 - Leadership & Mastery', roadmap?.year_5],
  ].filter(([, val]) => Boolean(val))

  if (years.length > 0) {
    drawSectionHeading('5-Year Career Architecture')
    for (const [label, body] of years) {
      const bodyLines = doc.splitTextToSize(cleanText(body), contentWidth - 10)
      const boxHeight = 11 + bodyLines.length * 4.4
      ensureSpace(boxHeight + 4)

      doc.setFillColor(255, 255, 255)
      doc.setDrawColor(214, 211, 209)
      doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD')

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9.5)
      doc.setTextColor(6, 95, 70)
      doc.text(label, margin + 4, y + 6)

      let innerY = y + 11
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(68, 64, 60)
      for (const l of bodyLines) {
        doc.text(l, margin + 4, innerY)
        innerY += 4.4
      }
      y += boxHeight + 3.5
    }
  }

  // Add page numbers to all pages
  const totalPages = doc.getNumberOfPages()
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p)
    addPageFooter(p, totalPages)
  }

  const safeName = studentName.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'Student'
  doc.save(`Vektor_AI_${safeName}_Roadmap.pdf`)
}
