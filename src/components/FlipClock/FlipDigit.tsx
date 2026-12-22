import React, { useEffect, useRef, useState } from 'react';
import './FlipDigit.css';

interface FlipDigitProps {
  digit: string;
  reducedMotion?: boolean;
  flipDurationMs?: number;
  onFlipStart?: () => void;
}

export const FlipDigit: React.FC<FlipDigitProps> = React.memo(
  ({ digit, reducedMotion = false, flipDurationMs = 850, onFlipStart }) => {
    const [currentDigit, setCurrentDigit] = useState(digit);
    const [previousDigit, setPreviousDigit] = useState(digit);
    const [isFlipping, setIsFlipping] = useState(false);
    const [flipKey, setFlipKey] = useState(0);
    const timerRef = useRef<number | null>(null);
    const prevPropRef = useRef(digit);

    useEffect(() => {
      if (digit === prevPropRef.current) return;

      const oldDigit = prevPropRef.current;
      prevPropRef.current = digit;

      if (reducedMotion) {
        setPreviousDigit(digit);
        setCurrentDigit(digit);
        setIsFlipping(false);
        return;
      }

      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }

      setPreviousDigit(oldDigit);
      setCurrentDigit(digit);
      setIsFlipping(true);
      setFlipKey((k) => k + 1);
      onFlipStart?.();

      timerRef.current = window.setTimeout(() => {
        setPreviousDigit(digit);
        setIsFlipping(false);
        timerRef.current = null;
      }, flipDurationMs + 15);
    }, [digit, reducedMotion, flipDurationMs, onFlipStart]);

    useEffect(() => {
      return () => {
        if (timerRef.current) window.clearTimeout(timerRef.current);
      };
    }, []);

    return (
      <div
        className="flip-card"
        aria-label={currentDigit}
        style={
          {
            '--flip-half-duration': `${Math.round(flipDurationMs / 2)}ms`,
          } as React.CSSProperties
        }
      >
        {/* Static top half: shows new digit */}
        <div className="flip-half flip-upper flip-upper-static">
          <span className="digit-glyph">{currentDigit}</span>
        </div>

        {/* Static bottom half: shows old digit while top flap falls, then new digit */}
        <div className="flip-half flip-lower flip-lower-static">
          <span className="digit-glyph">{isFlipping ? previousDigit : currentDigit}</span>
        </div>

        {/* Animated flaps: only mounted during an active flip */}
        {isFlipping && (
          <>
            <div key={`up-${flipKey}`} className="flip-half flip-upper flip-upper-flap">
              <span className="digit-glyph">{previousDigit}</span>
            </div>
            <div key={`dn-${flipKey}`} className="flip-half flip-lower flip-lower-flap">
              <span className="digit-glyph">{currentDigit}</span>
            </div>
          </>
        )}

        <div className="flip-split-line" />
        <div className="flip-hinge flip-hinge-left" />
        <div className="flip-hinge flip-hinge-right" />
      </div>
    );
  }
);

FlipDigit.displayName = 'FlipDigit';

