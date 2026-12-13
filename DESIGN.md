# DESIGN.md — Kwendi

One page of rules. If a screen breaks a rule here, the screen is wrong.

## 1. Colour

The ten approved hexes stay as the `500` step. Everything else is derived.
Tokens live in `src/index.css` (`--k-*`) and are exposed to Tailwind as `k-*`
(see `tailwind.config.ts`).

| Token | Use | Never |
|---|---|---|
| `k-paper` | app background | inside cards |
| `k-surface` | cards, sheets, bars | behind page sections |
| `k-sunken` | inactive tracks, disabled fills, previews | text containers |
| `k-ink` | headings, values | long body copy over colour |
| `k-ink-muted` | body, secondary text | labels under 12 px |
| `k-ink-subtle` | eyebrows, metadata | anything a user must read first |
| `k-line` / `k-line-strong` | dividers, borders, 3D edges | text |
| `k-red-600` | primary CTA fill only | body text |
| `k-red-700` | red text, pressed CTA | light fills |
| `k-green-500` / `k-green-800` | correct feedback fill / its text | green text on paper |
| `k-yellow-500` / `k-yellow-800` | reward fill / its text | yellow text on paper |
| `k-blue-500` / `k-blue-700` | info fill / info text + focus ring | — |
| `k-brown`, `k-orange` | warm tints, illustration | UI borders |

How much of each hue: **one filled accent per viewport**. Red is the action,
green is success, yellow is reward, blue is information. Neutrals carry the rest.

Contrast: body and UI text ≥ 4.5:1, large text and UI edges ≥ 3:1. The brand
hexes fail as text on paper — use the `-text` step (`600`/`700`/`800`).

Never use colour alone for status. Pair it with an icon and a word.

## 2. Type

Nunito only. Weights 700 and 800. Loaded sizes: `k-display`, `k-h1`, `k-h2`,
`k-h3`, `k-body` (16), `k-body-sm` (14), `k-caption` (12), `k-overline` (12,
uppercase, tracking .08em), `k-num` (tabular).

- Floor: 12 px native, 14 px web body. No `text-[10px]`.
- Measure: 60–75 characters. Reading screens use `.app-shell--reading`.
- One heading per screen. Eyebrows are labels, not headings.

## 3. Space, radius, elevation

- Space: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 only.
- Radius: `k-sm` 8, `k-md` 16, `k-lg` 24, `k-pill`. No other values.
- Elevation: three tokens. `k-rest` on cards, `[0_4px_0_…]` on buttons,
  `k-overlay` on dialogs only. Shadows are palette-tinted, never black.
- Tap targets ≥ 48 dp, 8 dp apart. Primary action sits in the thumb zone.

## 4. Motion

`120ms` press, `200ms` state change, `320ms` entrance. Easing
`--k-ease-standard`. Motion shows progress or feedback, never decorates.
Every animation respects `prefers-reduced-motion` / `useReducedMotion`.

## 5. Icons

One set: `KwendiIcon` for brand marks (flame, heart, chest, book, diamond) and
`lucide-react` for UI actions, stroke 2.5, `currentColor`. No emoji as UI.
Sizes: 16 (inline), 20 (buttons), 24 (nav), 28+ (hero).

## 6. Copy

European/Angolan Portuguese, second person "tu", one tone: warm, direct,
never guilt-tripping. Verbs first on buttons ("Continuar", "Começar lição").
Capitalisation: sentence case, except eyebrows. No raw keys, no placeholder text.

## 7. Do / don't

```tsx
// do
<Button block>Continuar</Button>
<Card tone="raised" className="p-4">…</Card>
<span className="k-caption text-k-ink-muted">{n} de {m} lições</span>

// don't
<button className="btn-duo" style={{ background: "#86D05D", color: "#fff" }}>Continuar</button>
<p className="text-[10px] text-gray-500">10 lições</p>
```

- Do: one primary action, pinned where the thumb is.
- Don't: two competing filled buttons in one viewport.
- Do: reserve space for feedback so the CTA never moves.
- Don't: full-screen blocking modals for correct/incorrect feedback.
- Do: skeleton for loading, retry for errors, next action for empty.
- Don't: spinners on a whole screen.
