import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft, Copy, Share2, CheckCircle, Square, Play,
  Volume2, VolumeX, AlertTriangle, Phone, Home
} from 'lucide-react'
import { callMiniMaxTTS } from '../api/minimax'

const URGENCY_CONFIG = {
  RED: {
    color: '#D36E52',
    bg: '#FFF3F0',
    border: '#f5c5b8',
    label: 'Go to ER Now',
    icon: AlertTriangle,
    description: 'This requires immediate emergency care.',
  },
  YELLOW: {
    color: '#C9921A',
    bg: '#FFFBF0',
    border: '#f0dfa0',
    label: 'Call Doctor Today',
    icon: Phone,
    description: 'Schedule a call with your pediatrician today.',
  },
  GREEN: {
    color: '#5A8A4A',
    bg: '#F3F9F0',
    border: '#b8dca8',
    label: 'Monitor at Home',
    icon: Home,
    description: 'Keep an eye on symptoms from home.',
  },
}

export default function ResultScreen({ result, onBack }) {
  const [copied, setCopied] = useState(false)
  const [audioState, setAudioState] = useState('idle') // idle | loading | playing | stopped | error
  const audioRef = useRef(null)
  const audioBlobUrl = useRef(null)

  const config = URGENCY_CONFIG[result.urgency] || URGENCY_CONFIG.GREEN
  const UrgencyIcon = config.icon

  // Auto-play TTS when screen mounts
  useEffect(() => {
    startTTS()
    return () => {
      stopAudio()
    }
  }, [])

  const startTTS = async () => {
    setAudioState('loading')
    try {
      const blob = await callMiniMaxTTS(result.response)
      const url = URL.createObjectURL(blob)
      audioBlobUrl.current = url
      const audio = new Audio(url)
      audioRef.current = audio
      audio.onended = () => setAudioState('stopped')
      audio.onerror = () => setAudioState('error')
      await audio.play()
      setAudioState('playing')
    } catch (err) {
      console.error('TTS error:', err)
      setAudioState('error')
    }
  }

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (audioBlobUrl.current) {
      URL.revokeObjectURL(audioBlobUrl.current)
      audioBlobUrl.current = null
    }
    setAudioState('stopped')
  }

  const handleCopy = async () => {
    const text = formatForShare(result)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleShare = async () => {
    const text = formatForShare(result)
    if (navigator.share) {
      try {
        await navigator.share({ title: 'MedMom Symptom Check', text })
      } catch {}
    } else {
      handleCopy()
    }
  }

  const formatForShare = (r) => {
    const date = new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    return `MedMom Symptom Check — ${r.childName}\n${date}\n\nUrgency: ${r.urgency}\n\n${r.response}`
  }

  const sections = parseResponse(result.response)

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ type: 'tween', duration: 0.3 }}
      style={{ minHeight: '100svh', background: 'var(--color-bg)', display: 'flex', flexDirection: 'column' }}
    >
      {/* Header */}
      <div style={{ padding: '52px 24px 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => { stopAudio(); onBack() }}
            style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'var(--color-white)', border: '1px solid var(--color-border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
            }}
          >
            <ChevronLeft size={20} color="var(--color-text-dark)" />
          </motion.button>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text-dark)', margin: 0 }}>
              {result.childName}'s Check
            </h2>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
              {new Date(result.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        {/* Urgency Badge */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          style={{
            background: config.bg, border: `1.5px solid ${config.border}`,
            borderRadius: 20, padding: '16px 20px',
            display: 'flex', alignItems: 'center', gap: 14,
          }}
        >
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: config.color, display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexShrink: 0,
            boxShadow: `0 4px 12px ${config.color}40`,
          }}>
            <UrgencyIcon size={22} color="white" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                fontSize: 13, fontWeight: 800, color: config.color,
                letterSpacing: '0.08em',
              }}>
                {result.urgency}
              </span>
              <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-dark)' }}>
                {config.label}
              </span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
              {config.description}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Scrollable content */}
      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 24px' }}>

        {/* Audio indicator */}
        <AudioIndicator state={audioState} onStop={stopAudio} onPlay={startTTS} />

        {/* Photo thumbnail */}
        {result.photoDataUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            style={{ marginBottom: 16 }}
          >
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8 }}>Photo analyzed</p>
            <img
              src={result.photoDataUrl}
              alt="Symptom photo"
              style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 12, border: '2px solid var(--color-primary-light)' }}
            />
          </motion.div>
        )}

        {/* Response sections */}
        {sections.map((section, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.07 }}
            style={{
              background: 'var(--color-white)', borderRadius: 16,
              padding: '16px', marginBottom: 12,
              border: '1px solid var(--color-border)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}
          >
            {section.title && (
              <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 8, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                {section.title}
              </p>
            )}
            {section.content.map((line, j) => (
              <p key={j} style={{
                fontSize: 14, color: line.isDisclaimer ? 'var(--color-text-muted)' : 'var(--color-text-dark)',
                margin: j === 0 ? 0 : '6px 0 0',
                lineHeight: 1.6,
                fontStyle: line.isDisclaimer ? 'italic' : 'normal',
                fontWeight: line.isBold ? 600 : 400,
              }}>
                {line.text}
              </p>
            ))}
          </motion.div>
        ))}

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 32, marginTop: 4 }}>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={handleCopy}
            style={{
              flex: 1, padding: '13px', borderRadius: 14,
              border: '1.5px solid var(--color-border)',
              background: copied ? 'var(--color-urgency-green)' : 'var(--color-white)',
              color: copied ? 'white' : 'var(--color-text-dark)',
              cursor: 'pointer', display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 8, fontSize: 14, fontWeight: 600,
              minHeight: 48, transition: 'all 0.2s',
            }}
          >
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.span key="copied" initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle size={16} />
                  Copied!
                </motion.span>
              ) : (
                <motion.span key="copy" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Copy size={16} />
                  Copy Summary
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={handleShare}
            style={{
              flex: 1, padding: '13px', borderRadius: 14,
              background: 'var(--color-primary)', color: 'white',
              border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 8, fontSize: 14, fontWeight: 600, minHeight: 48,
              boxShadow: '0 4px 14px rgba(201,106,75,0.35)',
            }}
          >
            <Share2 size={16} />
            Share with Doctor
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}

