import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./Loader.css";

const TEXTS = ["Mit Chadotara", "Design", "Innovation"];
const STEP_MS = 520;
const HOLD_MS = 180;

/**
 * Lightweight editorial intro.
 * Progress is driven by 3 state updates (not a 20ms interval) and the bar
 * animates in CSS, so the main thread stays free for first paint.
 */
export function Loader({ onComplete }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timers = [];
    TEXTS.forEach((_, i) => {
      if (i === 0) return;
      timers.push(setTimeout(() => setIndex(i), i * STEP_MS));
    });
    timers.push(
      setTimeout(() => onComplete?.(), TEXTS.length * STEP_MS + HOLD_MS)
    );
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  const progress = Math.round(((index + 1) / TEXTS.length) * 100);

  return (
    <motion.div
      className="loader-container"
      initial={{ opacity: 1 }}
      exit={{ y: "-100%", transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
    >
      <div className="loader-bg-wrapper" aria-hidden="true">
        <div className="loader-glow loader-glow-a" />
        <div className="loader-glow loader-glow-b" />
      </div>

      <div className="loader-corner-tl">
        <img src="/Logo.webp" alt="Mit Chadotara" width="24" height="24" className="loader-logo" />
        <span>Mit Chadotara</span>
      </div>
      <div className="loader-corner-bl">Loading Experience</div>
      <div className="loader-progress-text" aria-hidden="true">{progress}%</div>

      <div className="loader-text-wrapper" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.34, ease: [0.25, 0.4, 0.25, 1] }}
            className="loader-text"
          >
            {TEXTS[index]}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="loader-progress-bar-container" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div className="loader-progress-bar" style={{ width: `${progress}%` }} />
      </div>
    </motion.div>
  );
}

export default Loader;
