import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Image, X, Stethoscope, AlertCircle, ChevronRight } from 'lucide-react'
import { callMiniMax } from '../api/minimax'

/* ---------- Body regions ---------- */
const BODY_REGIONS = {
  head: {
    label: 'Head & Face',
    symptoms: ['Fever', 'Ear Pain', 'Runny Nose', 'Eye Redness', 'Headache', 'Sore Throat'],
    color: '#C96A4B',
  },
  chest: {
    label: 'Chest & Throat',
    symptoms: ['Cough', 'Breathing Issues', 'Chest Pain', 'Wheezing'],
    color: '#D48060',
  },
  stomach: {
    label: 'Stomach & Belly',
    symptoms: ['Vomiting', 'Diarrhea', 'Stomach Pain', 'Loss of Appetite', 'Bloating'],
    color: '#C96A4B',
  },
  limbs: {
    label: 'Arms, Legs & Skin',
    symptoms: ['Rash', 'Swelling', 'Joint Pain', 'Fatigue', 'Spots / Hives'],
    color: '#D48060',
  },
}

const SYSTEM_PROMPT = `You are a calm, knowledgeable pediatric triage assistant. A parent will describe their child's symptoms and may include a photo of a rash or skin condition. Respond with the following structure: (1) Start with a one-word urgency label on its own line — either GREEN, YELLOW, or RED. GREEN means monitor at home. YELLOW means call your doctor today. RED means go to the ER immediately. (2) One sentence explaining the urgency level. (3) A section titled 'What this may indicate' with 3 bullet points explaining what the symptoms suggest. (4) If a photo is provided, add a section titled 'About the photo' with 2 sentences describing what you observe in the image and whether it looks concerning. (5) If fever is mentioned and weight is provided, add a section titled 'Dosage guidance' showing weight-appropriate acetaminophen and ibuprofen doses. (6) One sentence on what specific symptoms to watch for that would change the urgency level. Always end with exactly this line: 'This is not a medical diagnosis. Always consult your pediatrician.' Keep the full response under 200 words. Never be alarmist. Be warm, clear, and reassuring.`

const BODY_COLORS = {
  bg: '#F5F1E8',
  bodyLight: '#E5E6E4',
  bodyDark: '#D0D2CF',
  primary: '#C96A4B',
  primaryLight: '#E8A38D',
}

