/**
 * KwendiAvatar.tsx
 * ----------------
 * Kwendi as parts, not one flat picture. Parts let her act:
 *   - blink now and then (sometimes twice);
 *   - look at the pointer;
 *   - open and close her mouth while a line is "spoken";
 *   - wave soon after she appears.
 *
 * Every silhouette below is traced from the character card `kwendi.jpg`
 * (see `kwendiShapes.ts`), so the rest pose is the same drawing: same face,
 * same hair, same hands, same boots. The face details (eyes, brows, mouth,
 * blush) are small measured shapes on top, because they must move.
 *
 * With `prefers-reduced-motion` she stays still: one pose, open eyes, no wave.
 */
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ARM_L, ARM_R, BOOTS, BUN_L, BUN_R, CLIP, FACE, HAIR as HAIR_PATH, LASH_L, LASH_R, TOP } from "./kwendiShapes";

/* ---- colours, sampled from kwendi.jpg ---- */
const SKIN = "#E18D71";
const SKIN_SHADE = "#D3836A";
const HAIR = "#775240";
const HAIR_DARK = "#6A4A38";
const RED = "#FF4D4D";
const INK = "#232323";
const GOLD = "#FABA1A";
const EAR = "#F6A091";
const BLUSH = "#DD7460";
const HATCH = "#C8644D";
const MOUTH = "#9A462A";
const MOUTH_DARK = "#7A4030";
const TONGUE = "#C4595C";
const IRIS = "#935530";
const LID = "#393836";
const WHITE = "#FFFFFD";
const NOSE = "#8F3B1F";

/* ---- face landmarks (measured on the card) ---- */
const EYE_L = { cx: 285.5, cy: 301 };
const EYE_R = { cx: 377.5, cy: 301 };
const EYE_RADIUS = 29.5;

