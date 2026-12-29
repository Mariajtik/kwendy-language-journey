/**
 * KwendiAvatar.tsx
 * ----------------
 * Kwendi as parts, not one flat picture. Parts let her act:
 *   - blink now and then (sometimes twice);
 *   - look at the pointer;
 *   - speak in syllable bursts with a matching brow lift;
 *   - wave with three glad hand swings, palm to the viewer, and a happy eye squint;
 *   - breathe, with the hair buns swaying a beat behind.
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

/* ---- waving arm ----
   The traced ARM_R is one straight limb that ends in a side-view mitten, the
   resting hand on the card. To wave like a person, the waving arm is a small
   rig in the same flat card style:
     - upper arm: lifts from the shoulder out to the side;
     - forearm: swings around the elbow, so only the forearm and hand wave;
     - hand: palm to the viewer (four fingers up, thumb toward the head),
       swinging a beat behind the forearm.
   Rest lengths and thickness follow the traced arm: shoulder (412 495),
   elbow (440.6 550), wrist (474.1 614.2), limb width 43 -> 42. */
/* Hand frame: origin at the wrist, fingers toward -y. She waves with her left
   hand (on the viewer's right), so with the palm to the viewer the thumb sits
   on the outer side (+x) and the pinky toward the head (-x). The heel, palm
   and thumb web are one smooth outline, as wide as the wrist at the bottom,
   so no notch or step shows where the hand meets the forearm. */
