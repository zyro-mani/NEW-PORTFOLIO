import React, { useEffect, useRef, useState } from 'react';

// Project 1 Images (Faculty AI Dashboard)
import p1Img1 from '../assets/project1(Faculty AI Dashboard)/Screenshot (48).webp';
import p1Img2 from '../assets/project1(Faculty AI Dashboard)/Screenshot (49).webp';
import p1Img3 from '../assets/project1(Faculty AI Dashboard)/Screenshot (47).webp';

// Project 2 Images (Portfolio)
import p2Img1 from '../assets/project2(portfolio)/Screenshot (50).webp';
import p2Img2 from '../assets/project2(portfolio)/Screenshot (51).webp';
import p2Img3 from '../assets/project2(portfolio)/Old portfolio(project).webp';

// Project 3 Images (Heart Disease Prediction)
import p3Img1 from '../assets/project3(Heart Disease Prediction)/WhatsApp Image 2026-07-15 at 6.28.35 PM.webp';
import p3Img2 from '../assets/project3(Heart Disease Prediction)/WhatsApp Image 2026-07-15 at 6.30.19 PM.webp';
import p3Img3 from '../assets/project3(Heart Disease Prediction)/Heart Disease(project).webp';

// Project 4 Images (Smart Campus App)
import p4Img1 from '../assets/project4(Smart campus app)/WhatsApp Image 2026-07-15 at 6.41.27 PM.webp';
import p4Img2 from '../assets/project4(Smart campus app)/WhatsApp Image 2026-07-15 at 6.41.28 PM.webp';
import p4Img3 from '../assets/project4(Smart campus app)/Smart Campus(project).webp';

const ROW1_BASE = [p1Img1, p2Img1, p3Img1, p4Img1, p1Img2, p2Img2];
const ROW2_BASE = [p3Img2, p4Img2, p1Img3, p2Img3, p3Img3, p4Img3];

export const MarqueeSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Seamless loop with 2 sets for CSS 0% -> -50% translation
  const row1Images = [...ROW1_BASE, ...ROW1_BASE];
  const row2Images = [...ROW2_BASE, ...ROW2_BASE];
  const pauseStyle: React.CSSProperties | undefined = isInView
    ? undefined
    : { animationPlayState: 'paused' };

  return (
    <section
      ref={sectionRef}
      className="bg-darkBg pt-24 sm:pt-32 md:pt-40 pb-10 overflow-hidden flex flex-col gap-4 w-full select-none"
    >
      {/* Row 1: Moves Left continuously */}
      <div className="w-full overflow-hidden">
        <div className="animate-marquee-left gap-4" style={pauseStyle}>
          {row1Images.map((src, idx) => (
            <div
              key={`row1-${idx}`}
              className="w-[280px] h-[180px] sm:w-[350px] sm:h-[225px] md:w-[420px] md:h-[270px] rounded-2xl overflow-hidden bg-zinc-900/80 border border-white/10 shadow-lg shrink-0 relative group"
            >
              <img
                src={src}
                alt="Manikandan Project Showcase"
                className="w-full h-full object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Row 2: Moves Right continuously */}
      <div className="w-full overflow-hidden">
        <div className="animate-marquee-right gap-4" style={pauseStyle}>
          {row2Images.map((src, idx) => (
            <div
              key={`row2-${idx}`}
              className="w-[280px] h-[180px] sm:w-[350px] sm:h-[225px] md:w-[420px] md:h-[270px] rounded-2xl overflow-hidden bg-zinc-900/80 border border-white/10 shadow-lg shrink-0 relative group"
            >
              <img
                src={src}
                alt="Manikandan Project Showcase"
                className="w-full h-full object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
