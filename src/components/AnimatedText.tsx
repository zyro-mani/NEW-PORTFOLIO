import React, { useMemo, useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useIsDesktopPointer } from '../hooks/useIsDesktopPointer';

interface CharacterProps {
  char: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

const Character: React.FC<CharacterProps> = ({ char, index, total, progress }) => {
  // Map this character's index to a specific scroll progress range.
  // Add a slight overlap so characters fade in smoothly together.
  const overlap = 8;
  const rangeStart = index / (total + overlap);
  const rangeEnd = (index + overlap) / (total + overlap);

  const opacity = useTransform(progress, [rangeStart, rangeEnd], [0.2, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block">
      {char}
    </motion.span>
  );
};

interface WordProps {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

const Word: React.FC<WordProps> = ({ word, index, total, progress }) => {
  const overlap = 4;
  const rangeStart = index / (total + overlap);
  const rangeEnd = (index + overlap) / (total + overlap);
  const opacity = useTransform(progress, [rangeStart, rangeEnd], [0.2, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block whitespace-nowrap">
      {word}
    </motion.span>
  );
};

interface AnimatedTextProps {
  text: string;
  className?: string;
}

const ScrollAnimatedText: React.FC<AnimatedTextProps & { perWord: boolean }> = ({
  text,
  className = '',
  perWord,
}) => {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.2'],
  });

  const { tokens, totalChars, totalWords } = useMemo(() => {
    let cursor = 0;
    let wordCount = 0;
    const parts = text.split(/(\s+)/).map((part) => {
      const startIndex = cursor;
      cursor += part.length;
      const isSpace = /^\s+$/.test(part);
      const wordIndex = isSpace ? -1 : wordCount++;
      return {
        part,
        isSpace,
        startIndex,
        wordIndex,
      };
    });
    return { tokens: parts, totalChars: text.length, totalWords: wordCount };
  }, [text]);

  return (
    <p ref={containerRef} className={className}>
      {tokens.map((token, tokenIdx) =>
        token.isSpace ? (
          <React.Fragment key={tokenIdx}>{token.part}</React.Fragment>
        ) : perWord ? (
          <Word
            key={tokenIdx}
            word={token.part}
            index={token.wordIndex}
            total={totalWords}
            progress={scrollYProgress}
          />
        ) : (
          <span key={tokenIdx} className="inline-block whitespace-nowrap">
            {token.part.split('').map((char, charOffset) => (
              <Character
                key={charOffset}
                char={char}
                index={token.startIndex + charOffset}
                total={totalChars}
                progress={scrollYProgress}
              />
            ))}
          </span>
        )
      )}
    </p>
  );
};

export const AnimatedText: React.FC<AnimatedTextProps> = ({ text, className = '' }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();

  if (prefersReducedMotion) {
    return <p className={className}>{text}</p>;
  }

  return <ScrollAnimatedText text={text} className={className} perWord={!isDesktopPointer} />;
};