const WAVE_HAND = (
  <>
    <path
      d="M -20.8 0 C -21.0 -3 -22.4 -9 -23.125 -18 L -23.125 -46 L 23.125 -46 L 23.125 -18 C 22.4 -9 21.0 -3 20.8 0 C 19.5 6 13 11 0 11 C -13 11 -19.5 6 -20.8 0 Z"
      fill={SKIN}
    />
    {/* four fingers; the pinky is toward the head, the index next to the thumb */}
    <rect x={-23.125} y={-76} width={11.75} height={42} rx={5.875} fill={SKIN} />
    <rect x={-11.625} y={-86} width={11.75} height={52} rx={5.875} fill={SKIN} />
    <rect x={-0.125} y={-90} width={11.75} height={56} rx={5.875} fill={SKIN} />
    <rect x={11.375} y={-84} width={11.75} height={50} rx={5.875} fill={SKIN} />
    {/* thumb, out to the outer side */}
    <path d="M 20 -20 L 36 -40" fill="none" stroke={SKIN} strokeWidth={15} strokeLinecap="round" />
  </>
);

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
  const [bocaAberta, setBocaAberta] = useState(false);
  const [sobrancelhaPulso, setSobrancelhaPulso] = useState(false);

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
    /* backstop: the arm clears the wave on animationend, this only fires if
       the browser never runs the animation */
    const down = window.setTimeout(() => setWaving(false), 4500);
    return () => {
      window.clearTimeout(up);
      window.clearTimeout(down);
    };
  }, [reduce, waveOnMount]);

  /* ---- Speech cadence: 2-3 quick syllables, then a short pause ---- */
  useEffect(() => {
    if (!speaking || reduce) {
      setBocaAberta(false);
      setSobrancelhaPulso(false);
      return;
    }
    let alive = true;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(
        window.setTimeout(() => {
          if (alive) fn();
        }, ms),
      );
    };
    const burst = () => {
      const silabas = 2 + Math.floor(Math.random() * 2);
      later(() => setSobrancelhaPulso(true), 0);
      later(() => setSobrancelhaPulso(false), 320);
      let t = 0;
      for (let i = 0; i < silabas; i += 1) {
        const abre = 95 + Math.random() * 45;
        const fecha = 75 + Math.random() * 35;
        later(() => setBocaAberta(true), t);
        t += abre;
        later(() => setBocaAberta(false), t);
        t += fecha;
      }
      later(burst, t + 320 + Math.random() * 380);
    };
    later(burst, 160);
    return () => {
      alive = false;
      timers.forEach(window.clearTimeout);
    };
  }, [speaking, reduce]);

  const sobrancelhasErguidas = waving || sobrancelhaPulso;
  const olhosFelizes = waving && !reduce && !blinking;

  const eye = (side: "L" | "R", { cx, cy }: { cx: number; cy: number }) => (
    <g>
      <defs>
        <clipPath id={`kwendi-eye-${side}`}>
          <circle cx={cx} cy={cy} r={EYE_RADIUS} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={EYE_RADIUS} fill={WHITE} />
      {blinking || olhosFelizes ? (
        <path
          d={
            olhosFelizes
              ? `M ${cx - 22} ${cy + 5} Q ${cx} ${cy - 15} ${cx + 22} ${cy + 5}`
              : `M ${cx - 23} ${cy + 1} Q ${cx} ${cy + 13} ${cx + 23} ${cy + 1}`
          }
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
        <g className="k-breathe">
        {/* waist strip: fills the gap between the top and skirt, as on the card */}
        <rect x={286} y={530} width={102} height={32} fill={SKIN} />
        <g className="k-buns">
          <path d={BUN_L} fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" />
          <path d={BUN_R} fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" />
        </g>

        {/* ---------------- head ---------------- */}
        <motion.g
          style={{ originX: 0.495, originY: 0.833 }}
          animate={reduce ? undefined : { rotate: waving ? -2.4 : 0 }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 16 }}
        >
        <motion.g
          animate={reduce ? undefined : { y: [0, -2, 0] }}
          transition={reduce ? undefined : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* solid skin under the face and fringe: removes traced-in gaps */}
          <ellipse cx={330} cy={302} rx={128} ry={104} fill={SKIN} />
          <path d={FACE} fill={SKIN} />
          {/* fill the eye sockets so no background shows around the whites */}
          <circle cx={EYE_L.cx} cy={EYE_L.cy} r={32.5} fill={SKIN} />
          <circle cx={EYE_R.cx} cy={EYE_R.cy} r={32.5} fill={SKIN} />
          <circle cx={209} cy={293} r={11} fill={SKIN} />
          <circle cx={461} cy={292.5} r={11} fill={SKIN} />
          <circle cx={209} cy={293} r={6} fill={EAR} />
          <circle cx={461.5} cy={292.5} r={6} fill={EAR} />

          <path d={HAIR_PATH} fill={HAIR} stroke={HAIR} strokeWidth={2.5} strokeLinejoin="round" />
          {/* clear the right-brow area of the traced fringe so the brow sits on skin */}
          <path
            d="M 360 244 C 370 240 380 236 386 236 C 390 243 396 250 397 258 L 397 263 L 345 263 C 350 256 355 249 360 244 Z"
            fill={SKIN}
          />
          <path
            d="M 374 151 C 372 175 370 198 367 216"
            fill="none"
            stroke={HAIR_DARK}
            strokeWidth={2.6}
            strokeLinecap="round"
            opacity={0.65}
          />
          <motion.g
            animate={reduce ? undefined : { y: sobrancelhasErguidas ? -3 : 0 }}
            transition={{ duration: reduce ? 0 : 0.15, ease: "easeOut" }}
          >
            <path d="M 262 255 Q 288 243 314 256" fill="none" stroke={HAIR_DARK} strokeWidth={6.5} strokeLinecap="round" />
            <path d="M 355 254 Q 380 243 404 256" fill="none" stroke={HAIR_DARK} strokeWidth={6.5} strokeLinecap="round" />
          </motion.g>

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
                    ? {
                        opacity: 1,
                        scaleY: bocaAberta ? 1 : 0.28,
                        scaleX: bocaAberta ? 1.04 : 0.94,
                      }
                    : { opacity: 0, scaleY: 0.2, scaleX: 1 }
                }
                transition={speaking ? { duration: 0.07, ease: "easeOut" } : { duration: 0.2 }}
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
        </motion.g>

        {/* ---------------- arms (behind the top) ---------------- */}
        {/* both arms rest under the shirt: only the part outside its edge shows */}
        <g className={waving ? "k-arm-left k-arm-left-wave" : "k-arm-left"}>
          <path d={ARM_L} fill={SKIN} />
        </g>
        <g className="k-arm">
          {/* armpit filler: hidden under the shirt and arm at rest, it fills the
              wedge that opens while the arm lifts so no background shows */}
          <ellipse cx={414} cy={521} rx={13} ry={23} fill={SKIN} />
          {/* rest: the traced arm with the mitten hand, as on the card */}
          <g className={waving ? "k-hand-rest k-hand-hidden" : "k-hand-rest"}>
            <path d={ARM_R} fill={SKIN} />
          </g>
          {/* wave: the waving rig; the classes on the inner groups run the wave */}
          <g
            className={waving ? "k-hand-wave k-arm-up" : "k-hand-wave k-hand-hidden"}
            onAnimationEnd={() => setWaving(false)}
          >
            {/* upper arm: lifts from the shoulder */}
            <g className="k-upper">
              <g transform="translate(412 495) rotate(62.48)">
                <rect x={-21.5} y={-21.5} width={105} height={43} rx={21.5} fill={SKIN} />
              </g>
              {/* forearm: swings around the elbow */}
              <g className="k-fore">
                <g transform="translate(440.6 550) rotate(62.48)">
                  <rect x={-6} y={-21} width={84.4} height={42} rx={21} fill={SKIN} />
                </g>
                {/* hand: palm to the viewer, swinging late around the wrist */}
                <g className="k-wrist">
                  <g transform="translate(474.1 614.2)">{WAVE_HAND}</g>
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* ---------------- top ---------------- */}
        <path d={TOP} fill={RED} stroke={RED} strokeWidth={5} strokeLinejoin="round" />
        {/* neck: short skin strip between the chin and the high collar, as on the card */}
        <rect x={317.5} y={390} width={42} height={14.5} fill={SKIN} />

        {/* ---------------- skirt ---------------- */}
        <path
          d="M 296 556 C 288 560 283 566 279 574 C 272 590 267 606 262 622 C 255 646 249 664 243 682 C 240 690 239 698 241 706 C 244 715 252 720 264 720 L 406 720 C 418 720 432 716 435 706 C 437 698 436 690 433 682 C 427 664 421 646 414 622 C 409 606 404 590 397 574 C 393 566 388 560 380 556 Z"
          fill={INK}
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d={starPath(378, 571.5, 11)} fill={GOLD} />
        </g>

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
