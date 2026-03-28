import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Edit3, Scale, Calendar, Stethoscope, ChevronRight, ShieldCheck } from 'lucide-react'
import SetupScreen from './SetupScreen'

export default function ProfileScreen({ profile, onSave }) {
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <SetupScreen
        initialData={profile}
        onSave={(updated) => {
          onSave(updated)
          setEditing(false)
        }}
      />
    )
  }

  const initials = profile.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div style={{ height: '100svh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '52px 24px 16px', flexShrink: 0 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--color-text-dark)', margin: 0 }}>Profile</h1>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '4px 0 0', fontWeight: 500 }}>Your child's information</p>
      </div>

      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 24px 32px' }}>
        {/* Avatar card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'var(--color-white)', borderRadius: 24,
            padding: '28px 24px', marginBottom: 16,
            border: '1px solid var(--color-border)',
            boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-primary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, fontWeight: 800, color: 'white',
            boxShadow: '0 8px 24px rgba(201,106,75,0.3)',
            marginBottom: 16,
          }}>
            {initials}
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-text-dark)', margin: '0 0 4px' }}>
            {profile.name}
          </h2>
          <p style={{ fontSize: 14, color: 'var(--color-text-muted)', margin: 0 }}>
            {profile.age} year{profile.age !== 1 ? 's' : ''} old
          </p>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => setEditing(true)}
            style={{
              marginTop: 20, display: 'flex', alignItems: 'center', gap: 8,
              padding: '11px 24px', borderRadius: 14,
              border: '1.5px solid var(--color-primary)',
              background: 'var(--color-primary-subtle)',
              color: 'var(--color-primary)', cursor: 'pointer',
              fontSize: 14, fontWeight: 700,
              minHeight: 44,
            }}
          >
            <Edit3 size={16} />
            Edit Profile
          </motion.button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr',
            gap: 12, marginBottom: 16,
          }}
        >
          <StatCard
            icon={<Calendar size={20} color="var(--color-primary)" />}
            label="Age"
            value={`${profile.age} yr${profile.age !== 1 ? 's' : ''}`}
          />
          <StatCard
            icon={<Scale size={20} color="var(--color-primary)" />}
            label="Weight"
            value={`${profile.weight} lbs`}
          />
        </motion.div>

        {/* Disclaimer card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          style={{
            background: 'var(--color-primary-subtle)', borderRadius: 18,
            padding: '16px', border: '1px solid var(--color-primary-light)',
          }}
        >
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <ShieldCheck size={22} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-primary)', margin: '0 0 6px' }}>
                About MedMom
              </p>
              <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.6 }}>
                MedMom provides general triage guidance to help parents make informed decisions. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult your pediatrician for medical concerns.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value }) {
  return (
    <div style={{
      background: 'var(--color-white)', borderRadius: 18,
      padding: '18px 16px', border: '1px solid var(--color-border)',
      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    }}>
      <div style={{ marginBottom: 10 }}>{icon}</div>
      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', margin: '0 0 4px', letterSpacing: '0.04em' }}>{label}</p>
      <p style={{ fontSize: 22, fontWeight: 800, color: 'var(--color-text-dark)', margin: 0 }}>{value}</p>
    </div>
  )
}
