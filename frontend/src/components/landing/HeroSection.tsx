import React, { useRef, useState } from 'react';
import { ArrowDown } from '@/components/ui/google-material-icons';
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { CountdownTimer } from '../common/CountdownTimer';

const ShaderGradientBackground = React.lazy(() =>
  import('./ShaderGradientBackground').then((module) => ({
    default: module.ShaderGradientBackground,
  })),
);

export const HeroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const fillPercent = useTransform(scrollYProgress, [0, 0.82], [0, 100]);
  const fillBackground = useMotionTemplate`linear-gradient(90deg, #ffffff ${fillPercent}%, transparent ${fillPercent}%)`;
  const outlineWidth = useTransform(scrollYProgress, [0, 0.82], ['2px', '0px']);

  return (
    <section
      id="home"
      ref={sectionRef}
      className={`relative ${prefersReducedMotion ? 'h-[100svh]' : 'h-[200svh]'}`}
    >
      <div
        className="sticky top-0 h-[100svh] overflow-hidden bg-[#2e1065] text-white relative"
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#5b21b6]"
        >
          <React.Suspense
            fallback={
              <div className="absolute inset-0 bg-gradient-to-br from-violet-300 via-purple-500 to-purple-900" />
            }
          >
            <ShaderGradientBackground
              animate={prefersReducedMotion ? 'off' : 'on'}
              isHovered={isHovered && !prefersReducedMotion}
            />
          </React.Suspense>
          <div className="absolute inset-0 bg-[#2e1065]/10" />
        </div>

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1800px] flex-col items-center justify-center px-4 text-center sm:px-8">
          <div className="w-full space-y-8 sm:space-y-12">
            <h1 className="vyugam-main-title mx-auto max-w-full text-[clamp(2rem,16vw,19rem)] leading-[0.9] tracking-[0.02em]">
              <span className="sr-only">VYUGAM AI</span>
              <motion.span
                aria-hidden="true"
                className="inline-block whitespace-nowrap text-transparent"
                style={{
                  color: 'transparent',
                  WebkitTextFillColor: 'transparent',
                  WebkitTextStrokeColor: 'rgba(255,255,255,0.92)',
                  WebkitTextStrokeWidth: prefersReducedMotion ? '0px' : outlineWidth,
                  fontWeight: 400,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  backgroundImage: prefersReducedMotion
                    ? 'linear-gradient(90deg, #ffffff 100%, transparent 100%)'
                    : fillBackground,
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '100% 100%',
                }}
              >
                VYUGAM AI
              </motion.span>
            </h1>

            <CountdownTimer className="mx-auto max-w-4xl" />
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-5 z-10 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/65 sm:bottom-7 sm:text-xs">
          <ArrowDown className="h-4 w-4" />
          <span>{prefersReducedMotion ? 'About Vyugam AI below' : 'Scroll to fill'}</span>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
