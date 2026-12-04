/**
 * LanguageReel
 *
 * Cycles through an array of greeting words one at a time.
 * Each word enters from below and exits upward inside an
 * overflow-hidden container.
 *
 * Calls onComplete() after the final word has displayed for its interval.
 */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface LanguageReelProps {
  /** Greeting words to cycle through in order. */
  languages?: string[];
  /**
   * How long each word is shown before advancing, in milliseconds.
   */
  interval?: number;
  /** Called once, after the final word finishes. */
  onComplete?: () => void;
}

const DEFAULT_LANGUAGES = [
  "HELLO",
  "HOLA",
  "BONJOUR",
  "HALLO",
  "CIAO",
  "NAMASTE",
];

const ENTER_DURATION_S = 0.45;
const EASE = [0.22, 1, 0.36, 1] as const;

export function LanguageReel({
  languages = DEFAULT_LANGUAGES,
  interval = 620,
  onComplete,
}: LanguageReelProps) {
  const [index, setIndex] = useState(0);
  const onCompleteRef = useRef(onComplete);
  const shouldReduceMotion = useReducedMotion();

  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (index < languages.length - 1) {
      const timer = setTimeout(() => {
        setIndex((prev) => prev + 1);
      }, interval);
      return () => clearTimeout(timer);
    } else {
      // Last word reached (e.g. NAMASTE).
      // Display for interval duration, then trigger onComplete!
      const timer = setTimeout(() => {
        onCompleteRef.current?.();
      }, interval);
      return () => clearTimeout(timer);
    }
  }, [index, interval, languages.length]);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      style={{
        position: "relative",
        height: "1.25em",
        minWidth: "160px",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={languages[index]}
          aria-label={languages[index]}
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { y: "100%", filter: "blur(3px)", opacity: 0 }
          }
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : { y: "0%", filter: "blur(0px)", opacity: 1 }
          }
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : { y: "-100%", filter: "blur(3px)", opacity: 0 }
          }
          transition={{ duration: ENTER_DURATION_S, ease: EASE }}
          style={{
            position: "absolute",
            display: "block",
            width: "100%",
            textAlign: "center",
            willChange: "transform, opacity",
            lineHeight: 1,
          }}
        >
          {languages[index]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
