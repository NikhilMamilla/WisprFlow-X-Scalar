import type { CSSProperties } from 'react'

// Floating hello-stickers, one per language — no label, just the greeting
// itself, each with its own accent color and a slight tilt like a sticker
// dropped onto the screen. On wide screens they scatter around the hero;
// on narrow phones (most of this app's actual audience) they stay a simple
// centered row so they never cover the language buttons.
const GREETINGS = [
  { word: 'नमस्ते', top: '8%', left: '10%', rotate: -7, accent: 'var(--mint)' },
  { word: 'నమస్కారం', top: '14%', left: '74%', rotate: 5, accent: 'var(--lavender)' },
  { word: 'Namaste', top: '66%', left: '80%', rotate: -4, accent: 'var(--orange)' },
]

export default function HelloBubbles() {
  return (
    <div className="hello-bubbles" aria-hidden="true">
      {GREETINGS.map((g, i) => (
        <span
          key={g.word}
          className="hello-bubble"
          style={
            {
              top: g.top,
              left: g.left,
              '--bubble-accent': g.accent,
              '--bubble-rotate': `${g.rotate}deg`,
              animationDelay: `${i * 0.6}s`,
            } as CSSProperties
          }
        >
          {g.word}
        </span>
      ))}
    </div>
  )
}
