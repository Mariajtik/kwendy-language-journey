# CHANGELOG-UI

Screen by screen. Each group builds and runs before the next one starts.
Order follows AUDIT.md §5.

## Phase 1 — Design system (done)

**Tokens** (`src/index.css`, `tailwind.config.ts`)
- Brand palette kept: the approved hexes stay as the `500` step.
- Added `-50/600/700/800` steps and a `-text` step per hue.
- Added semantic surface/ink/line tokens (`k-paper`, `k-surface`, `k-sunken`,
  `k-ink*`, `k-line*`).
- Type scale utilities: `k-display`, `k-h1`, `k-h2`, `k-h3`, `k-body`,
  `k-body-sm`, `k-caption`, `k-overline`, `k-num`.
- Radius: `k-sm` 8 / `k-md` 16 / `k-lg` 24 / `k-pill`.
- Elevation: `k-rest`, `k-raised`, `k-overlay`, plus one 3D button edge.
- Motion: `--k-dur-fast/base/slow`, `--k-ease-standard/decelerate`.

**Contrast (AUDIT F01–F03)**
- `.btn-duo-primary`: fill `#FF4D4D` → `--k-red-600`; white label now 4.8:1.
- `.btn-duo-green`: white label (1.9:1) → dark green ink `--k-green-800` (7.9:1).
- `.btn-duo-gold`: white label (1.7:1) → `--k-yellow-800` (9.4:1).
- `.btn-duo-blue`: white label → `--k-blue-700` (6.9:1).
- `.btn-duo-secondary` was referenced by Home but never defined; it now exists.
- Added `:focus-visible`, `:disabled` (incl. 48 px min height) and reduce-motion
  rules for `.btn-duo` and `.input-duo`.

**Primitives** (`src/components/kwendi/`)
- `Button` — variants primary / secondary / gold / green / ghost, sizes md/lg,
  `loading`, `block`, all states + focus ring.
- `Card` — flat / raised / warm.
- `ProgressBar` — one style, text label required for screen readers,
  reduce-motion aware.
- `StatPill` — header metric with icon, value and combined accessible label.
- `Skeleton` — loading placeholder.

## Home (`src/screens/HomeScreen.tsx`) — done

What changed
- Background: grass photo + white overlay → `k-paper` warm off-white.
- Header: floating translucent bar → sticky bar, 48 dp avatar, three stat pills
  (streak, gems, hearts) each with one accessible label, plus the
  "Para Além de Fronteiras" entry as a 48 dp icon button (broken PNG replaced
  by a stroke icon).
- Added a continue card: module/unit eyebrow, unit title, "n de m lições",
  progress bar and one primary action that starts the next lesson through the
  same dialog as before.
- Lesson path: 80 px nodes on the token palette — red active with a "Começar"
  chip, green completed with a check, sunken locked with a lock. Dashed
  connector in `k-line`. `aria-current="step"` on the active node and the state
  spelled out in each label.
- Removed the decorative per-module animation layer over the unit banner
  (motion that decorated and covered the title).
- Closed units: module colour reduced from a full fill to a 4 px accent, title
  and metadata on the type scale, 48 dp button.
- Dialogs (locked lesson, no lives, start lesson, level placement) rebuilt on
  `Button` / `Card` tokens; no `#5E5C5C`, `rounded-3xl` or emoji left.
- Removed the auto-scroll to the current unit: the continue card now answers
  "where do I continue" without moving the page under the user.

Bottom navigation (`src/components/BottomNav.tsx`)
- 6 icon-only items → 5 labelled tabs (Início, Missões, Histórias, Mais,
  Perfil) on a 48 dp grid; secondary destinations (Curiosidades, Dicionário,
  Caderno, Alfabeto) moved into the "Mais" popover.
- Active tab: bold label, full-opacity icon, red indicator, `aria-current`.
- Labels are Portuguese literals until copy is extracted into i18n.

Not changed on Home
- All progress, streak, gem, heart, premium, level-placement and navigation
  logic, plus the destination of every button.
- `MinhaOfensivaSheet`, `KwendiIaFloating`, the level-placement copy.

## Not changed yet, and why

- **Lesson screen** — the duplicate legacy renderer (`LessonScreen.tsx:600-819`)
  and the feedback layout shift are P0. They need their own group so the
  exercise states can be merged into `PassoComponents` in one reviewable diff.
- **Other screens** — they still use `.btn-duo` / raw hex. The button contrast
  fix already improves them; their own migration is in the queue.
- **i18n** — 30 screens hard-code Portuguese. Extraction is a language task,
  not a visual one; it comes after the screens.
- **Font weights** — Nunito still ships 5 weights. Trimming to 700/800 changes
  every screen's weight, so it belongs with the type migration, not here.

## Media assets — real files (done)

**Problem**
- Every `*.asset.json` pointed to `/__l5e/assets-v1/...`, the Lovable CDN path.
  Outside Lovable that path returns the app HTML, so all photos, videos and
  sounds were broken (F19 in AUDIT.md).

**Change**
- Downloaded the 64 originals into `public/media/<asset_id>/<file>` (16 MB) and
  rewrote only the `url` field in each `*.asset.json` to the local path.
- No component changed: they still read `.url`.

**Verified**
- Apresentation `mountain.mp4` plays; 7 character photos, 13 Curiosidades
  photos and the chest/badge art all load.

## Bottom navigation — Curiosidades (done)

- Back to six labelled tabs: Início · Missões · Curiosidades · Histórias ·
  Mais · Perfil. 48 dp targets, `aria-current`, active state = surface + bold
  label + red bar.
- "Mais" popover now holds Dicionário, Caderno and Alfabeto.
- Label type scales down at narrow widths so no two labels touch at 320 px.
- `BottomNavKey` gained `curious`; `CuriosidadesScreen` passes it.

## Apresentation (done)

- Progress: each slide segment now fills over the real 6.5 s duration instead
  of showing a fixed 60%.
- Added "n de 5" counter, keyboard support (← → Esc), tap zones kept.
- Caption sits on a fixed dark panel, so contrast is the same over any frame.
  Yellow accent bar marks the reading edge.
- Controls are 48 dp, have focus rings and `aria-pressed` on the sound toggle.
- Video and auto-advance pause when the tab is hidden; with
  `prefers-reduced-motion` there is no autoplay and no auto-advance.
- CTA "Vamos?" stays on the tokenised `.btn-duo-green`.

## Features (done)

- Rebuilt on the design system. Paper surface, sticky header with a 48 dp back
  button, `k-h1` title and `k-body-sm` supporting line.
- Old version: red header, emoji stickers, tilted cards with per-card fills,
  shadcn `Button` mixed with `.btn-duo`, full-width button inside the footer.
- New: one list of six features. Each card is `Card` flat, with a 4 px palette
  accent edge, a neutral `k-sunken` icon tile and `k-body` / `k-body-sm` text.
  Two columns from 520 px, one below.
- Characters: horizontal snap row of 56 px photos, real names, 48 dp targets.
  Hint "Ampliar" on the right. Photos are no longer lazy so none stays blank.
- One primary action: pinned "Continuar" bar with 48/56 dp button, privacy and
  terms links in `k-caption`.
- Character viewer: `k-scrim` overlay, `k-surface` dialog with `k-overlay`
  shadow, 48 dp close, focus trap and Esc kept from the old version.