export default function CheckScreen({ profile, onResult }) {
  const [activeRegion, setActiveRegion] = useState(null)
  const [selectedSymptoms, setSelectedSymptoms] = useState([])
  const [extraText, setExtraText] = useState('')
  const [photo, setPhoto] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [step, setStep] = useState('map') // 'map' | 'region' | 'details'
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)

  const toggleSymptom = (s) => {
    setSelectedSymptoms(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    )
  }

  const handleRegionTap = (region) => {
    setActiveRegion(region)
    setStep('region')
  }

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setPhoto({ dataUrl: ev.target.result })
    reader.readAsDataURL(file)
  }

  const handleCheck = async () => {
    const symptomSummary = [
      ...selectedSymptoms,
      ...(extraText.trim() ? [extraText.trim()] : []),
    ].join(', ')

    if (!symptomSummary) {
      setError("Please tap a body area to select symptoms, or describe them below.")
      return
    }
    setError(null)
    setLoading(true)

    const userMessage = `My child ${profile.name} is ${profile.age} year(s) old and weighs ${profile.weight} lbs.\n\nSymptoms: ${symptomSummary}`

    try {
      const response = await callMiniMax(SYSTEM_PROMPT, userMessage, photo?.dataUrl || null)
      let text = response
      if (!text.includes('This is not a medical diagnosis')) {
        text += '\n\nThis is not a medical diagnosis. Always consult your pediatrician.'
      }

      const urgency = detectUrgency(text)
      onResult({
        id: Date.now(),
        date: new Date().toISOString(),
        childName: profile.name,
        age: profile.age,
        weight: profile.weight,
        symptoms: symptomSummary,
        photoDataUrl: photo?.dataUrl || null,
        response: text,
        urgency,
      })
    } catch (err) {
      console.error(err)
      setError('Something went wrong. Please try again or contact your doctor directly if this is urgent.')
    } finally {
      setLoading(false)
    }
  }

  const detectUrgency = (text) => {
    const firstLine = text.split('\n').find(l => l.trim().length > 0)?.trim().toUpperCase() || ''
    if (firstLine.startsWith('RED')) return 'RED'
    if (firstLine.startsWith('YELLOW')) return 'YELLOW'
    return 'GREEN'
  }

  const regionInfo = activeRegion ? BODY_REGIONS[activeRegion] : null
  const selectedCount = selectedSymptoms.length

  return (
    <div style={{ height: '100svh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--color-bg)' }}>
      {/* Header */}
      <div style={{ padding: '52px 24px 8px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--color-text-dark)', margin: 0 }}>MedMom</h1>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2, fontWeight: 500 }}>Pediatric Triage</p>
          </div>
          <ProfilePill profile={profile} />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 'map' || step === 'region' ? (
          <motion.div
            key="map-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
          >
            {/* Body map instruction */}
            <div style={{ padding: '8px 24px 4px', flexShrink: 0 }}>
              <p style={{ fontSize: 14, color: 'var(--color-text-muted)', margin: 0, fontWeight: 500 }}>
                {activeRegion
                  ? `${regionInfo.label} — tap symptoms below`
                  : `Tap where it hurts on ${profile.name}`}
              </p>
            </div>

            {/* Body map SVG — row: left=svg, right=region chips */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'row', overflow: 'hidden', padding: '0 16px', gap: 12 }}>
              {/* SVG Body */}
              <div style={{ width: 170, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <BodyMapSVG activeRegion={activeRegion} onTap={handleRegionTap} />
              </div>

              {/* Region chip panel */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8, overflow: 'hidden' }}>
                {activeRegion ? (
                  <>
                    <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-primary)', letterSpacing: '0.04em', textTransform: 'uppercase', margin: '0 0 4px' }}>
                      {regionInfo.label}
                    </p>
                    <div className="no-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 7, overflowY: 'auto' }}>
                      {regionInfo.symptoms.map(s => {
                        const active = selectedSymptoms.includes(s)
                        return (
                          <motion.button
                            key={s}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => toggleSymptom(s)}
                            style={{
                              padding: '9px 14px', borderRadius: 14,
                              border: `1.5px solid ${active ? 'var(--color-primary)' : 'var(--color-border)'}`,
                              background: active ? 'var(--color-primary)' : 'var(--color-white)',
                              color: active ? 'white' : 'var(--color-text-dark)',
                              fontSize: 13, fontWeight: 600, cursor: 'pointer',
                              textAlign: 'left', minHeight: 40,
                              transition: 'all 0.15s',
                            }}
                          >
                            {s}
                          </motion.button>
                        )
                      })}
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => { setActiveRegion(null); setStep('map') }}
                      style={{
                        marginTop: 4, padding: '8px 14px', borderRadius: 14,
                        border: '1.5px dashed var(--color-body-dark)',
                        background: 'none', color: 'var(--color-text-muted)',
                        fontSize: 12, fontWeight: 600, cursor: 'pointer',
                      }}
                    >
                      ← Other area
                    </motion.button>
                  </>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {Object.entries(BODY_REGIONS).map(([id, r]) => (
                      <motion.button
                        key={id}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleRegionTap(id)}
                        style={{
                          padding: '11px 14px', borderRadius: 14,
                          border: '1.5px solid var(--color-border)',
                          background: 'var(--color-white)',
                          color: 'var(--color-text-dark)',
                          fontSize: 13, fontWeight: 600, cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          minHeight: 44,
                        }}
                      >
                        <span>{r.label}</span>
                        <ChevronRight size={14} color="var(--color-text-muted)" />
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom bar */}
            <div style={{ padding: '12px 24px 12px', flexShrink: 0 }}>
              {selectedCount > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12,
                  }}
                >
                  {selectedSymptoms.map(s => (
                    <span key={s} style={{
                      padding: '5px 12px', borderRadius: 20,
                      background: 'var(--color-primary)', color: 'white',
                      fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6,
                    }}>
                      {s}
                      <button
                        onClick={() => toggleSymptom(s)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)', padding: 0, fontSize: 14, lineHeight: 1 }}
                      >×</button>
                    </span>
                  ))}
                </motion.div>
              )}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setStep('details')}
                style={{
                  width: '100%', padding: '15px', borderRadius: 18,
                  background: 'var(--color-primary)', color: 'white',
                  border: 'none', cursor: 'pointer', fontSize: 15, fontWeight: 700,
                  boxShadow: '0 4px 16px rgba(201,106,75,0.35)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
              >
                {selectedCount > 0 ? `Continue with ${selectedCount} symptom${selectedCount !== 1 ? 's' : ''}` : 'Add more details'}
                <ChevronRight size={18} />
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="details-view"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22 }}
            className="no-scrollbar"
            style={{ flex: 1, overflowY: 'auto', padding: '8px 24px 32px' }}
          >
            {/* Selected symptoms summary */}
            {selectedCount > 0 && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-primary)', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 8 }}>
                  Selected symptoms
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selectedSymptoms.map(s => (
                    <span key={s} style={{
                      padding: '6px 12px', borderRadius: 20,
                      background: 'var(--color-primary)', color: 'white',
                      fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6,
                    }}>
                      {s}
                      <button
                        onClick={() => toggleSymptom(s)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)', padding: 0, fontSize: 14, lineHeight: 1 }}
                      >×</button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Extra description */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8 }}>
                Anything else to add? (optional)
              </label>
              <textarea
                value={extraText}
                onChange={e => setExtraText(e.target.value)}
                placeholder={`e.g. "Fever since morning, hasn't eaten much..."`}
                rows={3}
                style={{
                  width: '100%', padding: '13px', borderRadius: 14,
                  border: '1.5px solid var(--color-border)',
                  background: 'var(--color-white)', color: 'var(--color-text-dark)',
                  fontFamily: 'inherit', resize: 'none', outline: 'none',
                  lineHeight: 1.5, boxSizing: 'border-box',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--color-primary)' }}
                onBlur={e => { e.target.style.borderColor = 'var(--color-border)' }}
              />
            </div>

            {/* Photo section */}
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8 }}>
                Add a photo <span style={{ fontWeight: 400 }}>(e.g. rash, skin condition)</span>
              </p>
              <AnimatePresence mode="wait">
                {photo ? (
                  <motion.div key="photo" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ position: 'relative', display: 'inline-block' }}>
                    <img src={photo.dataUrl} alt="Uploaded" style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 12, border: '2px solid var(--color-primary-light)' }} />
                    <button
                      onClick={() => setPhoto(null)}
                      style={{
                        position: 'absolute', top: -8, right: -8,
                        width: 24, height: 24, borderRadius: '50%',
                        background: 'var(--color-urgency-red)', color: 'white',
                        border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
                      }}
                    >×</button>
                  </motion.div>
                ) : (
                  <motion.div key="btns" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 10 }}>
                    <PhotoButton icon={<Camera size={16} />} label="Camera" onClick={() => cameraInputRef.current?.click()} />
                    <PhotoButton icon={<Image size={16} />} label="Gallery" onClick={() => fileInputRef.current?.click()} />
                  </motion.div>
                )}
              </AnimatePresence>
              <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileSelect} />
              <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handleFileSelect} />
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ padding: '12px 16px', borderRadius: 12, background: '#FFF3F0', border: '1px solid #f5c5b8', display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 16 }}
                >
                  <AlertCircle size={17} color="var(--color-urgency-red)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <p style={{ fontSize: 14, color: 'var(--color-urgency-red)', margin: 0, lineHeight: 1.5 }}>{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Back + Check buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => { setStep('map'); setError(null) }}
                style={{
                  padding: '15px 20px', borderRadius: 18,
                  border: '1.5px solid var(--color-border)',
                  background: 'var(--color-white)', color: 'var(--color-text-dark)',
                  fontSize: 14, fontWeight: 600, cursor: 'pointer',
                  minHeight: 52, flexShrink: 0,
                }}
              >
                ← Back
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleCheck}
                disabled={loading}
                style={{
                  flex: 1, padding: '15px', borderRadius: 18,
                  background: loading ? 'var(--color-primary-light)' : 'var(--color-primary)',
                  color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: 15, fontWeight: 700, minHeight: 52,
                  boxShadow: loading ? 'none' : '0 4px 20px rgba(201,106,75,0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  transition: 'background 0.2s',
                }}
              >
                {loading ? (
                  <>
                    <LoadingSpinner />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Stethoscope size={18} />
                    Check Symptoms
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- Body Map SVG ---------- */
function BodyMapSVG({ activeRegion, onTap }) {
  const REGIONS = {
    head: { highlight: activeRegion === 'head' },
    chest: { highlight: activeRegion === 'chest' },
    stomach: { highlight: activeRegion === 'stomach' },
    limbs: { highlight: activeRegion === 'limbs' },
  }

  const bodyLight = BODY_COLORS.bodyLight
  const bodyDark = BODY_COLORS.bodyDark
  const accent = BODY_COLORS.primary
  const accentLight = BODY_COLORS.primaryLight

  const fill = (region) =>
    activeRegion === region ? accentLight : bodyDark

  return (
    <svg
      viewBox="0 0 200 480"
      style={{ width: '100%', maxWidth: 160, filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.06))' }}
    >
      {/* Head */}
      <motion.g
        onClick={() => onTap('head')}
        style={{ cursor: 'pointer' }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Neck */}
        <rect x="87" y="93" width="26" height="30" rx="8" fill={fill('head')} />
        {/* Head circle */}
        <circle cx="100" cy="68" r="40" fill={fill('head')} />
        {activeRegion === 'head' && <circle cx="100" cy="68" r="40" fill="none" stroke={accent} strokeWidth="3" />}
        {/* Eyes */}
        <circle cx="87" cy="64" r="4" fill={activeRegion === 'head' ? accent : '#fff'} />
        <circle cx="113" cy="64" r="4" fill={activeRegion === 'head' ? accent : '#fff'} />
        {/* Smile */}
        <path d="M88 80 Q100 90 112 80" stroke={activeRegion === 'head' ? accent : '#b0b0aa'} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* Tap hint dot */}
        {!activeRegion && <circle cx="100" cy="68" r="6" fill={accent} opacity="0.3" />}
      </motion.g>

      {/* Torso */}
      <motion.g onClick={() => onTap('chest')} style={{ cursor: 'pointer' }} whileTap={{ scale: 0.97 }}>
        <rect x="62" y="122" width="76" height="76" rx="18" fill={fill('chest')} />
        {activeRegion === 'chest' && <rect x="62" y="122" width="76" height="76" rx="18" fill="none" stroke={accent} strokeWidth="3" />}
        {/* Chest lines */}
        <line x1="100" y1="132" x2="100" y2="190" stroke={activeRegion === 'chest' ? accent : '#c0c2bf'} strokeWidth="2" strokeDasharray="4 3" />
        {!activeRegion && <circle cx="100" cy="158" r="5" fill={accent} opacity="0.3" />}
      </motion.g>

      {/* Belly */}
      <motion.g onClick={() => onTap('stomach')} style={{ cursor: 'pointer' }} whileTap={{ scale: 0.97 }}>
        <rect x="66" y="198" width="68" height="60" rx="14" fill={fill('stomach')} />
        {activeRegion === 'stomach' && <rect x="66" y="198" width="68" height="60" rx="14" fill="none" stroke={accent} strokeWidth="3" />}
        {/* Belly button */}
        <circle cx="100" cy="225" r="5" fill={activeRegion === 'stomach' ? accent : '#b8b9b6'} />
        {!activeRegion && <circle cx="100" cy="225" r="5" fill={accent} opacity="0.3" />}
      </motion.g>

      {/* Left arm */}
      <motion.g onClick={() => onTap('limbs')} style={{ cursor: 'pointer' }} whileTap={{ scale: 0.97 }}>
        <path
          d="M65 128 Q38 148 32 195 Q30 218 44 225 Q52 200 60 165 L62 128Z"
          fill={fill('limbs')}
        />
        {activeRegion === 'limbs' && (
          <path d="M65 128 Q38 148 32 195 Q30 218 44 225 Q52 200 60 165 L62 128Z" fill="none" stroke={accent} strokeWidth="2.5" />
        )}
      </motion.g>

      {/* Right arm */}
      <motion.g onClick={() => onTap('limbs')} style={{ cursor: 'pointer' }} whileTap={{ scale: 0.97 }}>
        <path
          d="M135 128 Q162 148 168 195 Q170 218 156 225 Q148 200 140 165 L138 128Z"
          fill={fill('limbs')}
        />
        {activeRegion === 'limbs' && (
          <path d="M135 128 Q162 148 168 195 Q170 218 156 225 Q148 200 140 165 L138 128Z" fill="none" stroke={accent} strokeWidth="2.5" />
        )}
      </motion.g>

      {/* Left leg */}
      <motion.g onClick={() => onTap('limbs')} style={{ cursor: 'pointer' }} whileTap={{ scale: 0.97 }}>
        <path
          d="M68 256 L64 360 Q62 390 78 392 Q88 360 90 320 L96 256Z"
          fill={fill('limbs')}
        />
        {activeRegion === 'limbs' && (
          <path d="M68 256 L64 360 Q62 390 78 392 Q88 360 90 320 L96 256Z" fill="none" stroke={accent} strokeWidth="2.5" />
        )}
      </motion.g>

      {/* Right leg */}
      <motion.g onClick={() => onTap('limbs')} style={{ cursor: 'pointer' }} whileTap={{ scale: 0.97 }}>
        <path
          d="M132 256 L136 360 Q138 390 122 392 Q112 360 110 320 L104 256Z"
          fill={fill('limbs')}
        />
        {activeRegion === 'limbs' && (
          <path d="M132 256 L136 360 Q138 390 122 392 Q112 360 110 320 L104 256Z" fill="none" stroke={accent} strokeWidth="2.5" />
        )}
      </motion.g>

      {/* Hint text if nothing selected */}
      {!activeRegion && (
        <>
          <text x="100" y="440" textAnchor="middle" fontSize="11" fill="#8A837E" fontWeight="600">Tap to select</text>
        </>
      )}
    </svg>
  )
}

function ProfilePill({ profile }) {
  const initials = profile.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      background: 'var(--color-white)', padding: '7px 13px 7px 7px',
      borderRadius: 24, border: '1px solid var(--color-border)',
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    }}>
      <div style={{
        width: 26, height: 26, borderRadius: '50%',
        background: 'var(--color-primary-subtle)', border: '1.5px solid var(--color-primary-light)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, fontWeight: 700, color: 'var(--color-primary)',
      }}>
        {initials}
      </div>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-dark)' }}>
        {profile.name}, {profile.age}y · {profile.weight}lb
      </span>
    </div>
  )
}

function PhotoButton({ icon, label, onClick }) {
  return (
    <motion.button
      whileTap={{ scale: 0.93 }}
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 7,
        padding: '9px 16px', borderRadius: 12,
        border: '1.5px dashed var(--color-body-dark)',
        background: 'var(--color-white)', cursor: 'pointer',
        color: 'var(--color-text-muted)', fontSize: 13, fontWeight: 600,
        minHeight: 40,
      }}
    >
      {icon}{label}
    </motion.button>
  )
}

function LoadingSpinner() {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      style={{
        width: 16, height: 16, borderRadius: '50%',
        border: '2px solid rgba(255,255,255,0.35)',
        borderTopColor: 'white',
      }}
    />
  )
}