/** Five-point star, used on the skirt. */
const starPath = (cx: number, cy: number, r: number) => {
  const inner = r * 0.5;
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? r : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + radius * Math.cos(angle)).toFixed(1)} ${(cy + radius * Math.sin(angle)).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

/** One blush: soft oval plus three short ticks. */
const Blush = ({ cx }: { cx: number }) => (
  <g>
    <ellipse cx={cx} cy={348.5} rx={16} ry={11} fill={BLUSH} opacity={0.95} />
    <g stroke={HATCH} strokeWidth={3} strokeLinecap="round" opacity={0.8}>
      <path d={`M ${cx - 5} 341 L ${cx - 8} 353`} />
      <path d={`M ${cx + 1} 340 L ${cx - 2} 352`} />
      <path d={`M ${cx + 7} 341 L ${cx + 4} 353`} />
    </g>
  </g>
);

export const KwendiAvatar = ({
  speaking = false,
  waveOnMount = true,
  className,
}: {
  speaking?: boolean;
  waveOnMount?: boolean;
  className?: string;
}) => {
  const reduce = useReducedMotion() ?? false;
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [blinking, setBlinking] = useState(false);
  const [waving, setWaving] = useState(false);

  /* ---- Look at the pointer ---- */
  const gazeRawX = useMotionValue(0);
  const gazeRawY = useMotionValue(0);
  const gazeX = useSpring(gazeRawX, { stiffness: 120, damping: 18, mass: 0.4 });
  const gazeY = useSpring(gazeRawY, { stiffness: 120, damping: 18, mass: 0.4 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (event: PointerEvent) => {
      const box = wrapRef.current?.getBoundingClientRect();
      if (!box) return;
      const faceX = box.left + box.width * 0.5;
      const faceY = box.top + box.height * 0.3;
      const dx = event.clientX - faceX;
      const dy = event.clientY - faceY;
      const reach = Math.min(1, Math.abs(dx) / (window.innerWidth * 0.5));
      gazeRawX.set(Math.max(-4, Math.min(4, dx / 70)) * Math.max(0.4, reach));
      gazeRawY.set(Math.max(-3, Math.min(3, dy / 140)));
    };
    const onLeave = () => {
      gazeRawX.set(0);
      gazeRawY.set(0);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [reduce, gazeRawX, gazeRawY]);

  /* ---- Blink on a human rhythm: 2.4 s to 6 s, sometimes twice ---- */
  useEffect(() => {
    if (reduce) return;
    let alive = true;
    const timers: number[] = [];
    const close = (ms: number) => {
      setBlinking(true);
      timers.push(window.setTimeout(() => alive && setBlinking(false), ms));
    };
    const schedule = () => {
      timers.push(
        window.setTimeout(() => {
          if (!alive) return;
          close(120);
          if (Math.random() < 0.28) {
            timers.push(window.setTimeout(() => alive && close(100), 300));
          }
          schedule();
        }, 2400 + Math.random() * 3600),
      );
    };
    schedule();
    return () => {
      alive = false;
      timers.forEach(window.clearTimeout);
    };
  }, [reduce]);

  /* ---- Wave soon after she appears ---- */
  useEffect(() => {
    if (reduce || !waveOnMount) return;
    const up = window.setTimeout(() => setWaving(true), 1100);
    const down = window.setTimeout(() => setWaving(false), 3900);
    return () => {
      window.clearTimeout(up);
      window.clearTimeout(down);
    };
  }, [reduce, waveOnMount]);

  const eye = (side: "L" | "R", { cx, cy }: { cx: number; cy: number }) => (
    <g>
      <defs>
        <clipPath id={`kwendi-eye-${side}`}>
          <circle cx={cx} cy={cy} r={EYE_RADIUS} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={EYE_RADIUS} fill={WHITE} />
      {blinking ? (
        <path
          d={`M ${cx - 23} ${cy + 1} Q ${cx} ${cy + 13} ${cx + 23} ${cy + 1}`}
          fill="none"
          stroke={LID}
          strokeWidth={5}
          strokeLinecap="round"
        />
      ) : (
        <g clipPath={`url(#kwendi-eye-${side})`}>
          <motion.g style={{ x: gazeX, y: gazeY }}>
            <circle cx={cx} cy={cy - 0.5} r={18.5} fill={IRIS} />
            <path d={`M ${cx - 18.5} ${cy - 0.5} A 18.5 18.5 0 0 1 ${cx + 18.5} ${cy - 0.5} Z`} fill={LID} />
            <circle cx={cx + 14} cy={cy + 11} r={7.6} fill={WHITE} />
            <circle cx={cx - 10} cy={cy - 15} r={5} fill={WHITE} />
          </motion.g>
        </g>
      )}
      <path d={side === "L" ? LASH_L : LASH_R} fill={LID} />
    </g>
  );

  return (
    <div ref={wrapRef} className={className}>
      <svg viewBox="56 91 560 900" role="img" aria-label="Kwendi" className="h-full w-full">
        {/* ---------------- hair behind + body base ---------------- */}
        <path d={BUN_L} fill={HAIR} />
        <path d={BUN_R} fill={HAIR} />
        {/* skin backing: fills hairline gaps so the video never shows through */}
        <rect x={270} y={392} width={120} height={170} rx={28} fill={SKIN} />
        <rect x={308} y={380} width={56} height={56} fill={SKIN} />
        <rect x={266} y={530} width={126} height={32} fill={SKIN} />

        {/* ---------------- head ---------------- */}
        <motion.g
          style={{ originX: 0.495, originY: 0.833 }}
          animate={reduce ? {} : { y: [0, -2, 0] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* solid skin under the face and fringe: removes traced-in gaps */}
          <ellipse cx={330} cy={302} rx={114} ry={88} fill={SKIN} />
          <path d={FACE} fill={SKIN} />
          {/* fill the eye sockets so no background shows around the whites */}
          <circle cx={EYE_L.cx} cy={EYE_L.cy} r={32.5} fill={SKIN} />
          <circle cx={EYE_R.cx} cy={EYE_R.cy} r={32.5} fill={SKIN} />
          <circle cx={209} cy={293} r={6} fill={EAR} />
          <circle cx={461.5} cy={292.5} r={6} fill={EAR} />

          <path d={HAIR_PATH} fill={HAIR} />
          {/* soft fringe lobe where the trace left a narrow notch */}
          <path d="M 354 250 C 362 236 371 226 380 222 C 389 228 394 240 398 253 C 388 254.5 376 252.5 364 251 Z" fill={HAIR} />
          <path d="M 356 150 L 396 150 L 383 236 L 371 236 Z" fill={HAIR} />
          <path
            d="M 374 151 C 372 175 370 198 367 216"
            fill="none"
            stroke={HAIR_DARK}
            strokeWidth={2.6}
            strokeLinecap="round"
            opacity={0.65}
          />
          <path d="M 277 269 Q 289 259 302 268" fill="none" stroke={HAIR} strokeWidth={4} strokeLinecap="round" />
          <path d="M 360 268 Q 374 259 386 269" fill="none" stroke={HAIR} strokeWidth={4} strokeLinecap="round" />

          {eye("L", EYE_L)}
          {eye("R", EYE_R)}

          {/* nose */}
          <path d="M 322 325 Q 331 331 340 325" fill="none" stroke={NOSE} strokeWidth={4} strokeLinecap="round" />

          {/* mouth: closed smile, and an open mouth while she speaks */}
          <g transform="translate(334 355)">
            <motion.path
              d="M -24 -4 Q -1 6 24 -5"
              fill="none"
              stroke={MOUTH}
              strokeWidth={4.5}
              strokeLinecap="round"
              initial={false}
              animate={{ opacity: speaking && !reduce ? 0 : 1 }}
              transition={{ duration: 0.15 }}
            />
            {!reduce && (
              <motion.g
                initial={false}
                animate={
                  speaking
                    ? { opacity: 1, scaleY: [0.35, 1, 0.5, 0.95, 0.4, 0.85, 0.35], scaleX: [1, 1.05, 0.95, 1.02, 1] }
                    : { opacity: 0, scaleY: 0.2, scaleX: 1 }
                }
                transition={
                  speaking
                    ? { duration: 3.1, repeat: Infinity, ease: "easeInOut", repeatType: "loop" }
                    : { duration: 0.2 }
                }
                style={{ originX: 0.5, originY: 0.5 }}
              >
                <ellipse cx={0} cy={1} rx={13} ry={10} fill={MOUTH_DARK} />
                <ellipse cx={0} cy={6} rx={8} ry={5} fill={TONGUE} />
              </motion.g>
            )}
          </g>

          <Blush cx={269.5} />
          <Blush cx={394.5} />

          <path d={CLIP} fill={GOLD} />
        </motion.g>

        {/* ---------------- arms (behind the top) ---------------- */}
        <path d={ARM_L} fill={SKIN} />
        <g className={waving ? "k-arm k-arm-up" : "k-arm"}>
          <path d={ARM_R} fill={SKIN} />
        </g>

        {/* ---------------- top ---------------- */}
        <path d={TOP} fill={RED} />

        {/* ---------------- skirt ---------------- */}
        <path
          d="M 296 556 C 288 560 283 566 279 574 C 272 590 267 606 262 622 C 255 646 249 664 243 682 C 240 690 239 698 241 706 C 244 715 252 720 264 720 L 406 720 C 418 720 432 716 435 706 C 437 698 436 690 433 682 C 427 664 421 646 414 622 C 409 606 404 590 397 574 C 393 566 388 560 380 556 Z"
          fill={INK}
        />
        <path d={starPath(378, 571.5, 11)} fill={GOLD} />

        {/* ---------------- legs + boots ---------------- */}
        <rect x={284} y={721} width={105} height={148} fill={SKIN} />
        <rect x={284} y={721} width={53} height={148} fill={SKIN} />
        <rect x={339} y={721} width={50} height={148} fill={SKIN} />
        <rect x={304} y={757} width={24} height={32} rx={8} fill={SKIN_SHADE} />
        <rect x={352} y={757} width={22} height={32} rx={8} fill={SKIN_SHADE} />
        <path d="M 337.5 721 L 337.5 868" stroke="#C97C63" strokeWidth={2} />
        <path d={BOOTS} fill={RED} />
        <path d="M 337.5 872 L 337.5 914" stroke="#D93B38" strokeWidth={3} />
      </svg>
    </div>
  );
};
