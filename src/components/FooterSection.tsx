import React, { lazy, Suspense } from 'react';
import { Mail, Linkedin, Github, Instagram, Facebook } from 'lucide-react';
import { FadeIn } from './FadeIn';

const AnimatedFooter = lazy(() => import('./ui/animated-footer'));

export const FooterSection: React.FC = () => {
  return (
    <footer className="relative w-full h-full flex flex-col justify-between bg-[#080808] border-t border-[#D7E2EA]/10 select-none overflow-hidden z-0">
      {/* Compact Email & Social Bar */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-10 pt-6 sm:pt-12 pb-2 sm:pb-3 flex flex-col items-center gap-3 sm:gap-6 text-center relative z-20">
        <FadeIn delay={0} y={20}>
          <a
            href="mailto:manis.offcl@gmail.com"
            className="text-[#D7E2EA] text-base sm:text-2xl font-medium tracking-wide border-b border-transparent hover:border-[#D7E2EA] transition-all duration-200 hover:text-[#ff6a00]"
          >
            manis.offcl@gmail.com
          </a>
        </FadeIn>

        {/* Social Icons */}
        <FadeIn delay={0.15} y={20} className="flex gap-3 sm:gap-6 justify-center flex-wrap">
          {[
            {
              label: 'Email',
              icon: <Mail className="w-4 h-4 sm:w-5 sm:h-5" />,
              href: 'mailto:manis.offcl@gmail.com',
              brandClasses: 'hover:text-[#EA4335] hover:border-[#EA4335]/60 hover:bg-[#EA4335]/15 hover:shadow-[0_0_16px_rgba(234,67,53,0.35)] active:text-[#EA4335] active:border-[#EA4335]/60 active:bg-[#EA4335]/15',
            },
            {
              label: 'LinkedIn',
              icon: <Linkedin className="w-4 h-4 sm:w-5 sm:h-5" />,
              href: 'https://linkedin.com/in/manikandansankar29',
              brandClasses: 'hover:text-[#0A66C2] hover:border-[#0A66C2]/60 hover:bg-[#0A66C2]/15 hover:shadow-[0_0_16px_rgba(10,102,194,0.35)] active:text-[#0A66C2] active:border-[#0A66C2]/60 active:bg-[#0A66C2]/15',
            },
            {
              label: 'GitHub',
              icon: <Github className="w-4 h-4 sm:w-5 sm:h-5" />,
              href: 'https://github.com/zyro-mani',
              brandClasses: 'hover:text-white hover:border-white/60 hover:bg-white/15 hover:shadow-[0_0_16px_rgba(255,255,255,0.25)] active:text-white active:border-white/60 active:bg-white/15',
            },
            {
              label: 'Instagram',
              icon: <Instagram className="w-4 h-4 sm:w-5 sm:h-5" />,
              href: 'https://instagram.com/_manii___29',
              brandClasses: 'hover:text-[#E4405F] hover:border-[#E4405F]/60 hover:bg-[#E4405F]/15 hover:shadow-[0_0_16px_rgba(228,64,95,0.35)] active:text-[#E4405F] active:border-[#E4405F]/60 active:bg-[#E4405F]/15',
            },
            {
              label: 'Facebook',
              icon: <Facebook className="w-4 h-4 sm:w-5 sm:h-5" />,
              href: 'https://facebook.com/durai.mani.1291',
              brandClasses: 'hover:text-[#1877F2] hover:border-[#1877F2]/60 hover:bg-[#1877F2]/15 hover:shadow-[0_0_16px_rgba(24,119,242,0.35)] active:text-[#1877F2] active:border-[#1877F2]/60 active:bg-[#1877F2]/15',
            },
          ].map((social, i) => (
            <a
              key={i}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className={`p-3 sm:p-3.5 rounded-full border border-[#D7E2EA]/10 text-[#D7E2EA]/60 bg-[#D7E2EA]/5 transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center min-w-[44px] min-h-[44px] ${social.brandClasses}`}
            >
              {social.icon}
            </a>
          ))}
        </FadeIn>

        {/* Copyright */}
        <FadeIn delay={0.25} y={15} className="text-[#D7E2EA]/40 text-[11px] sm:text-xs font-light">
          &copy; {new Date().getFullYear()} Manikandan S. All Rights Reserved.
        </FadeIn>
      </div>

      {/* VengeanceUI Animated Canvas & Unmasking Display Footer - lazy loaded */}
      <Suspense fallback={<div className="min-h-[300px] sm:min-h-[420px] bg-[#0C0C0C] w-full relative z-10 -mt-4 sm:-mt-6" aria-hidden="true" />}>
        <AnimatedFooter
          headingLines={["MANIKANDAN"]}
          leftImage="/animated-footer/left-image.png"
          rightImage="/animated-footer/right-image.png"
          background="#0C0C0C"
          textColor="#D7E2EA"
          charColor="#803500"
          hoverColor="#ff6a00"
          hoverCharColor="#0f0f0f"
          revealOnScroll={false}
          // Fewer ASCII cells reduce canvas work while keeping the same footer treatment.
          columns={56}
          parallaxStrength={12}
          hoverRadius={6}
        />
      </Suspense>
    </footer>
  );
};
