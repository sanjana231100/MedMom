/**
 * MiniMax API integration
 * Reads VITE_MINIMAX from the Vite environment.
 */

const BASE = 'https://api.minimaxi.chat/v1'

function getKey() {
  const k = import.meta.env.VITE_MINIMAX
  if (!k) throw new Error('MINIMAX API key not configured. Please add MINIMAX in Environment Variables.')
  return k
}

/**
 * Chat completion — supports optional image (base64 data URL).
 * MiniMax MiniMax-Text-01 accepts image_url content blocks.
 */
export async function callMiniMax(systemPrompt, userMessage, imageDataUrl = null) {
  const apiKey = getKey()

  const userContent = [{ type: 'text', text: userMessage }]

  if (imageDataUrl) {
    userContent.push({
      type: 'image_url',
      image_url: { url: imageDataUrl }, // pass the full data URL directly
    })
  }

  const body = {
    model: 'MiniMax-Text-01',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    temperature: 0.4,
    max_tokens: 500,
  }

  const res = await fetch(`${BASE}/text/chatcompletion_v2`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const msg = await res.text()
    console.error('MiniMax chat error', res.status, msg)
    throw new Error(`MiniMax API error: ${res.status}`)
  }

  const data = await res.json()
  const text = data?.choices?.[0]?.message?.content
  if (!text) throw new Error('Empty response from MiniMax')
  return text
}

/**
 * Text-to-speech — returns an audio Blob.
 * MiniMax t2a_v2 returns { data: { audio: '<hex string>' } }
 */
export async function callMiniMaxTTS(text) {
  const apiKey = getKey()

  // Strip the disclaimer line — TTS should read the clinical content only
  const cleaned = text
    .replace(/This is not a medical diagnosis\..*/s, '')
    .trim()
    .slice(0, 1200)

  const body = {
    model: 'speech-02-hd',
    text: cleaned,
    voice_setting: {
      voice_id: 'female-shaun',
      speed: 0.9,
      vol: 1.0,
      pitch: 0,
    },
    audio_setting: {
      sample_rate: 32000,
      bitrate: 128000,
      format: 'mp3',
    },
  }

  const res = await fetch(`${BASE}/t2a_v2`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const msg = await res.text()
    console.error('MiniMax TTS error', res.status, msg)
    throw new Error(`TTS API error: ${res.status}`)
  }

  const data = await res.json()
  const audioHex = data?.data?.audio

  if (!audioHex) {
    // Some versions return base64 in a different field
    const audioB64 = data?.audio_file
    if (audioB64) return b64ToBlob(audioB64)
    throw new Error('No audio data in TTS response')
  }

  // MiniMax returns hex-encoded PCM/MP3
  return hexToBlob(audioHex)
}

/* ---------- helpers ---------- */

function hexToBlob(hex) {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16)
  }
  return new Blob([bytes], { type: 'audio/mpeg' })
}

function b64ToBlob(b64) {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes], { type: 'audio/mpeg' })
}
