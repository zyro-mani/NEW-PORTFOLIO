import React, { useRef } from 'react';
import { useScroll, useTransform, useSpring, motion } from 'framer-motion';
import { FadeIn } from './FadeIn';
import { AnimatedText } from './AnimatedText';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useIsDesktopPointer } from '../hooks/useIsDesktopPointer';
import profilePhoto from '../assets/aboutme.webp';

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();

  // Track scroll progress of the vertical timeline relative to the viewport center
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start center', 'end center'],
  });

  // Smooth scroll progression using spring physics
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 25,
    restDelta: 0.001,
  });

  // Stagger node 1 border lighting (B.Tech - at the top)
  const node1BorderColor = useTransform(
    scrollYProgress,
    [0.0, 0.15],
    ['rgba(187,204,215,0.2)', 'rgba(187,204,215,1)']
  );
  
  // Glow effect on active B.Tech node
  const node1Shadow = useTransform(
    scrollYProgress,
    [0.0, 0.15],
    ['rgba(187,204,215,0) 0px 0px 0px', 'rgba(187,204,215,0.4) 0px 0px 10px']
  );

  // Stagger node 2 border lighting (Higher Secondary - at the bottom)
  const node2BorderColor = useTransform(
    scrollYProgress,
    [0.55, 0.75],
    ['rgba(100,105,115,0.2)', 'rgba(100,105,115,1)']
  );

  // Glow effect on active Higher Secondary node
  const node2Shadow = useTransform(
    scrollYProgress,
    [0.55, 0.75],
    ['rgba(100,105,115,0) 0px 0px 0px', 'rgba(100,105,115,0.4) 0px 0px 10px']
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative min-h-screen w-full bg-darkBg flex items-center justify-center overflow-x-clip px-5 sm:px-8 md:px-10 py-24 select-none"
    >
      {/* 3D Decorative Corner Elements */}
      {/* Top-Left: Moon Icon */}
      <FadeIn
        delay={0.1}
        x={-80}
        y={0}
        duration={0.9}
        className="absolute top-[2%] sm:top-[4%] left-[1%] sm:left-[2%] md:left-[4%] w-[70px] xs:w-[90px] sm:w-[150px] md:w-[210px] opacity-40 sm:opacity-90 z-10 pointer-events-none"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/moon_icon.11395d36.png"
          alt="3D Moon Icon Decor"
          className="w-full h-auto object-contain"
          loading="lazy"
          decoding="async"
        />
      </FadeIn>

      {/* Bottom-Left: 3D Object */}
      <FadeIn
        delay={0.25}
        x={-80}
        y={0}
        duration={0.9}
        className="absolute bottom-[4%] sm:bottom-[8%] left-[2%] sm:left-[6%] md:left-[10%] w-[65px] xs:w-[80px] sm:w-[130px] md:w-[180px] opacity-40 sm:opacity-90 z-10 pointer-events-none"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/p59_1.4659672e.png"
          alt="3D Abstract Object Decor"
          className="w-full h-auto object-contain"
          loading="lazy"
          decoding="async"
        />
      </FadeIn>

      {/* Top-Right: Lego Icon */}
      <FadeIn
        delay={0.15}
        x={80}
        y={0}
        duration={0.9}
        className="absolute top-[2%] sm:top-[4%] right-[1%] sm:right-[2%] md:right-[4%] w-[70px] xs:w-[90px] sm:w-[150px] md:w-[210px] opacity-40 sm:opacity-90 z-10 pointer-events-none"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/lego_icon-1.703bb594.png"
          alt="3D Lego Icon Decor"
          className="w-full h-auto object-contain"
          loading="lazy"
          decoding="async"
        />
      </FadeIn>

      {/* Bottom-Right: 3D Group */}
      <FadeIn
        delay={0.3}
        x={80}
        y={0}
        duration={0.9}
        className="absolute bottom-[4%] sm:bottom-[8%] right-[2%] sm:right-[6%] md:right-[10%] w-[80px] xs:w-[95px] sm:w-[150px] md:w-[220px] opacity-40 sm:opacity-90 z-10 pointer-events-none"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/Group_134-1.2e04f3ce.png"
          alt="3D Shapes Group Decor"
          className="w-full h-auto object-contain"
          loading="lazy"
          decoding="async"
        />
      </FadeIn>

      {/* Two-Row Structured Container */}
      <div className="max-w-5xl w-full z-20 flex flex-col gap-16 sm:gap-20 md:gap-24">
        
        {/* ROW 1: Portrait on the left, Bio description on the right */}
        <div className="flex flex-col md:grid md:grid-cols-[40%_60%] gap-12 sm:gap-16 items-center w-full">
          {/* Left Column: Image of Manikandan */}
          <FadeIn delay={0.2} x={-40} y={0} className="w-full max-w-[280px] sm:max-w-[340px] md:max-w-none flex justify-center">
            <img
              src={profilePhoto}
              alt="Manikandan S Portrait"
              className="w-full h-auto object-cover rounded-[30px] sm:rounded-[40px] border-2 border-[#D7E2EA]/20 shadow-2xl select-none"
              loading="lazy"
              decoding="async"
            />
          </FadeIn>

          {/* Right Column: Bio */}
          <div className="flex flex-col text-left w-full">
            {/* Section Heading */}
            <FadeIn delay={0} y={30}>
              <h2 className="hero-heading font-black uppercase leading-none tracking-tight text-[clamp(2.5rem,6vw,70px)]">
                About me
              </h2>
            </FadeIn>

            <div className="h-6 sm:h-8" />

            {/* Character Bio reveal */}
            <AnimatedText
              text="App developer passionate about creating modern, efficient, and user-friendly websites. Brings ideas to life through clean design and smooth interactions. Focuses on combining aesthetics with functionality. Believes great design is about creating intuitive user experiences."
              className="text-[#D7E2EA] font-medium leading-relaxed text-sm sm:text-base md:text-lg uppercase tracking-wide"
            />
          </div>
        </div>

        {/* Horizontal Divider Line */}
        <FadeIn delay={0.1} y={0} className="w-full">
          <div className="w-full h-px bg-[#D7E2EA]/10" />
        </FadeIn>

        {/* ROW 2: Bold "Education" label on the left, Vertical Progress Timeline on the right */}
        <div className="flex flex-col md:grid md:grid-cols-[40%_60%] gap-10 md:gap-16 items-start w-full">
          
          {/* Left Column: Section sub-title */}
          <FadeIn delay={0.15} y={30} className="flex flex-col text-left w-full">
            <h3 className="hero-heading font-black uppercase leading-none tracking-tight text-[clamp(2rem,4vw,50px)]">
              Education
            </h3>
            <span className="text-[#D7E2EA]/40 text-xs sm:text-sm font-light uppercase tracking-widest mt-2 block">
              Academic Journey
            </span>
          </FadeIn>

          {/* Right Column: Vertical Progress Timeline */}
          <div ref={timelineRef} className="relative flex flex-col gap-12 w-full pl-4 sm:pl-6 text-left">
            
            {/* Timeline Vertical Progress Line */}
            <div className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-[#D7E2EA]/10">
              {/* Dynamic scroll progress fill line */}
              <motion.div
                style={prefersReducedMotion ? { scaleY: 1 } : { scaleY }}
                className="absolute top-0 left-0 w-full bg-gradient-to-b from-[#BBCCD7] to-[#646973] origin-top h-full"
              />
            </div>

            {/* Milestone 1: B.Tech CS&BS */}
            <FadeIn delay={0.2} y={20} className="relative w-full pl-8">
              {/* Timeline Indicator Node - Glows as timeline line scales past it */}
              <motion.div
                style={
                  prefersReducedMotion
                    ? { borderColor: 'rgba(187,204,215,1)', boxShadow: 'rgba(187,204,215,0.4) 0px 0px 10px' }
                    : isDesktopPointer
                      ? { borderColor: node1BorderColor, boxShadow: node1Shadow }
                      : { borderColor: node1BorderColor }
                }
                className="absolute left-[-23px] top-1.5 w-4 h-4 rounded-full bg-[#0C0C0C] border-[3px] z-10"
              />
              
              <div className="flex flex-col">
                <span className="text-[#BBCCD7] text-xs sm:text-sm uppercase tracking-wider font-semibold">
                  2024 - Present
                </span>
                <h4 className="text-[#D7E2EA] font-bold text-base sm:text-lg uppercase mt-1 tracking-wide">
                  Bachelor of Technology (CS&BS)
                </h4>
                <span className="text-[#D7E2EA]/60 text-xs sm:text-sm font-light uppercase tracking-wider mt-0.5">
                  Ramco Institute Of Technology
                </span>
                <p className="text-[#D7E2EA]/50 text-xs sm:text-sm font-light mt-2 normal-case leading-relaxed max-w-xl">
                  Currently pursuing B.Tech in Computer Science and Business Systems. Actively designing and building creative frontend web experiences and software projects.
                </p>
              </div>
            </FadeIn>

            {/* Milestone 2: Higher Secondary */}
            <FadeIn delay={0.3} y={20} className="relative w-full pl-8">
              {/* Timeline Indicator Node - Glows as timeline line scales past it */}
              <motion.div
                style={
                  prefersReducedMotion
                    ? { borderColor: 'rgba(100,105,115,1)', boxShadow: 'rgba(100,105,115,0.4) 0px 0px 10px' }
                    : isDesktopPointer
                      ? { borderColor: node2BorderColor, boxShadow: node2Shadow }
                      : { borderColor: node2BorderColor }
                }
                className="absolute left-[-23px] top-1.5 w-4 h-4 rounded-full bg-[#0C0C0C] border-[3px] z-10"
              />

              <div className="flex flex-col">
                <span className="text-[#646973] text-xs sm:text-sm uppercase tracking-wider font-semibold">
                  2022 - 2024
                </span>
                <h4 className="text-[#D7E2EA] font-bold text-base sm:text-lg uppercase mt-1 tracking-wide">
                  Higher Secondary Education
                </h4>
                <span className="text-[#D7E2EA]/60 text-xs sm:text-sm font-light uppercase tracking-wider mt-0.5">
                  Sri Gomathi Ambal Matric Hr. Sec. School
                </span>
                <p className="text-[#D7E2EA]/50 text-xs sm:text-sm font-light mt-2 normal-case leading-relaxed max-w-xl">
                  Completed higher secondary school studies focusing on Computer Science, Mathematics, Physics, and Chemistry.
                </p>
              </div>
            </FadeIn>

          </div>
        </div>

      </div>
    </section>
  );
};
