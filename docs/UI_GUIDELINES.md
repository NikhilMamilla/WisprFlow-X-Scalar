# UI guidelines

The rules the screens follow. They are checked by hand in a browser at the sizes listed below.

## Type scale (rem, so browser zoom works)
| Token | Size | Use |
| --- | --- | --- |
| `--fs-display` | 2rem (2.5rem from 768px) | landing and screen headline |
| `--fs-h2` | 1.5rem | section and results headings |
| `--fs-question` | 1.5rem | the one question on screen |
| `--fs-h3` | 1.25rem | card titles |
| `--fs-body` | 1.25rem (20px) | main text — the baseline for this audience |
| `--fs-small` | 1.125rem | secondary text, hints |
| `--fs-meta` | 1rem | labels, dates, eyebrows (never smaller) |

Hindi and Telugu get line-height 1.65 and are never uppercased or letter-spaced.

## Spacing and shape
- 8px grid: `--sp-1` (8px) to `--sp-8` (64px).
- One card radius (16px), one pill radius, one shadow.

## Interaction
- Targets are at least 48px high with 8px between them; primary buttons are 56px.
- Visible 3px focus ring on everything focusable.
- One primary action per screen. Haan and Nahi have equal visual weight.
- Focus moves to the screen heading on every screen change; the question is in a polite live region.
- Honour `prefers-reduced-motion`.

## Layout
- The shell is header / screen / footer and is exactly one viewport (`100dvh`) when the content fits.
- Voice screens (language, mode, story, read-back, question, conflict) must not scroll.
- The language screen and the Talk/Type screen each offer exactly two or four large, equally weighted choices — never a default the person can fall into by accident.
- The Scheme Explorer is the one screen that may scroll and hold a grid: filters sit in a sticky 280px column from 900px, collapse behind a single 48px button below that, and cards are one column on a phone and two from 600px — never three. At 20px body text a third column at 1440px squeezed card copy to a few words a line and cut the benefit short; two 412px columns read far better and leave no orphan card on a seven-scheme list.
- No horizontal scroll down to 320px. No inner scroll areas. No element overlaps another.
- No `position: fixed` except the skip link.

## Colour
- Only the tokens in `theme.css`. Body text contrast at least 4.5:1.
- Status is always written out, never colour alone.

## Sizes checked
320, 375, 430, 768, 1024, 1440 and 1920 px wide. Both browser specs
(`e2e/haq-bolo.spec.ts`, `e2e/explore.spec.ts`) assert there is no horizontal
overflow at each width, that the two mode cards stay a usable tap target at 320px,
and that an explorer card stays at least 200×96px at every width.
