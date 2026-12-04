import React from 'react';
import { FadeIn } from './FadeIn';

const SKILLS = [
  {
    num: '01',
    name: 'Programming',
    desc: 'JavaScript, Python, SQL, Java, HTML, CSS, Dart, Flutter, C, React (Basic)',
  },
  {
    num: '02',
    name: 'UI / UX',
    desc: 'Figma, Adobe XD, Prototyping, Responsive Design',
  },
  {
    num: '03',
    name: 'Tools & Utilities',
    desc: 'Git, VS Code, Notion, Netlify, MySQL, PostgreSQL, Firebase, pgAdmin',
  },
];

export const SkillsSection: React.FC = () => {
  return (
    <section
      id="skills"
      className="bg-[#FFFFFF] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32 select-none relative z-10"
    >
      <div className="max-w-5xl mx-auto w-full">
        {/* Section Heading */}
        <FadeIn delay={0} y={40}>
          <h2 className="text-[#0C0C0C] font-black uppercase text-center text-[clamp(3rem,12vw,160px)] leading-none mb-16 sm:mb-20 md:mb-28">
            Skills
          </h2>
        </FadeIn>

        {/* Skills List */}
        <div className="flex flex-col w-full">
          {SKILLS.map((skill, i) => (
            <FadeIn key={skill.num} delay={i * 0.1} y={30} duration={0.8}>
              <div className="flex flex-row items-center gap-4 sm:gap-10 md:gap-16 py-6 sm:py-10 md:py-12 border-t border-[#0C0C0C]/15 last:border-b last:border-[#0C0C0C]/15 transition-all duration-300 hover:pl-2">
                {/* Large Number */}
                <div className="font-black text-[#0C0C0C] text-[clamp(2.5rem,8vw,140px)] leading-none min-w-[55px] xs:min-w-[70px] sm:min-w-[120px] md:min-w-[160px]">
                  {skill.num}
                </div>

                {/* Name & Details Stack */}
                <div className="flex flex-col gap-1 sm:gap-2 md:gap-3 flex-grow min-w-0">
                  <h3 className="font-bold uppercase text-[#0C0C0C] text-[clamp(1.1rem,2.2vw,2.1rem)] leading-tight tracking-wide">
                    {skill.name}
                  </h3>
                  <p className="font-normal text-[#0C0C0C]/70 leading-relaxed max-w-2xl text-[clamp(0.8rem,1.4vw,1.2rem)]">
                    {skill.desc}
                  </p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
};
