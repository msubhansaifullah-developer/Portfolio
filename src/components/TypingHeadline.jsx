import { Fragment, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const TYPE_MS = 68;
const HOLD_MS = 2400;
const DELETE_STEP_MS = 72;
const SWAP_MS = 320;
const ENTER_SECONDS = 0.4;
const EXIT_SECONDS = 0.26;

const GRADIENT_STOPS = [
  [167, 139, 250],
  [139, 92, 246],
  [96, 165, 250],
];

function gradientAt(position) {
  const clamped = Math.min(Math.max(position, 0), 1);
  const scaled = clamped * (GRADIENT_STOPS.length - 1);
  const segment = Math.min(Math.floor(scaled), GRADIENT_STOPS.length - 2);
  const progress = scaled - segment;
  const from = GRADIENT_STOPS[segment];
  const to = GRADIENT_STOPS[segment + 1];
  const channels = from.map((value, channel) => Math.round(value + (to[channel] - value) * progress));
  return `rgb(${channels.join(", ")})`;
}

export default function TypingHeadline({ phrases, className = "" }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(() => (phrases[0] ?? "").length);
  const [phase, setPhase] = useState("hold");
  const [animateIn, setAnimateIn] = useState(false);

  const phrase = phrases[index] ?? "";
  const words = phrase.split(" ");
  const animate = animateIn && !reduceMotion;

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  useEffect(() => {
    if (!animateIn || reduceMotion || phrases.length < 2) return undefined;

    if (phase === "hold") {
      const timer = setTimeout(() => setPhase("delete"), HOLD_MS);
      return () => clearTimeout(timer);
    }

    if (phase === "delete") {
      if (visible > 0) {
        const timer = setTimeout(() => setVisible((count) => Math.max(count - 1, 0)), DELETE_STEP_MS);
        return () => clearTimeout(timer);
      }
      const timer = setTimeout(() => {
        setIndex((current) => (current + 1) % phrases.length);
        setPhase("type");
      }, SWAP_MS);
      return () => clearTimeout(timer);
    }

    if (visible >= phrase.length) {
      setPhase("hold");
      return undefined;
    }

    const timer = setTimeout(() => setVisible((count) => count + 1), TYPE_MS);
    return () => clearTimeout(timer);
  }, [animateIn, phase, phrase, phrases, reduceMotion, visible]);

  const gradientSpan = Math.max(phrase.length - 1, 1);
  let offset = 0;

  return (
    <span className={className}>
      {words.map((word, wordIndex) => {
        const start = offset;
        offset += word.length + 1;
        const spaceVisible = visible > start + word.length;

        return (
          <Fragment key={`${index}-${wordIndex}`}>
            <span className="inline-block whitespace-nowrap">
              <AnimatePresence initial={false}>
                {Array.from(word).map((character, charIndex) => {
                  const position = start + charIndex;
                  if (position >= visible) return null;

                  return (
                    <motion.span
                      key={`${index}-${position}`}
                      aria-hidden="true"
                      className="inline-block whitespace-pre"
                      style={{ color: gradientAt(position / gradientSpan) }}
                      initial={animate ? { opacity: 0, y: "0.18em", filter: "blur(8px)" } : false}
                      animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
                      exit={
                        reduceMotion
                          ? undefined
                          : {
                              opacity: 0,
                              y: "-0.14em",
                              filter: "blur(6px)",
                              transition: { duration: EXIT_SECONDS, ease: "easeIn" },
                            }
                      }
                      transition={{ duration: ENTER_SECONDS, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {character}
                    </motion.span>
                  );
                })}
              </AnimatePresence>
            </span>
            {spaceVisible ? " " : null}
          </Fragment>
        );
      })}
      <span aria-hidden="true" className="type-caret" />
    </span>
  );
}
