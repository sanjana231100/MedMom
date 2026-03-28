import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Stethoscope } from 'lucide-react'

export default function SetupScreen({ onSave, initialData = null }) {
  const [name, setName] = useState(initialData?.name || '')
  const [age, setAge] = useState(initialData?.age || '')
  const [weight, setWeight] = useState(initialData?.weight || '')
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!name.trim()) e.name = 'Please enter your child\'s name'
    if (!age || isNaN(age) || Number(age) < 0 || Number(age) > 18) e.age = 'Enter a valid age (0–18)'
    if (!weight || isNaN(weight) || Number(weight) < 1) e.weight = 'Enter a valid weight in lbs'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({ name: name.trim(), age: Number(age), weight: Number(weight) })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'tween', duration: 0.35 }}
      style={{
        minHeight: '100svh',
        background: 'var(--color-bg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 24px',
        paddingBottom: 'calc(32px + env(safe-area-inset-bottom))',
      }}
    >
      {/* Logo */}
      <div style={{ marginBottom: 32, textAlign: 'center' }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'var(--color-primary)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', margin: '0 auto 16px',
          boxShadow: '0 8px 24px rgba(201,106,75,0.3)',
        }}>
          <Stethoscope size={36} color="white" />
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-text-dark)', margin: 0 }}>MedMom</h1>
        <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginTop: 6, lineHeight: 1.5 }}>
          {initialData ? "Update your child's profile" : "Let's set up your child's profile to get started"}
        </p>
      </div>

      {/* Form Card */}
      <div style={{
        width: '100%', maxWidth: 400,
        background: 'var(--color-white)', borderRadius: 24,
        padding: 24, boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
        border: '1px solid var(--color-border)',
      }}>
        <Field
          label="Child's Name"
          placeholder="e.g. Liam"
          value={name}
          onChange={setName}
          error={errors.name}
        />
        <Field
          label="Age (years)"
          placeholder="e.g. 3"
          value={age}
          onChange={setAge}
          error={errors.age}
          type="number"
          min="0"
          max="18"
        />
        <Field
          label="Weight (lbs)"
          placeholder="e.g. 32"
          value={weight}
          onChange={setWeight}
          error={errors.weight}
          type="number"
          min="1"
          last
        />
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleSave}
        style={{
          marginTop: 24, width: '100%', maxWidth: 400,
          background: 'var(--color-primary)', color: 'white',
          border: 'none', borderRadius: 16, padding: '16px 24px',
          fontSize: 16, fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(201,106,75,0.35)',
          minHeight: 52,
        }}
      >
        {initialData ? 'Save Changes' : 'Get Started'}
      </motion.button>
    </motion.div>
  )
}

function Field({ label, placeholder, value, onChange, error, type = 'text', min, max, last = false }) {
  return (
    <div style={{ marginBottom: last ? 0 : 20 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6, letterSpacing: '0.03em' }}>
        {label}
      </label>
      <input
        type={type}
        min={min}
        max={max}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          width: '100%', padding: '12px 14px',
          border: `1.5px solid ${error ? 'var(--color-urgency-red)' : 'var(--color-border)'}`,
          borderRadius: 12, background: error ? '#fff8f6' : 'var(--color-bg)',
          color: 'var(--color-text-dark)', outline: 'none',
          fontFamily: 'inherit', boxSizing: 'border-box',
          transition: 'border-color 0.2s',
        }}
        onFocus={e => { e.target.style.borderColor = 'var(--color-primary)' }}
        onBlur={e => { e.target.style.borderColor = error ? 'var(--color-urgency-red)' : 'var(--color-border)' }}
      />
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontSize: 12, color: 'var(--color-urgency-red)', marginTop: 4 }}
        >
          {error}
        </motion.p>
      )}
    </div>
  )
}