- Added the missing `scrollbar-none` utility (it was used but never defined).

## Home — review pass

- Removed the duplicated "0 %" beside "0 de 10 lições" (the bar and the count
  already carry it).
- Module heading: the module name sat in a fixed 45 % column and clipped; the
  rule now flexes and the name truncates only when it must.

## Review pass — Home + Features (done)

**Home**
- Header: the three metrics now sit in one bordered strip with dividers, and the
  "Para Além de Fronteiras" entry is a bordered 48 dp button, so it no longer
  reads as a loose glyph.
- Removed the duplicated unit name: the module rule now says "Módulo 1 ... 5
  unidades". "Saída a tua comunidade" appears once, in the continue card.
- Lesson path: stronger zigzag (offsets 0/±56/±32/48), narrower gap so more of
  the path is visible, and padding under the module rule so the "Começar" chip
  no longer crosses it.
- Streak icon is no longer faded to 45 %; it keeps its drawn colour.

**Features**
- Removed the six coloured card edges (rainbow) and the grey tiles. Every icon
  tile is now `k-red-50` with a `k-red-700` icon: one accent for the screen.
- Title shortened to "Aprende Umbundu" so it is two lines at 320 px, and it
  uses `text-balance`.
- Two columns from 480 px instead of 520 px; tighter card padding.

## Motion pass (Home + Features), then auth screens

### Motion review, second look
- The lesson ring pulsed too fast next to the floating "Começar" label. The ring is
  now slower (3.2 s, scale 1.10, opacity .45) and the label moves 2 px, not 3.
  `src/index.css` (`k-ring-pulse`, `k-float`).
- The Home header strip and the continue card move once on open, the nodes pop in
  with a 50 ms step, and the progress bar slides. `src/screens/HomeScreen.tsx`.
- Features: the cards rise, the icon tiles grow in, the "Continuar" bar slides up
  last, and the character buttons lift on hover. `src/screens/FeaturesScreen.tsx`.
- Every new animation turns off with `prefers-reduced-motion`.

### Paper texture (Home background)
- The flat surface was cold next to the images. One new layer, `.k-paper-grain`:
  a warm glow at the top plus a fine 22 px dot grid. No new colour and no motion.
- Used on Home, Features, Welcome, Login and Sign-up, so the flow shares one canvas.

### Welcome
- Rebuilt with tokens and `Button`: brand row, `k-display` greeting, the landscape
  in a 24 px card, the quote on a gold rule, and three actions (primary, secondary,
  quiet "Modo Furtivo" with a short caption). The entrance stagger follows the
  reduced-motion setting. Routes and the session redirect did not change.

### Login
- New 48 dp back button, square logo, `k-h1` title, `k-overline` separator, labelled
  e-mail field, a 48 dp "Esqueceu a senha?" link, `Button` with loading state and a
  "Ainda não tens conta?" footer. The success state uses a green tick tile.
- Login logic, OTP redirect and device trust check did not change.

### Sign-up
- Header: 48 dp back button plus the shared `ProgressBar` with a "Passo n de 8" label.
- One control for every answer list: `.k-choice` (52 px row, red tint, tick when
  selected). Provinces, motivation, source, level, Umbundu level and daily goal now
  use it. Selected state is never colour alone.
- Photo picker, inputs and the Continue button use tokens; the success screen uses
  the green tick tile.
- Step order, saved state, validation and the Supabase call did not change.

### Country picker (fix: list opened upward)
- The small drop-down for the 220 countries sat near the bottom of the step, so it
  had to open upward and it covered the field.
- New `src/components/kwendi/PickerSheet.tsx`: a sheet that always opens from the
  bottom, with a search field, 48 px rows, a tick on the current choice, Escape and
  the close button. Focus stays inside the sheet.
- Used for the country (search on) and for the "Outro" source list (search off).
  The old `Select` import left the file. Value and step logic did not change.

### Apresentação: Kwendi moves
- `src/screens/ApresentationScreen.tsx:212` — Kwendi now enters from below (0.7 s, 0.25 s delay) and then breathes: `y` 0 → -9 px → 0 over 5.2 s, forever.
- `src/index.css:419` — `.apresentation-mascot` is now a wrapper (position, size). `.apresentation-mascot img` holds the picture size.
- Both motions stop with `prefers-reduced-motion` (framer `useReducedMotion`).
- Kwendi still shows only at 1280 px and wider. Phones keep the free area for the video and the text.

