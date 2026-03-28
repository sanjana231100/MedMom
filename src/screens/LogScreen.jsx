import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, ClipboardList, AlertTriangle, Phone, Home } from 'lucide-react'

const URGENCY_CONFIG = {
  RED: { color: '#D36E52', bg: '#FFF3F0', border: '#f5c5b8', label: 'ER Now', icon: AlertTriangle },
  YELLOW: { color: '#C9921A', bg: '#FFFBF0', border: '#f0dfa0', label: 'Call Doctor', icon: Phone },
  GREEN: { color: '#5A8A4A', bg: '#F3F9F0', border: '#b8dca8', label: 'Home Care', icon: Home },
}

export default function LogScreen({ log }) {
  const [expandedId, setExpandedId] = useState(null)

  if (log.length === 0) {
    return (
      <div style={{ height: '100svh', display: 'flex', flexDirection: 'column' }}>
        <PageHeader title="Check Log" subtitle="Your symptom history" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center' }}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'var(--color-body-gray)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
            }}>
              <ClipboardList size={36} color="var(--color-text-muted)" />
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text-dark)', margin: '0 0 8px' }}>
              No checks yet
            </h3>
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5, maxWidth: 260 }}>
              When you check your child's symptoms, each result will be saved here for future reference.
            </p>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ height: '100svh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <PageHeader title="Check Log" subtitle={`${log.length} check${log.length !== 1 ? 's' : ''} recorded`} />

      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '8px 24px 32px' }}>
        {log.map((entry, i) => (
          <LogEntry
            key={entry.id}
            entry={entry}
            index={i}
            isExpanded={expandedId === entry.id}
            onToggle={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
          />
        ))}
      </div>
    </div>
  )
}

function LogEntry({ entry, index, isExpanded, onToggle }) {
  const config = URGENCY_CONFIG[entry.urgency] || URGENCY_CONFIG.GREEN
  const UrgencyIcon = config.icon

  const firstLine = entry.response
    .split('\n')
    .filter(l => l.trim() && !['GREEN', 'YELLOW', 'RED'].includes(l.trim().toUpperCase()))
    .find(l => l.trim().length > 0) || ''

  const date = new Date(entry.date)
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

  const sections = parseResponse(entry.response)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{
        background: 'var(--color-white)', borderRadius: 18,
        border: '1px solid var(--color-border)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        marginBottom: 12, overflow: 'hidden',
      }}
    >
      {/* Entry header */}
      <motion.button
        whileTap={{ scale: 0.99 }}
        onClick={onToggle}
        style={{
          width: '100%', padding: '16px', background: 'none', border: 'none',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12,
          textAlign: 'left',
        }}
      >
        {/* Urgency dot */}
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: config.bg, border: `1.5px solid ${config.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <UrgencyIcon size={16} color={config.color} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-dark)' }}>
              {entry.childName}
            </span>
            <span style={{
              fontSize: 11, fontWeight: 700, color: config.color,
              background: config.bg, border: `1px solid ${config.border}`,
              borderRadius: 6, padding: '2px 7px', letterSpacing: '0.05em',
            }}>
              {entry.urgency}
            </span>
          </div>
          <p style={{
            fontSize: 13, color: 'var(--color-text-muted)', margin: 0,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {firstLine}
          </p>
        </div>

        <div style={{ flexShrink: 0, textAlign: 'right' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-dark)', margin: 0 }}>{dateStr}</p>
          <p style={{ fontSize: 11, color: 'var(--color-text-muted)', margin: '2px 0 0' }}>{timeStr}</p>
        </div>

        <div style={{ flexShrink: 0, color: 'var(--color-text-muted)' }}>
          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </motion.button>

      {/* Expanded content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'tween', duration: 0.25 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--color-border)' }}>
              {entry.photoDataUrl && (
                <div style={{ paddingTop: 12, marginBottom: 12 }}>
                  <img
                    src={entry.photoDataUrl}
                    alt="Symptom photo"
                    style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 10, border: '2px solid var(--color-primary-light)' }}
                  />
                </div>
              )}
              <div style={{ paddingTop: entry.photoDataUrl ? 0 : 12 }}>
                {sections.map((section, i) => (
                  <div key={i} style={{ marginBottom: i < sections.length - 1 ? 12 : 0 }}>
                    {section.title && (
                      <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-primary)', letterSpacing: '0.06em', textTransform: 'uppercase', margin: '0 0 6px' }}>
                        {section.title}
                      </p>
                    )}
                    {section.content.map((line, j) => (
                      <p key={j} style={{
                        fontSize: 13, color: line.isDisclaimer ? 'var(--color-text-muted)' : 'var(--color-text-dark)',
                        margin: j === 0 ? 0 : '4px 0 0', lineHeight: 1.55,
                        fontStyle: line.isDisclaimer ? 'italic' : 'normal',
                      }}>
                        {line.text}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function PageHeader({ title, subtitle }) {
  return (
    <div style={{ padding: '52px 24px 16px', flexShrink: 0 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--color-text-dark)', margin: 0 }}>{title}</h1>
      <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '4px 0 0', fontWeight: 500 }}>{subtitle}</p>
    </div>
  )
}

function parseResponse(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean)
  const sections = []
  let currentSection = null
  let firstLineSkipped = false

  for (const line of lines) {
    if (!firstLineSkipped) {
      const upper = line.toUpperCase()
      if (upper === 'GREEN' || upper === 'YELLOW' || upper === 'RED') {
        firstLineSkipped = true
        continue
      }
      firstLineSkipped = true
    }

    const isTitle = line.startsWith("What this may indicate") ||
                    line.startsWith("About the photo") ||
                    line.startsWith("Dosage guidance") ||
                    line.startsWith("Watch for")

    const isDisclaimer = line.includes('not a medical diagnosis') || line.includes('consult your pediatrician')

    if (isTitle) {
      if (currentSection) sections.push(currentSection)
      currentSection = { title: line.replace(/[:']/g, '').trim(), content: [] }
    } else if (!currentSection) {
      currentSection = { title: null, content: [] }
      currentSection.content.push({
        text: line.startsWith('•') || line.startsWith('-') || line.startsWith('*') ? '· ' + line.replace(/^[•\-*]\s*/, '') : line,
        isDisclaimer,
      })
    } else {
      currentSection.content.push({
        text: line.startsWith('•') || line.startsWith('-') || line.startsWith('*') ? '· ' + line.replace(/^[•\-*]\s*/, '') : line,
        isDisclaimer,
      })
    }
  }

  if (currentSection) sections.push(currentSection)
  return sections
}