function AudioIndicator({ state, onStop, onPlay }) {
  if (state === 'idle') return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        background: 'var(--color-white)', borderRadius: 14,
        padding: '12px 16px', marginBottom: 16,
        border: '1px solid var(--color-border)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
      }}
    >
      {state === 'loading' && (
        <>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid var(--color-body-gray)', borderTopColor: 'var(--color-primary)' }}
          />
          <span style={{ fontSize: 13, color: 'var(--color-text-muted)', flex: 1 }}>Preparing audio readout...</span>
        </>
      )}
      {state === 'playing' && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 24 }}>
            {[...Array(7)].map((_, i) => (
              <div key={i} className="wave-bar" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
          <span style={{ fontSize: 13, color: 'var(--color-text-dark)', fontWeight: 600, flex: 1 }}>
            Playing response aloud
          </span>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onStop}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'var(--color-primary-subtle)', border: '1px solid var(--color-primary-light)',
              borderRadius: 10, padding: '6px 12px', cursor: 'pointer',
              fontSize: 13, fontWeight: 600, color: 'var(--color-primary)',
            }}
          >
            <Square size={12} fill="currentColor" />
            Stop
          </motion.button>
        </>
      )}
      {state === 'stopped' && (
        <>
          <VolumeX size={18} color="var(--color-text-muted)" />
          <span style={{ fontSize: 13, color: 'var(--color-text-muted)', flex: 1 }}>Audio stopped</span>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onPlay}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'var(--color-primary-subtle)', border: '1px solid var(--color-primary-light)',
              borderRadius: 10, padding: '6px 12px', cursor: 'pointer',
              fontSize: 13, fontWeight: 600, color: 'var(--color-primary)',
            }}
          >
            <Play size={12} />
            Replay
          </motion.button>
        </>
      )}
      {state === 'error' && (
        <>
          <VolumeX size={18} color="var(--color-text-muted)" />
          <span style={{ fontSize: 13, color: 'var(--color-text-muted)', flex: 1 }}>Audio unavailable</span>
        </>
      )}
    </motion.div>
  )
}

function parseResponse(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean)
  const sections = []
  let currentSection = null
  let firstLineSkipped = false

  for (const line of lines) {
    // Skip the urgency level line (first non-empty line)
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
      // First section (urgency explanation + bullets)
      if (sections.length === 0) {
        currentSection = { title: 'Assessment', content: [] }
      } else {
        currentSection = { title: null, content: [] }
      }
      currentSection.content.push({
        text: line.startsWith('•') || line.startsWith('-') || line.startsWith('*') ? '· ' + line.replace(/^[•\-*]\s*/, '') : line,
        isDisclaimer,
        isBold: false,
      })
    } else {
      currentSection.content.push({
        text: line.startsWith('•') || line.startsWith('-') || line.startsWith('*') ? '· ' + line.replace(/^[•\-*]\s*/, '') : line,
        isDisclaimer,
        isBold: isDisclaimer,
      })
    }
  }

  if (currentSection) sections.push(currentSection)

  // If disclaimer isn't in any section, add it
  const hasDisclaimer = sections.some(s => s.content.some(c => c.isDisclaimer))
  if (!hasDisclaimer) {
    sections.push({
      title: null,
      content: [{ text: 'This is not a medical diagnosis. Always consult your pediatrician.', isDisclaimer: true, isBold: true }],
    })
  }

  return sections
}