### Apresentação: Kwendi is now a rigged character
- New `src/components/kwendi/KwendiAvatar.tsx`: Kwendi built from SVG parts, drawn over the
  same 896 x 1200 grid and with the same colours as `kwendi-cutout.png`
  (skin #DD8C6F, hair #75523F, red #FA4A4A, ink #232323, gold #F2B01E).
- Blink: lids close in 70 ms, two to six seconds apart; one blink in four is a double.
  Checked: the lid reached `scaleY 0.92` during a sample run.
- Eyes: the two irises and their highlights follow the pointer inside a +/-7 px box,
  with a spring. The head leans up to 2.4 degrees the same way.
- Mouth: while a slide is on screen the smile hides and an open mouth moves on a 3.1 s
  loop. On the last screen (the button) the mouth stays closed in a smile.
- Wave: 1.1 s after she appears, the right arm lifts from the shoulder, the forearm
  turns up and the hand moves three times. The arm lowers at 3.9 s.
- Space: she is now on every screen size. Phones: bottom right, feet on the text card,
  `min(40svh, 17rem)`. Tablets: `min(52svh, 24rem)`. 1280 px and wider: `min(66svh, 38rem)`.
- `prefers-reduced-motion`: one still pose, open eyes, no wave, no mouth movement.
- `src/index.css:419` — `.apresentation-mascot` holds the size and place for the three ranges.

### Apresentação: Kwendi traced from the character card, not from the cut-out
- The reference is now `public/media/0519e0e8-b9c9-4c6a-b8d0-12ff1bb5b81f/kwendi.jpg`
  (the pink card). It is a different drawing from `kwendi-cutout.png`: bigger head,
  longer arms, shorter legs. The two do not line up.
- `src/components/kwendi/KwendiAvatar.tsx` is a new trace of that card. Every point was
  measured on the card, so the rest pose sits on the same pixels: hair top y 151,
  face 216–455 wide, eyes r 30 at (285.5, 302) and (377.5, 302), top 252–418,
  skirt 240–433, boots 281–393.
- The viewBox follows the card: `56 91 560 900`. `.apresentation-mascot` uses
  `aspect-ratio: 560 / 900` so the box and the drawing agree (`src/index.css:419`).
- Colours come from the card: skin #DC8C6E, hair #6E503C, red #FA4646, ink #1E1E1E,
  gold #F8B622, iris #925234, lid #363531.
- Checked: the rest pose differs from the card on 2.1% of pixels (edges only).
- The wave arm now turns with CSS (`.k-arm`, `transform-origin: 409px 455px`,
  `transform-box: view-box`) because framer-motion kept resetting the origin to 50% 50%.
- Not changed: the slide logic, the timings, the text, the reduced-motion behaviour.
- `src/data/legal.ts`: restored the original (v1.0) terms text as the base and
## Legal: /privacy (restore + improve)

- `src/components/legal/LegalPage.tsx`: fixed the sticky top bar height. The bar's inner container used `app-shell`, which carries `min-height: 100dvh`, so the bar was 417 px tall on small viewports. Replaced with a plain centered container (`mx-auto w-full max-w-[var(--kwendi-shell-reading)]`). Bar is now ~65 px.
- `src/components/legal/LegalPage.tsx`: raised `scrollMarginTop` from 56 px to 72 px to match the real bar height plus a small gap. Verified in the browser: clicking an index link leaves the target section's top at 72 px, clear of the 65 px bar.
- `src/data/legal.ts`: restored the original (v1.0) privacy policy content as the base and improved the clauses. Seven sections: data collected, how we use it, storage and security, your rights, cookies and local storage, minors, contact and complaints. Bumped version to 2.1.

## Legal: /terms (restore + improve)

- `src/data/legal.ts`: restored the original (v1.0) terms text as the base and improved the clauses. Twelve sections: who we are, your account, how to use the app, Community, moderation, intellectual property, purchases/diamonds/Premium, availability and service changes, limitation of liability, ending access, changes to these terms, and applicable law/contact. Bumped version to 2.1.
- `src/screens/HomeScreen.tsx`: the two-column feature grid now starts at `min-[34rem]` (was `min-[480px]`), so two cards fit a narrow phone without cramping, and the breakpoint is clear of the 34-rem shell.
- The shared `LegalPage` layout was reused unchanged, so both pages keep the 65 px sticky bar, 72 px section scroll margin and the same summary/index styling.

## Lesson (`src/screens/LessonScreen.tsx`, `src/components/licao/`) — done

**Merged the duplicate renderer (AUDIT F04)**
- Removed the second, legacy renderer and its `QUESTIONS` list from `LessonScreen.tsx`. The three fallback questions are now normal `Passo` entries (`PASSOS_FALLBACK`) rendered by `PassoComponents`, so script lessons and the fallback share one path, one set of states and one CTA flow.
- The hint state (`dicaAtiva`) moved into the shared choice component (`EscolhaBase`). It still shows only on the fallback steps, as before. The screen resets the hint on advance. The gem emoji in the hint label became the word "diamantes".
- Each step now renders under `key={index}`, so two identical step types in a row cannot keep stale selection state.

**Feedback without layout shift (AUDIT F05)**
- New `FeedbackSlot` in `PassoComponents.tsx`: a fixed-height region under the answers, always present. It shows the answer text with a tick or a cross. The CTA sits at the bottom (`mt-auto`) and does not move when the feedback appears.
- Choice options now show a tick, cross or hint icon with the colour, and an `aria-pressed` state before checking. No status is colour alone.

**Tokens and primitives (AUDIT F09)**
- `PassoComponents.tsx`, `PalavraTocavel.tsx` and `LessonScreen.tsx` now use Kwendi tokens only: no raw hex, no `text-[10px]`/`text-[11px]`, no one-off `hsl(202 …)` blue. The audio buttons use the `k-blue` tokens; correct/incorrect/hint states use the `k-green`/`k-red`/`k-yellow` scale.
- CTAs use `Button`; prompt cards use `Card`; the lesson progress bar uses the shared `ProgressBar` with a "Passo n de m" label. Radius, elevation and type follow `DESIGN.md`.
- Tap targets are 48 dp minimum: exit button, hint, chips, word tiles, letter inputs, audio buttons, retry button.
- `MontarFrasePasso` and `EscutaMontarPasso` share one word-bank component; no duplicated styling or state.

**Motion (AUDIT F14)**
- Every animation in the lesson now checks `useReducedMotion`: screen entrance, completion tick, dialogue slide, scene blink and thinking bubble, speech pulse and similarity bar, word popover. The shared `ProgressBar` already did.

**Lesson header and completion state**
- Header: 48 dp exit button, progress bar, heart count with an accessible label. Accessibility chips and the XP doubler chip are 48 dp and on tokens.
- Completion state of `LessonScreen` moved to tokens: green success tick, XP and precision cards in `Card`, `Button` for "Continuar". `StreakOverlay` was not changed; it stays in the Lesson complete group.
- Logic, rewards, lives, streak, navigation and copy did not change. Only the fallback prompt headers now use the shared headers ("Traduz para Umbundu", "O que significa?").

## Home — feature cards match Features (done)

- The six "O que tens aqui" cards on Home now use the same markup as the Features screen: flat `Card`, `items-start`, a 44 px `k-red-50` icon tile with a `k-red-700` lucide icon, and the same scale-in animation. The grid breakpoint is `min-[480px]`, as on Features.
- Removed the per-feature coloured blocks on Home and deleted the unused `src/components/kwendi/CardPalette.tsx`.

## Features — 3D colour blocks restored (done)

- The six feature cards on Features use the 3D colour blocks again: one palette colour per feature, a 4 px darker edge, hover rise and press drop. `src/components/kwendi/CardPalette.tsx` is back.
- Home keeps the white cards with the red icon tile. The two screens no longer share the card design.

## Fonts — self-hosted (done)

- Nunito is now served from `src/assets/fonts/` (variable 400–900, latin and latin-ext subsets). The Google Fonts `@import` is gone, so the app makes no request to Google at runtime. `font-display: swap` is kept.
- The SIL Open Font License 1.1 for Nunito is in `src/assets/fonts/OFL.txt`, next to the font files. A copy in `public/fonts/OFL.txt` ships with the built app at `/fonts/OFL.txt`.

## Home — feature cards removed (done)

- Removed the six "O que tens aqui" cards from Home. They repeated the Features screen, they were not tappable, and they pushed the lesson path down. Home now goes from the continue card straight to the curriculum.
- Removed the unused `FEATURES` list and its icon imports from `HomeScreen.tsx`.

## Profile and settings (done)

- `ProfileScreen` rebuilt on the design system: sticky paper header with avatar, name, premium badge and 48 dp share/settings buttons; two 48 dp tabs; overview cards, info rows, progress with the shared `ProgressBar`, milestones, achievements and the friends dialog use tokens and the type scale. Added a "Mais" section with Dicionário, Caderno and Alfabeto.
- Settings screens moved to tokens: `DefinicoesScreen`, `ContaScreen`, `StealthContaPanel`, `NotificacoesScreen`, `AcessibilidadeScreen`, `IdiomaScreen`, `SobreScreen` and `SairConfirmModal`. New shared `Toggle` (48 dp switch) used in Notificações and Acessibilidade; form fields use `input-duo`; emoji flags in Idioma became two-letter code tiles; destructive rows and buttons use red tokens.
- Logic, storage, Supabase calls, copy and routes did not change.

## Bottom navigation — five tabs (done)

- Five tabs: Início, Missões, Curiosidades, Histórias, Perfil. Labels are 12 px, targets are 48 dp, and the active state is a red top bar + bold label + `aria-current`.
- The "Mais" popover is gone. Dicionário, Caderno and Alfabeto now live in Perfil.

## Profile — curved red header + compact bar on scroll (done)

- At the top, `ProfileScreen` shows the curved red header again: `k-red-600` fill with the rounded bottom-left curve, white name and caption, the two 48 dp share/settings buttons in white, and the 80 dp avatar floating at the bottom right of the curve. Tabs sit under it.
- When you scroll more than 150 px, a compact paper bar fades in at the top: `k-paper/95` with a bottom line and soft shadow, 40 dp avatar, overline, name, premium badge and the two 48 dp buttons. Framer Motion handles the fade and slide; `useReducedMotion` removes the motion. The bar is not in the DOM when hidden, so it does not take focus.
- Premium badge stays `k-yellow-50` / `k-yellow-700`. No logic or copy changed.

## Why this on big screens

- The page stays `max-w-3xl` and centred, so the curve never stretches over a very wide screen. The compact bar uses the same `max-w-3xl` width, so it lines up with the header.
- The compact bar is a common pattern (profile pages in most big apps): a large hero header at the top and a small sticky bar that keeps the name and the main actions reachable. The compact bar is translucent with blur, so content behind it stays faint and readable.

## Lesson complete (done)

- `StreakOverlay` moved to tokens: scrim overlay, surface dialog with `shadow-k-overlay`, red and blue tokens, `Button` for "Continuar", 48 dp targets. `useReducedMotion` covers the overlay, dialog, flame and number. Auto-close, sounds and haptics did not change.

## Estatísticas (done)

- `EstatisticasScreen`, `DefHeader`, `SemanaOfensiva` and `Heatmap` moved to tokens: paper surface, `Card`, `Button`, the type scale (no 10/11 px labels), 48 dp back and export buttons, and one red hue for the heatmap.
- The Premium gate is a token card with `shadow-k-overlay`. The blurred preview is `aria-hidden` when the user is not Premium.
- Data, CSV export, premium check, copy and routes did not change.
## Missões (done)

- `MissoesScreen`, `HeaderRecursos`, `MissaoCard`, `ConquistaCard`, `BadgeStar`, `ConquistaModal`, `RecompensaModal` and `BauModal` moved to tokens: paper surface `max-w-3xl`, `k-*` type scale (no 10/11 px text), `Card`/`Button`/`ProgressBar` primitives, 48 dp targets and focus rings.
- Legacy `bg-card`, `--kwendi-*`, raw hex and `rgba()` are gone. `BadgeStar` uses `hsl(var(--k-*))` only. The only hex left is the canvas confetti array, which needs plain colour values.
- Tabs, reward chips, resgatar buttons and modals use token surfaces. `useReducedMotion` covers card, modal, badge and chest motion. Data, rewards and copy did not change.

## Histórias (done)

- `HistoriasScreen` moved to the paper shell (`max-w-3xl`, two columns on `sm+`), `k-h1`/`k-h3`/`k-caption` type, 48 dp targets, focus ring and `useReducedMotion` on the stagger and tap.
- Story card gradients and 3D edges still use the per-story `cor` values from `src/data/historias.ts` (data-driven HSL). Overlays and text use `k-surface` and `k-scrim`. Data, prices, routes and copy did not change.

## Curiosidades (old visual restored)

- `CuriosidadesScreen`, `CuriosidadeCard` and `CuriosidadeModal` are back to the visual before the token pass: full-width grid up to 3 columns, category-coloured chips, photo cards with the colour badge, coloured "Saber mais" pill and the original modal. The user prefers this look.
- Logic, read-count and copy did not change.

## Histórias — game animation (done)

- `HistoriasScreen`: cards enter with a spring and a small tilt, lift on hover and press down like a 3D game button; the photo zooms on hover. Reduced motion removes all of it.
- `HistoriaDetalheScreen`: hero photo zooms out on open, title, chips, synopsis, reward and the "Começar a ler" button rise in one by one; the button lifts on hover and drops on press.
- `HistoriaLeituraScreen`: chapters turn like a page (slide and 3D tilt, direction follows Anterior/Próximo), paragraphs fade up in order, the progress bar springs forward, the vocabulary panel pops in with staggered word rows, and the footer buttons press down.
- `HistoriaFimScreen`: quiz options press down; the right answer pulses and a wrong pick shakes; the tick or cross pops in; a question progress bar slides; the reward screen plays the achievement sound, fires confetti, pulses the trophy, counts XP and diamonds up, and drops the reward cards in one by one.
- All motion checks `useReducedMotion`. Confetti colours stay as a plain hex array because the canvas needs plain colour values. Copy, rewards, routes and quiz logic did not change.

## Loja — old visual restored and improved (done)

- The old Loja look is back: warm golden glow at the top, sticky header with 3D border buttons, tabs filled with the category colour, and item cards with a coloured 3D edge, a tinted image tile and a button in the item colour.
- `LojaScreen`: old header and tabs restored with tokens and 48 dp targets. Tab labels pick a light or dark colour from a contrast helper (`src/lib/lojaCor.ts`), so yellow and orange tabs get dark ink and purple and red get white (all ≥ 4.5:1). Back, bag and balance use the chunky 3D style.
- `ItemLojaCard`: old 3D card, tinted tile and coloured buy button. `botaoPorContraste` keeps the item hue and nudges lightness only when needed so the label always reaches AA. Cards enter with a small spring stagger. Disabled "Já tens" stays on sunken tokens.
- `PremiumSwitchCard`: **off = brown** (`k-brown-700`, light text, dark edge). **On = the old orange gradient** with dark ink text (all stops ≥ 4.5:1). The gradient fades in and the switch knob springs across. This is the one real change from the old card, whose white text failed on the yellow end of the gradient.
- `PremiumPackCard`, `PremiumSwitchCard`, `PremiumInteresseModal` and `SaldoInsuficienteModal`: emoji used as UI icons are gone (AUDIT F12). Benefits and notes now use lucide icons (Heart, Zap, Flame, Lightbulb, Music, Camera, Crown, AlertTriangle, Info and others). The 😅 in the insufficient-balance dialog became the diamond icon tile.
- Modals restored to the old rounded, thick-border sheets and cards. Confirm and success buttons use the item colour with AA text. Focus rings, `role="dialog"`, `aria-modal`, Escape-safe backdrop and `useReducedMotion` are on every modal; all buttons are at least 48 dp. `PremiumInteresseModal` uses the same orange gradient with dark ink text.
- Tokens only: no raw hex, no legacy classes, no 10/11 px text. Copy, prices, purchase flow and routes did not change.

## Loja + Mochila — game polish, no emoji (done)

- New `ItemLojaIcone`: chests keep their artwork; every other item gets one lucide icon (Flame, Zap, Lightbulb, Heart, Puzzle, Waves, Turtle, Music, Sparkles) in a deep shade of the item hue (`corIcone` in `src/lib/lojaCor.ts`). No item emoji is rendered in the Loja, its modals or the Mochila.
- `LojaScreen`: tabs now carry a real icon (Zap, Gift, BookOpen, Crown) next to the label and keep the category-colour fill with AA text. Header buttons and balance keep the 3D edge.
- `ItemLojaCard`: game-style tile — an illustration or a 3D white icon plate on a tinted, item-coloured border. Card lifts on hover, title is 16 px bold, description 14 px, and the price button is 16 px with an accessible label. `aria-label` spells out item and price.
- `PremiumSwitchCard`: the crown sits in a white 3D badge. The switch is bigger (64 x 36 track, 24 px spring knob). Each benefit has an icon tile; on the orange state the tiles use a light surface, on brown they use a translucent surface.
- `CompraSucessoModal`: confetti, achievement sound and haptic vibration on purchase, and the item icon sits in a circular 3D badge in the item colour.
- `MochilaSheet` moved to tokens and the same icon set: no ❤️ emoji or item emoji, 48 dp close button, deeper count colours for AA, `Button` for "Abrir loja", `role="dialog"` and `useReducedMotion`.
- Copy, prices, purchase flow and routes did not change.

## Lesson — game animation (done)

- `LessonScreen`: each step enters with a spring fade-up. The completion screen plays the achievement sound and fires confetti (same pattern as `HistoriaFimScreen`), the green tick pops in over a pulsing ring, the title, score cards and button rise in one by one, and XP and precision count up.
- `PassoComponents`: answer options press down like 3D buttons; a right answer or a matched pair pulses and a wrong pick shakes; the tick, cross or hint icon pops in. The feedback slot slides up without moving the CTA.
- Word bank: chosen words pop into the sentence tray, reorder with layout, and the tray shakes on a wrong sentence and pulses on a right one. Bank tiles lift on hover and press on tap.
- `AprenderPasso` cards, dialogue bubbles (staggered), the selected gap word and the missing-letter inputs (pulse when right, shake when wrong) animate the same way.
- Audio button presses down; the record button shows an expanding ring while it listens. `PalavraTocavel` words press slightly on tap.
- Every motion checks `useReducedMotion`. Confetti colours stay as a plain hex array because the canvas needs plain colour values. Copy, rewards, lives, streak and step logic did not change.

## Lesson — Duolingo-style EdTech look (done)

- `PassoComponents`: lesson steps now share one bold exercise layout. A big centered heading (`k-h2`) sits above the prompt. Answer options are 56 px chunky 3D buttons: white with a 4 px bottom edge, blue when selected, green when correct, red when wrong, yellow for a hint. Press drops the button.
- Every exercise has a fixed bottom bar (`RodapePasso`): a feedback zone with a reserved height, a large green or red banner with a round tick/cross icon and bold text, then a full-width 56 px CTA. The bar turns green on a right answer and red on a wrong one. The CTA never moves, and the bar stays at the thumb zone when the step scrolls.
- The CTA is green ("Verificar"/"Continuar") on normal and correct states, and red after a wrong answer, like Duolingo.
- `AprenderPasso` and `DialogoPasso` use pill labels (yellow "Palavra nova", blue "Diálogo"), bigger display type, chunky cards with thick borders and 3D edges.
- Word bank: larger tray, chunky word tiles with 3D edges. Gap-fill uses a card for the sentence and colours the filled gap blue, green or red with the state. Letter-fill tiles are bigger (56 px).
- `LessonScreen`: thicker progress track with a border, hearts in a bordered surface pill, chunky accessibility and XP chips, and the completion cards and button match the new 3D style.
- All colours use the Kwendi tokens and keep AA contrast. Copy, rewards, lives, streak and step logic did not change.

## Dicionário, Caderno, Fronteiras, Nivelamento, Secao — token pass (done)

- `DicionarioScreen` and `AvaliadorPronuncia`: tokens only, 48 dp round buttons for back, clear, mic, audio, favourite and pronunciation. Mic is green, listening is red; speaker and pronunciation buttons are blue; favourite is yellow. Empty state uses the `Button` with `Sparkles`. Reduced motion is respected.
- `CadernoScreen`: 48 dp 3D tabs (green when active), 3D icon plate in the header, token list cards with 48 dp audio and remove buttons, text at 12 px or more. Empty states use an icon plate and a green `Button`.
- `Fronteiras` (start, intro, game): tokens only, 48 dp 3D header and music buttons, green `Button` for the main actions. The game now uses a blue question card, lesson-style option states (white, green, red, dimmed) with press, pulse and shake, token result cards and yellow achievement cards. Passport chips show the ISO code instead of the flag emoji. `CartaoCuriosidade` uses lucide `Check`, `X` and `MapPin` with the ISO code, no emoji. `MapaAfricaViva` uses `MapPin` and no flag emoji, and does not zoom or pulse with reduced motion. `Confetes` does not fire, and `Cronometro` does not pulse, with reduced motion. `CartaoResultado` buttons use tokens and the share text has no globe emoji. Canvas drawing colours stay as plain values.
- `NivelamentoScreen`: no raw white background. The header uses the shared `ProgressBar` (green, bordered track), a token level chip and a numeric clock. Shortcut buttons are 48 dp pills with `MicOff` and `VolumeX`.
- `SecaoScreen`: token shells, 48 dp 3D back button, token tint per section and 3D icon plate. Alphabet tiles have 3D edges (green when heard, blue when active) and 12 px reading labels. Phonetics cards use `corIcone` for the title and icon colour; the quote card is brown with light text.
- No emoji or legacy classes remain in these files. Copy, data, routes and logic did not change.

## Resultado do nivelamento, Histórias (detalhe/leitura/fim), Missões — polish (done)

- `ProcessingResultsScreen`: tokens only (no raw white background or raw SVG colours), icon-based CEFR badge, token category bars (green/red/blue), green `Button` for the main action and reduced motion for the scribble and result reveal. The trophy emoji was removed from the score text.
- `HistoriaDetalheScreen`: token cover fade, 48 dp back button, token chips, card for the synopsis, token reward box and 12 px reference text.
- `HistoriaLeituraScreen`: 48 dp close and vocabulary buttons, token progress track, token vocabulary card, 3D footer buttons (48 dp) and token typography.
- `HistoriaFimScreen`: lesson-style quiz options with 3D edges and 3D states, icons on the right, token feedback banner, token curiosity chip, token reward cards with deeper story-hue text for AA, 48 dp 3D buttons and reduced motion on every animation. Canvas confetti colours stay as a plain hex array.
- `ConquistaModal` and `RecompensaModal`: real lucide icons replace the ✓ glyph and the party emoji; category chip text uses the deeper hue for AA.
- `MissoesScreen`: removed the ✓ glyph from the reward title.
- No emoji or legacy classes remain in these files. Copy, data, routes and logic did not change.

## Auth flows — polish (done)

- `SignupFlow`: the country list uses ISO code tiles in `PickerSheet` (no flag emoji), `PickerSheet` option type changed from `flag` to `iso`. Reduced motion disables the step slide and the success pop. Default avatar choices have a 48 dp target and a focus ring. Copy, steps and logic did not change.
- `AuthOtpScreen`: token-only layout, 48 dp back and retry buttons, token OTP inputs, `Button` for confirm, error card with tokens and reduced motion.
- `VerifyEmailScreen`: token-only layout, 48 dp back button, `Button` for resend and confirm, token OTP slots and reduced motion.
- `ForgotPasswordScreen` and `ResetPasswordScreen`: token-only layout, 48 dp back buttons, `Button` for the main actions, green success plate and reduced motion.
- `AuthCallbackScreen`: token-only layout, icon plate for the spinner, `motion-reduce` spinner and reduced motion.
- `PasswordInput`: token colours for the strength meter, deeper text colours for AA, 48 dp show/hide button with focus ring.
- `SocialAuthButtons`: token 3D buttons, 48 dp targets, focus rings and `motion-reduce` spinner. Brand logo SVGs keep their colours.
- No emoji or legacy classes remain in these files. Copy, data, routes and logic did not change.

## Chat screens — CommunityFeed, KwendiChatScreen, KwendiIaFloating (done)

- `CommunityFeed`: tokens only, chunky 3D cards and pill buttons with focus rings and 48 dp targets. Language chips show ISO code tiles (PT, GB, FR) in place of flag emoji. The five reactions use lucide icons (Frown, Heart, CircleCheck, CircleX, Laugh) in place of emoji; the reaction picker buttons are 48 dp and carry an `aria-label`. Ranking medals use tokens (yellow, brown, sunken) and the follow/accept actions use `Button`. Reduced motion covers the reaction picker, comment panel and subtab indicator.
- `KwendiChatScreen`: tokens only, 48 dp 3D back button, token icon plate, `k-h1` title, `k-paper-grain` shell and reduced motion for the entrance.
- `KwendiIaFloating`: tokens only. FAB and send button use token 3D red, the BETA badge uses yellow tokens, the beta banner uses yellow tokens with `FlaskConical` (no test-tube emoji), the empty state drops the flag emoji, message bubbles use token colours, the close button is 48 dp and the input uses `input-duo`. Reduced motion covers the panel slide, FAB scale, tap and smooth scroll.
- No emoji or legacy classes remain in these files (only token `hsl(var(--k-*))` shadows, same as `Button`). Copy, data, routes and logic did not change.

## Kwendi IA — yellow beta banner (fix)

- `KwendiIaFloating`: the beta banner now uses a clear yellow fill (`bg-k-yellow-500`) with `k-yellow-800` text and a `k-yellow-700` bottom edge. Before, `bg-k-yellow-50` was so pale that it looked white. The BETA badge keeps `bg-k-yellow-500`. Checked in the browser: both compute to rgb(250, 193, 20).

## Kwendi IA on Home — no flash before the profile loads (fix)

- `AuthContext` now exposes `perfilPronto`, which turns true after the profile row (`tipo`) was read. It resets on sign-out and has a fallback if the profile call fails.
- `KwendiIaFloating` waits for `perfilPronto` before it shows. Before, the button painted while the profile was still loading. For a stealth account it then hid after the check, so it flashed on Home and then vanished. Now it never shows in that window.

## MinhaOfensivaSheet, banners, totem e Curiosidades — token pass (done)

- `MinhaOfensivaSheet`: tokens only, `k-scrim` overlay, `k-paper` sheet with `k-line` edge and `shadow-k-overlay`, 48 dp close button, token cards and icon plates, `Button` (gold) for the Premium invite, focus rings and reduced motion on the overlay and sheet.
- `BannerAnimacao` and `BannerVines`: plain hex and `rgba()` replaced by Kwendi tokens (`k-yellow`, `k-pink`, `k-green`, `k-surface`, `k-scrim`). Both return nothing when reduced motion is on, because they are decorative loops. No emoji.
- `TotemSeparador`: the module number uses `k-brown-700` text and token shadows; the drop shadow uses `k-scrim`; the float stops with reduced motion.
- Curiosidades keeps the old look: full-width 1/2/3-column grid, colour chips, photo cards with the colour badge, coloured "Saber mais" pill and the same fullscreen modal. `CuriosidadeCard`, `CuriosidadeModal` and `CuriosidadesScreen` now use tokens only. `CATEGORIAS` in `src/data/curiosidades.ts` points to `--k-*-500` fills plus a deep `tinta` token (added `--k-purple-700` and the `k-purple-700` utility) so badge text, subtitles and section headings reach AA on white. Colour fills use dark ink text. Chips are 48 dp, the modal close button is 48 dp, focus rings and reduced motion are added. No text below 12 px, no legacy classes.
- Copy, data content, routes and logic did not change.

## Legal modals, LegalPage and NotFound — token pass (done)

- `LegalModal`: tokens only, `k-scrim` overlay, `k-paper` sheet with `k-line` edge and `shadow-k-overlay`, 48 dp close button, focus ring, `role="dialog"`/`aria-modal` and reduced motion. Text goes up from 11 px to `k-caption`; summary box keeps the yellow/brown tokens with a token shadow.
- `FeedbackModal`: tokens only. Fields use `input-duo` and token textarea styling, the submit action is the shared `Button` (primary, block, loading), the success tick uses `k-green-700`, close button is 48 dp, focus ring and reduced motion added. Zod schema, Supabase call, toasts and the 1.6 s success close did not change. No 10/11 px text.
- `DevelopersModal`: tokens only, sheet look matches the other legal sheets, 48 dp close, icon plate with `k-red-50`/`k-red-700`, card 3D line edge, focus ring and reduced motion.
- `LegalPage`: replaced the `→` and `▾` text glyphs with lucide `ArrowRight` and `ChevronDown`, and added focus rings to the two footer links. Text, layout and scroll behaviour did not change.
- `NotFound`: tokens and `k-paper-grain` shell, `Compass` icon plate, `ArrowLeft` on the home link, 48 dp 3D token button, focus ring. Route, log and copy did not change.
- No emoji, legacy classes or raw colours remain in these files.

## Admin screens — token pass (done)

- `AdminLayout`: dark navy sidebar and raw red now use Kwendi tokens: `k-paper` page, `k-surface` sidebar with `k-line` edges, `k-red-700` title, 48 dp 3D nav links (active = red tint + line edge), 48 dp tester and logout buttons, focus rings. Layout and logout/tester logic did not change.
- `StatCard`: token card with line edge and `k-*` type. `RequireAdmin`: `k-paper` loader with reduced-motion spinner and status role. `AdminTestingBanner`: token paper pill, `k-yellow` shield and 48 dp `k-yellow` button, focus ring.
- `AdminLoginScreen`: light token page with `k-paper-grain`, token card, `input-duo` fields, token error box with `role="alert"`, shared `Button` with loading state, caption text at 12 px. Login logic did not change.
- `AdminDashboardScreen`: all Recharts axes, grids, series, pie slices, tooltips and legends now use Kwendi tokens; alert rows use yellow (warn), red (danger) and neutral (info) token boxes; card sections use the 3D token card. No raw hex or `rgba()`.
- `AdminRegionsScreen`, `AdminProgressScreen`, `AdminSessionsScreen`, `AdminAchievementsScreen`: same token cards, headings, chart colours and tooltip styling; tables use token headers, borders and hover.
- `AdminUsersScreen`: token header, 48 dp export button and filter chips (active red), token search field, token table with status badges (yellow furtivo, green signup, neutral local), 48 dp targets and focus rings.
- Copy, filters, CSV export, data source calls, routes and logic did not change. No emoji, legacy classes, raw colours or text under 12 px remain in the admin files.

## SplashScreen, StealthModeScreen and ApresentationScreen — token pass (done)

- `SplashScreen`: red screen uses `bg-k-red-600` and `text-k-surface`, reduced motion drops the fade and wordmark scale. Timing and navigation did not change.
- `StealthModeScreen`: tokens only. `k-paper-grain` shell, 48 dp 3D back button, avatar with token plate, `input-duo` username field, token error and policy boxes, `Button` (gold, loading) for "Avançar", `Button` (primary) on the success screen, focus rings and reduced motion. The 11 px counter is now `k-caption`. Logic, validation, Supabase calls and the 7-day math did not change.
- `ApresentationScreen`: CTA uses the shared `Button` (green, block, loading) and all white text uses `k-surface`. Pular and sound buttons have focus rings and icons are hidden from screen readers. `index.css` apresentation rules now use `k-surface`, `k-scrim`, `k-green-700` and `k-blue-500` instead of `--primary-foreground`, `--foreground` and `--kwendi-forest`; the welcome quote and Fronteiras frame rules use `k-yellow-500` and `k-blue-700`.
- No emoji, legacy classes or raw colours remain in these three screens.

## Browser check of Splash, StealthMode and Apresentation (done)

- Checked in headless Chromium at 390x844 and 1280x800.
- `SplashScreen`: fixed the red background. The `bg-k-red-600` utility lost to the unlayered `.app-shell` background, so the screen showed white. It now sets `hsl(var(--k-red-600))` inline, like the old screen did with `--primary`. White wordmark on red is visible again.
- `StealthModeScreen`: removed the forced line breaks in the two paragraphs and added `text-balance`. On phones the text no longer leaves one-word lines ("dias", "palavras"); it wraps as short even lines.
- `ApresentationScreen`: no visual problem found at either width. The panel, mascot, sound and Pular buttons and CTA keep the layout and contrast.

## Home path, desktop layout, mobile fold and lesson footer (done)

- `HomeScreen` lesson path: the static dashed vertical line is gone. A new `CaminhoZigZag` measures the live node rows and draws one curved SVG path per pair of nodes, so each lesson connects to the next along the zig-zag. Segments after a done lesson use `k-green-500`; the rest use `k-line-strong`. Node gap is now `gap-8`. Layout and status logic did not change.
- `HomeScreen` desktop (`lg:`): the wide shell is now a grid: lesson path on the left, sticky sidebar on the right with three cards: Ofensiva (opens the existing sheet), Missões diárias from `useMissoes` (short list plus "Ver todas as missões"), and a Ranking shortcut. Header and content share `max-w-6xl`.
- `HomeScreen` mobile: the continue card is a slim banner. The button sits inline (`size=\"md\"`) beside the title, the title uses `k-h3` on phones, and padding is smaller. About four lesson nodes are now visible above the nav on 390x844 instead of two to three.
- `ProfileScreen` + `CommunityFeed`: added an optional route state (`{ tab: \"comunidade\", subTab: \"ranking\" }`) and `initialSubTab` prop, so the Ranking shortcut opens the community ranking tab.
- `PassoComponents` `RodapePasso`: bottom padding is now `pb-[max(1rem,env(safe-area-inset-bottom))]`, so the Verificar/Continuar button clears the phone gesture bar.
- Checked `/home` in headless Chromium at 390x844 and 1280x800 with a temporary public preview route (reverted). The lesson footer and the ranking shortcut click were not viewed in the browser.

## FeaturesScreen redesign (done)

- Replaced the six identical feature cards with three groups: a green "Trilha de aprendizagem" card with a mini lesson trail and a "Kalunga!" word chip, a warm brown "Cultura & lendas" card with Avó Suzana, and four compact tactile pills (Modo Furtivo, Dicionário Vivo, Gemas & Loja, Premium) with small tags.
- Rewrote the header line and card copy to show the experience instead of listing specs ("Diz «Kalunga!» hoje. Amanhã já conversas.").
- Characters now carry an archetype badge, a coloured ring and an Umbundu greeting with a Portuguese translation. The strip uses speech-bubble cards instead of plain headshots. The modal shows the badge, greeting, translation and role line instead of the filler sentence. Greetings reuse Umbundu already in the lessons ("Kalunga!", "Wakolapo?", "Ame Otchali. Ove wakolapo?", "Ndapandula calwa!").
- Fixed `CardPalette`: the fill colour was passed as a class name, so the icon plates had no background. It now sets `background` in the style, so the plates show their token colour and 3D edge.
- Checked `/features` and the character modal in headless Chromium at 390x844 and 1280x900. Continue button, focus trap and Escape logic did not change.

## CardPalette icons and 3D edges (done)

- `shield` (Modo Furtivo): now a masquerade mask with two eye arcs instead of a security shield.
- `dictionary`: now a book with the letter A and sound waves instead of a magnifying glass with a plus.
- `drum` (Cultura Angolana): now a cylinder drum with top skin, rope band and lacing instead of the floating ellipse and ticks.
- `premium`: now a crown with a base line instead of the star with a tail.
- 3D edges: `gem` uses `purple-700` under `purple-500`; `premium` uses `brown-500` fill with `brown-700` edge and white ink. Both bottom bevels are now visible.
- Checked `/features` at 390x844 (2x) in headless Chromium. All six icon plates read clearly and show their darker bottom edge.

## Audit follow-up: Historias cards and Dicionario voice feedback (done)

- `HistoriasScreen`: removed the inline `linear-gradient` and inline `boxShadow` from story cards. Cards now use token surfaces (`bg-k-surface`, `border-k-line`, `shadow-[0_4px_0_hsl(var(--k-line))]`, `hover:shadow-k-raised`), token text colours and a small story-colour dot on the image. Locked price badge uses `k-yellow-50`/`k-yellow-500`/`k-yellow-800`.
- `DicionarioScreen`: while voice dictation is active, a red status strip appears under the search bar with five animated bars and the text "A ouvir… fala agora. Toca no microfone para parar." Bars stop with reduced motion. The mic button now has `aria-pressed` and a stop label. "Pedir à IA" is now a secondary button so it no longer competes with the main tools.
- The audit's top three items (Home trail, compact mobile card and desktop sidebar; lesson footer safe area; Features cards, icons and character modal) were already fixed in commits `47cad9e`, `fb07955` and `07d2ece`.
- Checked `/historias` and `/dicionario` at 390x844 (2x) in headless Chromium. The listening strip was not seen in the browser because headless Chromium has no speech recognition.

## Bespoke 2.5D artwork for icons, badges and shop items (done)

- New native Kwendi SVG art in `src/assets/icons/` and `KwendiIcon`: `mascara.svg` (friendly gold/crimson stealth mask), `tambor.svg` (Batuque drum for Cultura) and `pensador.svg` (gold/crimson compass for Curiosidades). `CardPalette` uses the mask and drum art for the Modo Furtivo and Cultura plates. `CuriosidadeCard` uses the compass art for Pensador.
- Activated the 3D badge PNGs already in `src/assets/missoes/`: `BadgeStar` now renders the real badge artwork per colour and `badge-bloqueada.png` when locked, so Achievements (Missões, Profile, Fronteiras results) show rendered badges instead of the old SVG star.
- 3D `trofeu.png` replaces generic Trophy line icons in Home ranking card, Profile level card and milestones, Fronteiras results and HistoriaFim reward states. `MissoesScreen` mascot now uses `soba-mascote.png`, and its chest banner uses a 3D badge.
- New `ItemLojaArte`: 2.5D token-based SVG micro-illustrations for every shop item (ice crystal + flame for Manter Chama, glossy `raioxp` bolt + star badge for Dobrador de XP, golden bulb, glossy heart, purple puzzle piece, Kianda shell with emerald waves, Sumbi tortoise shell with geometric carving, wooden kissange, ribbon + star medal). `ItemLojaIcone` uses these in Loja cards, buy/success modals and Mochila. No item emoji or Lucide item icons remain.
- Passed: `tsc -p tsconfig.app.json --noEmit` and `vite build`. Screens were not viewed in a browser in this environment.

## Remaining Lucide icons and emoji cleanup (done)
- New bespoke SVGs `fones.svg`, `relogio.svg`, `lingua.svg`, `pergaminho.svg`, `estrela.svg` in `src/assets/icons/`, registered in `KwendiIcon`.
- New `MissaoArte` maps mission actions to KwendiIcon art or the 3D trophy. `MissaoCard`, Home daily missions and `src/data/missoes.ts` no longer use Lucide icons.
- Shop tabs, premium cards, purchase success and reward modals, Dicionário IA button and Kwendi IA header now use KwendiIcon/3D trophy art.
- Removed unused emoji fields from `src/data/loja.ts` and `src/data/paisesAfrica.ts`, removed `emojiDrop`, and removed emoji from notification text, audio logs and Supabase function strings.

## Bespoke art for Curiosidades, Features and learner screens; conquistas cleanup (done)
- New bespoke Kwendi SVGs in `src/assets/icons/`, registered in `KwendiIcon`: 12 Curiosidades artworks (imbondeiro, nzinga, palanca, welwitschia, mufete, agostinho Neto, nontombi, umbundu, tundavala, maiombe, kalandula, mussivi) plus bussola, coroa, dicionario, caderno, mapa, calendario, microfone, letras, som, pecas, elo, aspas and globo.
- `CuriosidadeCard` uses Kwendi art for every item (Pensador kept), with `estrela` as fallback. `CuriosidadeModal` uses `aspas`, and the Curiosidades search field uses `lupa`.
- `CardPalette` now uses Kwendi art for all six feature tones (mascara, livro, dicionario, tambor, diamante, coroa) and no longer renders inline stroke SVG. FeaturesScreen uses `som` and `aspas` for the word-of-the-day and quote hints.
- BottomNav Curiosidades uses `bussola`. SecaoScreen uses `microfone`, `fones`, `letras`, `som`, `pecas`, `lingua`, `elo`, `coracao` and `pergaminho`. Historias and HistoriaDetalhe use `mapa`, `relogio`, `estrela`, `calendario` and `livro`. Profile links and badges use `lupa`, `caderno`, `livro`, `coroa` and `calendario`. Home uses `globo`, `pergaminho` and `coroa`. Dicionario search uses `lupa`; Caderno header uses `caderno`.
- Removed the unused `icone` field, `LucideIcon` type and all Lucide imports from `src/data/conquistas.ts`.
- Utility control icons (arrows, close, check, lock state, volume) stay Lucide. Admin back-office screens were not changed.
- Passed: `tsc -p tsconfig.app.json --noEmit` and `vite build`. Screens were not viewed in a browser.

## Missões hub de recompensas (done)
- `MissoesScreen`: header burocrático trocado por um banner ilustrado de Desafio Diário no topo, com o Baú do Dia (fechado/aberto), brilho radial dourado e barra de progresso "Conclui 3 missões hoje para abrir o Baú do Dia" com contador X/3. Quando 3 missões diárias estão concluídas, o baú abre e aparece o botão dourado "Resgatar prémios" (rola até às Diárias enquanto houver prémios por resgatar).
- Abas "Missões" e "Conquistas" agora são botões 3D com ícones Kwendi (`pergaminho` e `estrela`), cor ativa (dourado/vermelho), sombra inferior e efeito de afundar ao tocar.
- Alerta de baús pendentes deixou de ser caixa amarela tracejada: agora é um pedestal dourado com os baús 3D a flutuar e a pulsar, contagem em selo e texto "Tens N Baú(s) pronto(s) para desbloquear!". Tocar no baú abre-o.
- `MissaoCard`: cartão com relevo 3D (`border-2` + sombra inferior), selo de arte com borda e sombra na cor da missão, brilho dourado em pulso e barra dourada quando está pronta a resgatar; botão de resgate dourado com ícone `estrela`. Tudo respeita `prefers-reduced-motion`.
- `TimerBadge` usa `relogio` em vez do ícone Lucide Clock. Sem alterações a dados, recompensas ou lógica de resgate.
- Passed: `tsc -p tsconfig.app.json --noEmit` and `vite build`. Screen was not viewed in a browser.

## Conquistas — Sala de Troféus (done)

- `MissoesScreen` (aba Conquistas): o título passou a "Sala de Troféus" com a linha "Cada feito celebra a tua jornada pela cultura e língua de Angola." no lugar da nota técnica sobre badges de missão.
- Novo Placar do Colecionador no topo: troféu 3D, contagem "X / Y troféus", barra dourada de progresso do álbum, percentagem e um selo com o número de conquistas prontas a resgatar.
- O cartão da Avó Suzana passou a um balão de fala de jogo: avatar redondo com base 3D, rabicho apontado ao avatar e texto com relevo.
- `ConquistaCard`: medalhas bloqueadas ganham moldura e anel na cor da categoria, barra de progresso com 10 px de altura e contagem "X/Y" visível. Medalhas prontas a resgatar mostram moldura dourada, brilho pulsante e selo "Resgatar!". O movimento desliga com `useReducedMotion`.
- Sem alterações de dados, recompensas, lógica de resgate ou rotas. `tsc` e `vite build` passaram; não visto no browser.

## Conquistas — Avó Suzana e recorte das medalhas (done)

- `MissoesScreen`: o avatar do balão de fala passou a usar `src/assets/characters/suzana.jpg.asset.json` (Avó Suzana), no lugar do mascote Soba. O balão e a base 3D mantêm-se.
- `ConquistaCard`: o suporte da medalha passou de círculo de 72×72 px com `p-1.5` para uma moldura de 72×80 px (`h-20 w-[4.5rem]`, `rounded-k-lg`) na proporção natural das medalhas 3D (87×96 px), sem padding. A medalha deixa de encolher e de cortar a sombra.
- Sem alterações de dados, recompensas, lógica de resgate ou rotas. `tsc` e `vite build` passaram; não visto no browser.

## Conquistas — medalhas livres na proporção natural (done)

- Verificado no browser (`/missoes` → Conquistas): a moldura retangular apertada tocava e cortava os cantos das medalhas 3D.
- `ConquistaCard`: a moldura foi removida. Cada medalha fica livre num contentor `aspect-[88/95] w-[4.5rem]` (72×77,7 px, a proporção natural 88×95), sem padding e sem recorte. O brilho da categoria passa a um halo radial suave atrás da medalha; o halo dourado pulsante das prontas a resgatar mantém-se.
- Alinhamento confirmado no browser: o centro da medalha, da barra e do título coincide em todos os cartões (x = 91,3 px na primeira coluna).
- Sem alterações de dados, recompensas, lógica de resgate ou rotas. `tsc` e `vite build` passaram.

## Conquistas — medalhas recortadas uma a uma (done)

- As imagens originais das medalhas (87×96 px, `public/media/.../badge-*.png`) eram recortes irregulares de uma grelha: cada medalha estava deslocada de forma diferente dentro do frame, algumas tocavam a borda e havia fragmentos das medalhas vizinhas (bocado rosa na verde, risco vermelho na vermelha).
- Cada medalha foi recortada pelo seu próprio contorno, sem os fragmentos vizinhos, e centrada num canvas comum de 88×96 px com a mesma altura útil (86 px). Novos PNGs em `src/assets/missoes/badge-*.png` (9 ficheiros, incluindo `badge-bloqueada.png`).
- `BadgeStar` passou a importar esses PNGs diretamente (como o troféu), no lugar dos `.png.asset.json`. Os ficheiros originais em `public/media/` ficam intactos.
- Sem alterações de dados, recompensas, lógica de resgate ou rotas. `tsc` e `vite build` passaram; verificado no browser o estado bloqueado (34 medalhas alinhadas e centradas). Estados desbloqueado e pronto a resgatar não foram vistos no browser.
