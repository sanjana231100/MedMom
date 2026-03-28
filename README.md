# MedMom 🩺

AI-powered pediatric triage assistant for parents. Describe your child's symptoms, upload a photo of a rash or skin condition, and get an instant structured response — urgency level, possible causes, weight-based medication dosage guidance, and a read-aloud audio summary powered by MiniMax API.

## Live App

🔗 [medmom.vercel.app](https://medmom.vercel.app)

## Features

- Symptom input with quick-select chips (Fever, Rash, Cough, and more)
- Photo upload or camera capture for rash and skin analysis
- AI triage response with GREEN / YELLOW / RED urgency levels
- Weight-based acetaminophen and ibuprofen dosage guidance
- MiniMax TTS reads the response aloud in a calm voice
- Copy or share a plain-text summary directly with your doctor
- Full symptom history log stored locally
- Works as a PWA — add to home screen on any device

## Tech Stack

- React + Vite
- MiniMax API (multimodal chat completion + TTS)
- Deployed on Vercel

## Getting Started
```bash
npm install
npm run dev
```

Add your MiniMax API key to a `.env` file:
```
VITE_MINIMAX_API_KEY=your_key_here
```

## Disclaimer

MedMom is not a substitute for professional medical advice. Always consult your pediatrician for a definitive diagnosis.
