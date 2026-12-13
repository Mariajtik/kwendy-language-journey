# AUDIT.md — Kwendi UX/UI audit (Phase 0 + 1 proposal)

Repo: `Mariajtik/kwendi-language-journey` · Branch `main` · Date 2026-12-12
Scope read: `src/App.tsx`, `src/index.css`, `tailwind.config.ts`, `src/screens/*` (34),
`src/components/*` (69), `src/i18n/*`.

---

## 1. Project Map

**Stack.** Vite 5 + React 18.3 + TypeScript 5.8. Styling: Tailwind 3.4 with shadcn/ui
(Radix) primitives in `src/components/ui` (48 files). Router: `react-router-dom` 6.30,
flat route table in `src/App.tsx:139-219`, wrapped in `AnimatePresence`.
State: React context (`AuthContext`, `PremiumContext`, `AcessibilidadeContext`) + local
hooks (`src/hooks/useSaldo`, `useProgresso`, `useOfensiva`, `useMissoes`, …) + Supabase.
Data fetching: `@tanstack/react-query` is installed and mounted but screens call
Supabase directly (e.g. `src/screens/HomeScreen.tsx:158`).
Icons: custom `KwendiIcon` sprite (`src/components/icons/KwendiIcon.tsx`) **and**
`lucide-react` in the same screens. Font: Nunito only, **5 weights** (400/600/700/800/900)
loaded from Google Fonts (`src/index.css:1`). Motion: framer-motion. Sound: `canvas-confetti`,
`src/lib/sfx`. Build target also ships to Capacitor (Android/iOS).

**Screens (34 + 6 admin).** Splash `/` · Apresentation · Features · Welcome · SignupFlow ·
Login · Forgot/Reset password · Auth OTP · Verify email · Auth callback · Processing ·
Nivelamento · Stealth · **Home** `/home` · **Lesson** `/lesson/:id` · Profile · Definicoes ·
Conta · Notificacoes · Acessibilidade · Idioma · Estatisticas · Sobre · Missoes · Historias ·
HistoriaDetalhe · HistoriaLeitura · HistoriaFim · Curiosidades · Secao `:tipo` · Loja ·
Dicionario · Caderno · KwendiChat (IA) · Fronteiras intro/jogo/result · Privacy · Terms ·
NotFound. Admin under secret route `/grupo16Kwendi` (6 screens).
State: mostly *done*; `FeaturesScreen`, `ApresentationScreen`, `Fronteiras*` are
marketing/game side-paths; no placeholder screens found.

**Component inventory.** ~69 app components + 48 shadcn primitives.
- Two parallel button languages: `.btn-duo*` CSS classes (**109 usages across 20 files**)
  and `<Button>` from `src/components/ui/button.tsx` (shadcn default). Both used in the app.
- Exercise UI exists **twice**: componentised steps in
  `src/components/licao/PassoComponents.tsx` (1 375 lines, 14 step types) and a second,
  legacy inline multiple-choice renderer inside `src/screens/LessonScreen.tsx:600-819`.
- 5 custom inline SVG icon components defined inside `src/screens/HomeScreen.tsx:77-140`
  (`Chest`, `HouseIcon`, `BookIcon`, `SearchIcon`, `UserIcon`) that duplicate
  `KwendiIcon` + `lucide-react`.
- Dead code: `src/App.css` (never imported, default Vite template, hard-coded `#888`,
  `#646cff`).

**Design tokens.** `src/index.css:9-73` defines HSL custom properties for the Kwendi
palette plus shell widths; `tailwind.config.ts` maps them to shadcn semantic names.
There is **no** spacing, radius, elevation or motion scale, and **no** component token
layer. Leakage measured:
- **230 raw hex literals** in `src` (56 in `PassoComponents.tsx`, 28 in `missoes/BadgeStar.tsx`,
  25 in `LessonScreen.tsx`, 25 in `HomeScreen.tsx`).
- **331 raw Tailwind palette utilities** (`text-white`, `bg-gray-200`, `text-gray-400`,
  `border-gray-…`) that bypass the palette.
- **121 inline `boxShadow` declarations across 47 files** — no single elevation scale.
- **~110 arbitrary `text-[10px]` / `text-[11px]`** values; no type scale.
- Radius mix: `rounded-xl/2xl/3xl/full` used interchangeably for the same intent.

