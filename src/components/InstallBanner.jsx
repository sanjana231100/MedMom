import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, X } from 'lucide-react'

/**
 * Shows:
 * 1. On Android/Chrome — a native "Add to Home Screen" prompt via beforeinstallprompt
 * 2. On iOS Safari — a manual instruction banner (iOS doesn't support beforeinstallprompt)
 */
export default function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showIOSHint, setShowIOSHint] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    // Already installed (standalone mode)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true)
      return
    }

    const dismissed = localStorage.getItem('medmom_install_dismissed')
    if (dismissed) return

    // Android / Chrome
    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)

    // iOS detection
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
    if (isIOS && isSafari) {
      // Show iOS hint after 3s
      const t = setTimeout(() => setShowIOSHint(true), 3000)
      return () => { clearTimeout(t); window.removeEventListener('beforeinstallprompt', handler) }
    }

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    setDeferredPrompt(null)
    if (outcome === 'accepted') setInstalled(true)
  }

  const handleDismiss = () => {
    setDismissed(true)
    setShowIOSHint(false)
    localStorage.setItem('medmom_install_dismissed', '1')
  }

  if (installed || dismissed) return null

  const show = deferredPrompt || showIOSHint

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 260 }}
          style={{
            position: 'fixed', bottom: 'calc(64px + env(safe-area-inset-bottom))',
            left: 16, right: 16, zIndex: 999,
            background: 'var(--color-text-dark)', borderRadius: 20,
            padding: '16px 16px 16px 18px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.22)',
            display: 'flex', alignItems: 'center', gap: 14,
          }}
        >
          <div style={{
            width: 44, height: 44, borderRadius: 12, flexShrink: 0,
            background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Download size={22} color="white" />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: 'white', margin: 0 }}>
              Add MedMom to your home screen
            </p>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', margin: '3px 0 0', lineHeight: 1.4 }}>
              {showIOSHint
                ? 'Tap the Share button below, then "Add to Home Screen"'
                : 'Install for instant access — no App Store needed'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            {deferredPrompt && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleInstall}
                style={{
                  padding: '8px 14px', borderRadius: 12,
                  background: 'var(--color-primary)', color: 'white',
                  border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 700,
                }}
              >
                Install
              </motion.button>
            )}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleDismiss}
              style={{
                width: 32, height: 32, borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)', border: 'none',
                color: 'rgba(255,255,255,0.7)', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <X size={16} />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
