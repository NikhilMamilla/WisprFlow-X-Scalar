import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Lets an ngrok HTTPS tunnel reach the dev server for phone mic testing
    // (Chrome refuses getUserMedia/SpeechRecognition on a non-HTTPS, non-localhost origin).
    allowedHosts: ['.ngrok-free.dev', '.ngrok-free.app'],
  },
})