**Assets.** `src/assets` holds jpg photos (grass, kianda, sumbi, perola), PNG characters,
Loja chests/badges, sfx mp3, mp4 intros — mixed illustration styles (photo backgrounds +
flat SVG + PNG chests). Fonts: one family. No dark variants (a `.dark` theme exists in CSS
but no asset/token support). Several assets are referenced only through `.asset.json`
manifests.

**Copy.** Portuguese (pt-PT/AO) hard-coded in 30 of 34 screens. i18n exists but is a stub:
`src/i18n/{en,fr,pt-AO}.json` have **15 keys each**; only 14 files call `useTranslation`.
Mixed spelling ("Utilizador"/"usuário", "actual"/"atual") and mixed person
("Continuar" / "Vamos?" / "Entendi"). No lorem ipsum found.

**Gaps.** Loading: **0 skeletons** in the 8 critical screens (spinners instead; 0 in Home).
Empty and error states: absent in Home, Lesson, Missoes, Historias, Curiosidades.
Accessibility: 3 `aria-` attributes in Profile, **0** in Historias and Curiosidades;
no focus-visible styling outside shadcn defaults; feedback uses colour + icon but no text
alternative in the lesson option list. Reduce-motion is handled in `FeaturesScreen` and
`index.css:476` only; framer-motion animations in Lesson/Home ignore it.

---

## 2. Findings

Severity: **P0** blocks/confuses · **P1** erodes trust · **P2** polish.
Effort: S < ½ day · M ≤ 2 days · L > 2 days.

| ID | Screen | file:line | Issue | Why it matters | Sev | Fix | Effort |
|---|---|---|---|---|---|---|---|
| F01 | Lesson | `src/index.css:532` | `.btn-duo-green` = white text on `#86D05D` = **1.9:1** | The main CTA "Vamos?" is not readable for anyone; fails WCAG AA by a wide margin | P0 | Keep hue, use `-text` shade (`#3F7A22`) on light fill, or dark text on green | S |
| F02 | Lesson | `src/index.css:516` | `.btn-duo-gold` = white on `#F8BD12` = **1.7:1** | Reward CTA text disappears on bright yellow | P0 | Dark brown text (`#4A3200`) on yellow; add pressed/disabled tokens | S |
| F03 | Lesson | `src/index.css:500`, `:546` | Primary red CTA white on `#FF4D4D` = **3.3:1** at 16 px bold | Default action label fails AA body contrast | P0 | Darken fill to `#E23B3B` or raise label size/weight; define `action.primary.*` states | S |
| F04 | Lesson | `src/screens/LessonScreen.tsx:600-819` | Second, legacy exercise renderer duplicated next to `PassoComponents.tsx` | Two coding styles for one screen: divergent spacing, feedback and states; every fix must be done twice | P0 | Keep `PassoComponents`, move this renderer's states into it, delete the duplicate | M |
| F05 | Lesson | `src/screens/LessonScreen.tsx:713` | Feedback panel is a `motion.div` inserted **above** the CTA, animated `y:60` | Button jumps when feedback appears — the classic layout-shift flaw; mis-taps on "Continuar" | P0 | Reserve a fixed-height feedback slot below the answers, CTA pinned bottom | S |
| F06 | Home | `src/screens/HomeScreen.tsx:465-500` | Photo "grass" background under cards, inline `rgba` overlays, 30 inline styles | Busy photo destroys hierarchy and contrast; no surface tokens | P1 | Replace with `surface.base` off-white; keep photo only inside the lesson-map ribbon | M |
| F07 | Home / all | `src/screens/HomeScreen.tsx:77-140` | Five ad-hoc SVG icons + `KwendiIcon` + `lucide-react` = 3 icon systems | Inconsistent stroke weights and optical sizes — the strongest "amateur" tell | P1 | One `Icon` wrapper over `KwendiIcon` with fixed sizes and stroke | M |
| F08 | Nav | `src/components/BottomNav.tsx:126-146` | 6 items (5 + "…"); **no visible labels**; 40 px hit area; no active text state | Users guess icons; 40 px < 48 dp tap target; violates "4–5 tabs, obvious active state" | P1 | 5 tabs with labels, 48 dp min, `aria-current`, distinct selected token | S |
| F09 | Exercise steps | `src/components/licao/PassoComponents.tsx:44` | 56 raw hex values; `text-[10px]`/`text-[11px]` labels; inline `hsl(202 80% 50%)` one-off blue | Lesson UI drifts from the palette and from each other; text below 12 px minimum | P1 | Tokenise, minimum 12 px (14 px on web), one blue token | M |
| F10 | States | `src/screens/*` (see Gaps) | No loading/empty/error state in Home, Lesson, Missoes, Historias, Curiosidades | On slow networks users see a blank screen or stale zeros and cannot tell what failed | P1 | Skeleton per screen, empty state with next action, error with retry | M |
| F11 | Copy/i18n | `src/i18n/*.json` (15 keys) | 30 of 34 screens hard-code Portuguese; mixed spelling and person | Blocks the stated multi-language UI, and reads as two different writers | P1 | Extract critical-path strings, fix spelling/person, keep pt-AO as source | L |
| F12 | Loja | `src/components/loja/PremiumPackCard.tsx:10-19` | 8 emoji used as UI icons in the paywall benefits | Emoji render differently per OS and read as unpolished | P1 | Replace with `KwendiIcon`/lucide + text | S |
| F13 | A11y | `src/screens/HistoriasScreen.tsx:69-81`, `CuriosidadesScreen.tsx` | 0 `aria-` attributes; locked state is colour + `Lock` only | Screen-reader users cannot tell what is locked | P2 | Add `aria-label`, `aria-disabled`, text status | S |
| F14 | Motion | `src/screens/LessonScreen.tsx:417`, `:723` | framer-motion always animates; no `useReducedMotion` | Ignoring the OS reduce-motion setting; motion sickness | P2 | Wrap durations in a `motion` token helper that respects the setting | S |
| F15 | Elevation | 47 files, `boxShadow:` ×121 | Every card invents its own 3D shadow (`0 3px 0 #cfcfcf`, `0 4px 0 hsl(...)`) | The "chunky button" look is right, the values are not: cards look like different products | P2 | 3 elevation tokens (`raised`, `pressed`, `overlay`), palette-tinted | M |
| F16 | Type | `src/index.css:1`, `~110` `text-[Npx]` | 5 weights + arbitrary pixel sizes; no scale | Hierarchy is improvised; 10 px labels hurt low-end phone readability | P2 | 2 weights (700/800) + 7-step scale, hard floor 12/14 px | M |
| F17 | Dead code | `src/App.css:1-46` | Vite template CSS, never imported, contains `#646cff`/`#888` | Confuses contributors, pollutes search for brand colours | P2 | Delete file | S |
| F18 | Home | `src/screens/HomeScreen.tsx:158-180` | Direct `supabase.from("profiles")` in a screen | No loading/error handling path; screen renders `null` avatar first | P2 | Move to `usePerfil` hook with loading state | S |

