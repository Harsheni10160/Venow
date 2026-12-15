"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

interface TypingTextProps {
  text: string;
  /** Whether the coordinated sequence has started (runs once on first true). */
  start: boolean;
  /** Delay (ms) after `start` becomes true before typing begins. */
  startDelayMs?: number;
  /** Interval (ms) per character. */
  charIntervalMs?: number;
  /** How long (ms) the cursor lingers after typing completes before hiding. */
  cursorHideDelayMs?: number;
  onComplete?: () => void;
  className?: string;
}

export function TypingText({
  text,
  start,
  startDelayMs = 1250,
  charIntervalMs = 13,
  cursorHideDelayMs = 650,
  onComplete,
  className = "",
}: TypingTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const [charCount, setCharCount] = useState(0);
  const [cursorVisible, setCursorVisible] = useState(false);

  const startedRef = useRef(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (prefersReducedMotion) {
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }

    if (!start || startedRef.current) return;
    startedRef.current = true;

    let intervalId: number | undefined;
    let hideCursorTimeoutId: number | undefined;

    const startTimeoutId = window.setTimeout(() => {
      setCursorVisible(true);
      let current = 0;

      intervalId = window.setInterval(() => {
        current += 1;
        setCharCount(current);

        if (current >= text.length) {
          if (intervalId !== undefined) window.clearInterval(intervalId);
          if (!completedRef.current) {
            completedRef.current = true;
            onCompleteRef.current?.();
          }
          hideCursorTimeoutId = window.setTimeout(() => {
            setCursorVisible(false);
          }, cursorHideDelayMs);
        }
      }, charIntervalMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(startTimeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
      if (hideCursorTimeoutId !== undefined) {
        window.clearTimeout(hideCursorTimeoutId);
      }
    };
  }, [
    charIntervalMs,
    cursorHideDelayMs,
    prefersReducedMotion,
    start,
    startDelayMs,
    text.length,
  ]);

  const displayedText = prefersReducedMotion
    ? text
    : text.slice(0, charCount);

  return (
    <p className={`relative ${className}`}>
      {/* Invisible full text reserves exact wrapped height to prevent CLS */}
      <span aria-hidden="true" className="invisible block select-none">
        {text}
      </span>

      {/* Accessible complete sentence for assistive technologies */}
      <span className="sr-only">{text}</span>

      {/* Live progressive typed overlay */}
      <span aria-hidden="true" className="absolute inset-0 block">
        {displayedText}
        {!prefersReducedMotion && cursorVisible ? (
          <span
            data-testid="typing-cursor"
            className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[0.14em] animate-pulse bg-[#F4F7FB]"
          />
        ) : null}
      </span>
    </p>
  );
}
