import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Linkedin, Github, Instagram, ArrowUpRight, Sparkles } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { acquireScrollLock } from '../lib/scrollLock';
import { scrollToTarget } from '../lib/scrollTo';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface NavbarProps {
  ready?: boolean;
}

interface NavLinkItem {
  num: string;
  label: string;
  sub: string;
  href: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { num: '01', label: 'About', sub: 'Bio & Journey', href: '#about' },
  { num: '02', label: 'Skills', sub: 'Tech Stack & Tools', href: '#skills' },
  { num: '03', label: 'Certifications', sub: 'Verified Credentials', href: '#certs' },
  { num: '04', label: 'Projects', sub: 'Featured Works', href: '#projects' },
  { num: '05', label: 'Contact', sub: "Let's Connect", href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ ready = true }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const prefersReducedMotion = usePrefersReducedMotion();

  // Live IST Clock — only runs while the mobile drawer is open
  useEffect(() => {
    if (!isOpen) return;

    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
    const updateTime = () => setCurrentTime(formatter.format(new Date()));
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Lenis-synchronized scroll state when Lenis is active on desktop
  const handleLenisScroll = useCallback(({ scroll }: { scroll: number }) => {
    const next = scroll > 40;
    setIsScrolled((prev) => (prev === next ? prev : next));
  }, []);
  const lenis = useLenis(handleLenisScroll);

  // Native passive scroll fallback when Lenis is bypassed (mobile / reduced motion)
  useEffect(() => {
    if (lenis) return;

    const onScroll = () => {
      const next = window.scrollY > 40;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [lenis]);

  // Track active sections via IntersectionObserver (re-checks as lazy sections mount)
  useEffect(() => {
    const sectionIds = ['top', 'about', 'skills', 'certs', 'projects', 'contact'];
    const observed = new Set<Element>();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id === 'top' ? '' : entry.target.id);
          }
        }
      },
      {
        rootMargin: '-20% 0px -50% 0px',
        threshold: 0,
      }
    );

    const observeMissingSections = () => {
      let allObserved = true;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          if (!observed.has(el)) {
            observed.add(el);
            intersectionObserver.observe(el);
          }
        } else {
          allObserved = false;
        }
      }
      return allObserved;
    };

    let mutationObserver: MutationObserver | null = null;
    if (!observeMissingSections()) {
      mutationObserver = new MutationObserver(() => {
        if (observeMissingSections()) {
          mutationObserver?.disconnect();
          mutationObserver = null;
        }
      });
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      mutationObserver?.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  // Lock body scroll & pause Lenis only while mobile menu is open
  useEffect(() => {
    if (!isOpen) return;
    return acquireScrollLock(lenis);
  }, [isOpen, lenis]);

  const scrollTo = useCallback(
    (href: string) => {
      setIsOpen(false);
      scrollToTarget(href, lenis, prefersReducedMotion);
    },
    [lenis, prefersReducedMotion]
  );

  return (
    <>
      {/* ── Fixed Floating Island Header ────────────────────────────────────── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 pointer-events-none ${
          isScrolled ? 'pt-3 sm:pt-4' : 'pt-5 sm:pt-7 md:pt-8'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 flex items-center justify-between pointer-events-none">
          
          {/* Left: Brand Monogram / Status Capsule */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: ready ? 1 : 0, x: ready ? 0 : -20 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto"
          >
            <button
              onClick={() => scrollTo('#top')}
              aria-label="Scroll to top"
              className="group flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 rounded-full bg-[#0C0C0C]/90 backdrop-blur-md sm:backdrop-blur-xl border border-[#D7E2EA]/15 hover:border-[#D7E2EA]/40 transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.4)] cursor-pointer"
            >
              {/* Monogram Badge */}
              <span className="font-black text-[#D7E2EA] text-sm sm:text-base tracking-tighter group-hover:scale-105 transition-transform duration-200">
                M<span className="text-[#BBCCD7]">.</span>
              </span>

              {/* Status beacon dot */}
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>

              {/* Available Tag / Active Section Tracker */}
              <span className="hidden xs:inline-block text-[11px] sm:text-xs font-mono uppercase tracking-widest text-[#D7E2EA]/70 group-hover:text-[#D7E2EA] transition-colors">
                {activeSection ? `// ${activeSection}` : 'Available'}
              </span>
            </button>
          </motion.div>

          {/* Center: Desktop Navigation Floating Pill */}
          <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : -20 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0C0C0C]/85 backdrop-blur-xl border border-[#D7E2EA]/15 shadow-[0_8px_30px_rgb(0,0,0,0.5)] pointer-events-auto"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href.replace('#', '');
              return (
                <button
                  key={link.label}
                  onClick={() => scrollTo(link.href)}
                  className={`relative px-4 py-2 rounded-full text-xs lg:text-sm font-medium uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                    isActive ? 'text-white font-semibold' : 'text-[#D7E2EA]/70 hover:text-[#D7E2EA]'
                  }`}
                >
                  {/* Sliding Active Background Highlight */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      className="absolute inset-0 bg-[#D7E2EA]/15 border border-[#D7E2EA]/30 rounded-full"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </button>
              );
            })}
          </motion.nav>

          {/* Right: Desktop CTA & Mobile Innovative Hamburger Trigger */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: ready ? 1 : 0, x: ready ? 0 : 20 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            className="flex items-center gap-2 pointer-events-auto"
          >
            {/* Desktop Direct Contact CTA */}
            <button
              onClick={() => scrollTo('#contact')}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium uppercase tracking-widest text-[#D7E2EA] bg-[#D7E2EA]/10 border border-[#D7E2EA]/20 hover:bg-[#D7E2EA]/20 hover:border-[#D7E2EA]/60 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            {/* Mobile / Tablet Dynamic Island Menu Toggle Button */}
            <button
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
              className="relative flex md:hidden items-center justify-center w-11 h-11 rounded-full bg-[#0C0C0C]/90 backdrop-blur-md sm:backdrop-blur-xl border border-[#D7E2EA]/20 text-[#D7E2EA] shadow-[0_8px_30px_rgb(0,0,0,0.5)] active:scale-90 transition-transform duration-200 cursor-pointer"
            >
              <div className="w-5 h-4 flex flex-col justify-between items-center relative">
                {/* Morphing Top Bar */}
                <motion.span
                  className="w-5 h-0.5 bg-[#D7E2EA] rounded-full origin-center"
                  animate={isOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
                {/* Morphing Middle Bar */}
                <motion.span
                  className="w-5 h-0.5 bg-[#D7E2EA] rounded-full origin-center"
                  animate={isOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.2 }}
                />
                {/* Morphing Bottom Bar */}
                <motion.span
                  className="w-5 h-0.5 bg-[#D7E2EA] rounded-full origin-center"
                  animate={isOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </button>
          </motion.div>

        </div>
      </header>

      {/* ── Mobile Fullscreen Cinematic Drawer Overlay ───────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 h-[100dvh] z-[100] md:hidden bg-[#0C0C0C] backdrop-blur-xl flex flex-col justify-between p-6 sm:p-8 select-none overflow-y-auto overscroll-contain pointer-events-auto"
          >
            {/* Top Bar inside Menu: Brand + Close Trigger */}
            <div className="flex items-center justify-between w-full pt-2 pb-4 border-b border-[#D7E2EA]/10">
              <div className="flex items-center gap-2">
                <span className="font-black text-[#D7E2EA] text-lg tracking-tighter">
                  MANI<span className="text-[#BBCCD7]">.</span>
                </span>
                <span className="text-[11px] font-mono uppercase text-[#D7E2EA]/50 tracking-widest pl-2 border-l border-[#D7E2EA]/20">
                  Navigation
                </span>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 rounded-full border border-[#D7E2EA]/20 flex items-center justify-center text-[#D7E2EA] hover:bg-[#D7E2EA]/10 active:scale-95 transition-all cursor-pointer"
              >
                <div className="w-4 h-4 relative flex items-center justify-center">
                  <span className="absolute w-4 h-0.5 bg-[#D7E2EA] rotate-45 rounded-full" />
                  <span className="absolute w-4 h-0.5 bg-[#D7E2EA] -rotate-45 rounded-full" />
                </div>
              </button>
            </div>

            {/* Middle: Staggered Large Kinetic Nav Links */}
            <div className="flex flex-col gap-2 my-auto py-8">
              {NAV_LINKS.map((link, idx) => {
                const isActive = activeSection === link.href.replace('#', '');
                return (
                  <motion.div
                    key={link.label}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <button
                      onClick={() => scrollTo(link.href)}
                      className={`group w-full flex items-center justify-between py-3 px-4 rounded-2xl transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-[#D7E2EA]/10 border border-[#D7E2EA]/30'
                          : 'hover:bg-[#D7E2EA]/5 border border-transparent'
                      }`}
                    >
                      <div className="flex items-baseline gap-3.5">
                        <span className="font-mono text-xs text-[#D7E2EA]/40 group-hover:text-[#D7E2EA]/80 transition-colors">
                          {link.num}
                        </span>
                        <div className="flex flex-col text-left">
                          <span
                            className={`font-black uppercase tracking-tight text-2xl sm:text-3xl transition-all ${
                              isActive
                                ? 'text-white'
                                : 'text-[#D7E2EA]/80 group-hover:text-white group-hover:translate-x-1'
                            }`}
                          >
                            {link.label}
                          </span>
                          <span className="text-[11px] font-light text-[#D7E2EA]/50 uppercase tracking-wider">
                            {link.sub}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isActive && (
                          <span className="flex items-center gap-1 text-[10px] uppercase font-mono tracking-widest text-[#D7E2EA] bg-[#D7E2EA]/15 px-2 py-0.5 rounded-full">
                            <Sparkles className="w-2.5 h-2.5" /> Current
                          </span>
                        )}
                        <ArrowUpRight className="w-5 h-5 text-[#D7E2EA]/40 group-hover:text-[#D7E2EA] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </div>
                    </button>
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom HUD: Live Time + Location + Socials */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              transition={{ duration: 0.35, delay: 0.3 }}
              className="pt-4 border-t border-[#D7E2EA]/10 flex flex-col gap-4"
            >
              {/* Telemetry row */}
              <div className="flex items-center justify-between text-xs font-mono text-[#D7E2EA]/60">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Tamil Nadu, IN</span>
                </div>
                <span>{currentTime || '00:00:00 IST'}</span>
              </div>

              {/* Social Link Badges */}
              <div className="flex items-center justify-between gap-3 pt-1">
                {[
                  { icon: <Mail className="w-4 h-4" />, label: 'Email', href: 'mailto:manis.offcl@gmail.com', brandClasses: 'hover:text-[#EA4335] hover:bg-[#EA4335]/15 hover:border-[#EA4335]/40 active:text-[#EA4335] active:bg-[#EA4335]/15' },
                  { icon: <Linkedin className="w-4 h-4" />, label: 'LinkedIn', href: 'https://linkedin.com/in/manikandansankar29', brandClasses: 'hover:text-[#0A66C2] hover:bg-[#0A66C2]/15 hover:border-[#0A66C2]/40 active:text-[#0A66C2] active:bg-[#0A66C2]/15' },
                  { icon: <Github className="w-4 h-4" />, label: 'GitHub', href: 'https://github.com/zyro-mani', brandClasses: 'hover:text-white hover:bg-white/15 hover:border-white/40 active:text-white active:bg-white/15' },
                  { icon: <Instagram className="w-4 h-4" />, label: 'Instagram', href: 'https://instagram.com/_manii___29', brandClasses: 'hover:text-[#E4405F] hover:bg-[#E4405F]/15 hover:border-[#E4405F]/40 active:text-[#E4405F] active:bg-[#E4405F]/15' },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#D7E2EA]/5 border border-[#D7E2EA]/10 text-[#D7E2EA]/70 transition-all text-xs font-medium ${s.brandClasses}`}
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </motion.div>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