---

## 3. Proposed tokens (Phase 1, to be implemented next)

Colour: keep the ten brand hexes as the `500` step. Add `50/100/300/700/900` shades per hue
plus a `-text` variant per hue (≥ 4.5:1 on `surface.base`). Components use semantic aliases
only: `text.primary|secondary|inverse`, `surface.base|raised|sunken|warm`,
`border.subtle|strong`, `action.primary|secondary|ghost`, `feedback.correct|wrong|info`,
`overlay.scrim` — each with `default/pressed/disabled/focus/selected`.
Type: Nunito only, weights 700 + 800 (Google Fonts URL cut to `wght@700;800`), steps
`caption 12/16`, `body 14/20`, `body-l 16/24`, `h3 18/24`, `h2 22/28`, `h1 28/34`,
`display 34/40`, `numeric` tabular.
Space: 4/8/12/16/24/32/48/64 only. Radius: `sm 8`, `lg 16`, `pill 999`. Elevation: three
3D-button shadows (`primary`, `neutral`, `overlay`) derived from palette, plus one soft
`overlay` shadow. Motion: 120/200/320 ms, `standard` / `decelerate` / `spring`, all behind
`useReducedMotion`.

## 4. Direction

Warm, encouraging, clear — not childish, not corporate, not neon.
Keep the Duolingo *skeleton* (lesson map, chunky reward buttons, big feedback, generous
white space, rounded geometry). Differentiate through Kwendi: off-white paper surfaces,
terracotta/brown accents, one accent doing the work per screen. Signature moment: the
streak flame "lights up" once per day on lesson complete.

## 5. Execution order

1. Tokens + `DESIGN.md`; 2. primitives (`Button`, `Card`, `ProgressBar`, `Icon`, `Skeleton`);
3. Home; 4. Lesson + feedback; 5. Lesson complete; 6. Onboarding/Signup; 7. Progress/Stats;
8. Profile/Settings; 9. delete dead code; 10. `CHANGELOG-UI.md`.
