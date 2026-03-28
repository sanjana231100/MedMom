import React, { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, History, User } from 'lucide-react'
import CheckScreen from './screens/CheckScreen'
import LogScreen from './screens/LogScreen'
import ProfileScreen from './screens/ProfileScreen'
import SetupScreen from './screens/SetupScreen'
import ResultScreen from './screens/ResultScreen'
import InstallBanner from './components/InstallBanner'

const TABS = [
  { id: 'check', label: 'Check', icon: Activity },
  { id: 'log', label: 'Log', icon: History },
  { id: 'profile', label: 'Profile', icon: User },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('check')
  const [profile, setProfile] = useState(null)
  const [result, setResult] = useState(null)
  const [log, setLog] = useState([])

  useEffect(() => {
    const savedProfile = localStorage.getItem('medmom_profile')
    if (savedProfile) setProfile(JSON.parse(savedProfile))
    const savedLog = localStorage.getItem('medmom_log')
    if (savedLog) setLog(JSON.parse(savedLog))
  }, [])

  const saveProfile = (p) => {
    setProfile(p)
    localStorage.setItem('medmom_profile', JSON.stringify(p))
  }

  const addLogEntry = (entry) => {
    const newLog = [entry, ...log]
    setLog(newLog)
    localStorage.setItem('medmom_log', JSON.stringify(newLog))
  }

  const handleResult = (res) => {
    setResult(res)
    addLogEntry(res)
  }

  const handleBackFromResult = () => setResult(null)

  if (!profile) {
    return <SetupScreen onSave={saveProfile} />
  }

  if (result) {
    return <ResultScreen result={result} onBack={handleBackFromResult} />
  }

  return (
    <div className="flex flex-col" style={{ minHeight: '100svh', background: 'var(--color-bg)' }}>
      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ type: 'tween', duration: 0.22, ease: 'easeInOut' }}
            style={{ height: '100%' }}
          >
            {activeTab === 'check' && <CheckScreen profile={profile} onResult={handleResult} />}
            {activeTab === 'log' && <LogScreen log={log} />}
            {activeTab === 'profile' && <ProfileScreen profile={profile} onSave={saveProfile} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Tab Bar */}
      <nav
        className="flex-shrink-0"
        style={{
          background: 'var(--color-white)',
          borderTop: '1px solid var(--color-border)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <div className="flex justify-around items-center h-14">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            const Icon = tab.icon
            return (
              <motion.button
                key={tab.id}
                whileTap={{ scale: 0.93 }}
                onClick={() => setActiveTab(tab.id)}
                className="flex flex-col items-center justify-center gap-0.5 relative"
                style={{
                  minHeight: 44, minWidth: 64,
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
                  background: 'none', border: 'none', cursor: 'pointer',
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="tab-indicator"
                    style={{
                      position: 'absolute', top: 0, left: 8, right: 8,
                      height: 2, background: 'var(--color-primary)', borderRadius: 4,
                    }}
                  />
                )}
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.04em' }}>{tab.label}</span>
              </motion.button>
            )
          })}
        </div>
      </nav>

      {/* PWA install prompt */}
      <InstallBanner />
    </div>
  )
}
