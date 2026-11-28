import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from '@/components/ui/google-material-icons';
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { CountdownTimer } from '../common/CountdownTimer';
import { YGlyph } from './YGlyph';

const ShaderGradientBackground = React.lazy(() =>
  import('./ShaderGradientBackground').then((module) => ({
    default: module.ShaderGradientBackground,
  })),
);

// Tunable constants
export const TUNNEL_BAND = 0.12;
export const TUNNEL_RINGS = 5;
export const TUNNEL_TEXT = 'THINK - BUILD - INNOVATE - ';
export const FLOW_SPEED = 0.06;
export const MARQUEE_SPEED = 40;
export const FOCUS_LERP = 0.08;
export const FOCUS_MAX_SHIFT = 0.7;
export const PULSE_SPACING_PX = 80;
export const PULSE_DURATION = 1400;
export const PULSE_BULGE = 0.05;
export const PROXIMITY_RADIUS = 220;
export const BG_BRIGHTNESS = 0.85;
export const DEBUG = false;

interface Pulse {
  startTime: number;
  strength: number;
}

export const HeroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgTextRef = useRef<SVGTextElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [showBorder, setShowBorder] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('vyugam_hero_border') !== 'false' : true,
  );
  const prefersReducedMotion = useReducedMotion();
  const [shaderReady, setShaderReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const timer = window.setTimeout(() => setShaderReady(true), 500);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const onToggle = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      setShowBorder(Boolean(custom.detail));
    };
    window.addEventListener('vyugam:toggle-hero-border', onToggle);
    return () => window.removeEventListener('vyugam:toggle-hero-border', onToggle);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const fillPercent = useTransform(scrollYProgress, [0, 0.82], [0, 100]);
  const fillBackground = useMotionTemplate`linear-gradient(90deg, #ffffff ${fillPercent}%, transparent ${fillPercent}%)`;
  const outlineWidth = useTransform(scrollYProgress, [0, 0.82], ['2px', '0px']);

  // Fit SVG text ink bounds edge-to-edge on resize and font load
  useEffect(() => {
    const textEl = svgTextRef.current;
    const svgEl = svgRef.current;
    const container = heroContainerRef.current;
    if (!textEl || !svgEl || !container) return;

    const fitText = () => {
      try {
        const bbox = textEl.getBBox();
        if (bbox.width > 0 && bbox.height > 0) {
          // Tighten vertical bounds using canvas actualBoundingBoxAscent/Descent so glyphs touch top & bottom edges
          const mCanvas = document.createElement('canvas');
          const mCtx = mCanvas.getContext('2d');
          if (mCtx) {
            mCtx.font = '700 100px "Space Grotesk", sans-serif';
            const metrics = mCtx.measureText('VYUGAM AI');
            if (metrics.actualBoundingBoxAscent && metrics.actualBoundingBoxDescent) {
              const inkHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
              const inkTop = -metrics.actualBoundingBoxAscent;
              svgEl.setAttribute('viewBox', `${bbox.x} ${inkTop} ${bbox.width} ${inkHeight}`);
              return;
            }
          }
          svgEl.setAttribute('viewBox', `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`);
        }
      } catch {
        // Ignore if not yet in DOM
      }
    };

    fitText();
    const ro = new ResizeObserver(fitText);
    ro.observe(container);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitText);
    }

    return () => ro.disconnect();
  }, []);

  // Text tunnel canvas + hover interactivity
  useEffect(() => {
    const container = heroContainerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || !showBorder) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let rafId = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let isInside = false;
    let hoverMix = 0;

    let width = 0;
    let height = 0;
    let targetX = 0;
    let targetY = 0;
    let lastPulseX = 0;
    let lastPulseY = 0;

    let phase = 0;
    let marqueeDist = 0;
    let lastTime = performance.now();
    let lastDebugLog = 0;

    const pulses: Pulse[] = [];

    const resizeCanvas = () => {
      const bounds = container.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!isInside) {
        targetX = width / 2;
        targetY = height / 2;
      }
    };

    resizeCanvas();
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(container);

    const spawnPulse = (strength = 1) => {
      if (pulses.length >= 6) pulses.shift();
      pulses.push({ startTime: performance.now(), strength });
      if (DEBUG) {
        console.log('tunnel pulse spawned', { strength, active: pulses.length });
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (width <= 0 || height <= 0) return;

      if (!prefersReducedMotion) {
        phase += FLOW_SPEED * dt;
        marqueeDist += MARQUEE_SPEED * dt;
      }

      // Ease hoverMix (300ms in, 600ms out)
      const mixTarget = isInside && finePointer ? 1 : 0;
      const mixRate = mixTarget > hoverMix ? dt / 0.3 : dt / 0.6;
      hoverMix += (mixTarget - hoverMix) * Math.min(1, mixRate * 3.5);

      // Prune finished pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        if (now - pulses[i].startTime >= PULSE_DURATION) {
          pulses.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      const band = Math.max(60, Math.min(width, height) * TUNNEL_BAND);
      const innerW = width - band * 2;
      const innerH = height - band * 2;

      // Clip to margin band (outer rect minus inner rect)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.rect(band, band, innerW, innerH);
      ctx.clip('evenodd');

      // Fill margin band with white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      const fontFamily = '"Space Grotesk", sans-serif';
      const ringGap = band / TUNNEL_RINGS;
      const fontSize = Math.max(8, ringGap * 0.56);

      const totalSteps = phase * TUNNEL_RINGS;
      const floorStep = Math.floor(totalSteps);
      const fracStep = totalSteps - floorStep;

      for (let i = 0; i < TUNNEL_RINGS; i++) {
        const u = (i + fracStep) / TUNNEL_RINGS;
        const ringInset = u * band;

        const rx = ringInset;
        const ry = ringInset;
        const rw = width - ringInset * 2;
        const rh = height - ringInset * 2;
        if (rw <= ringGap * 2 || rh <= ringGap * 2) continue;

        const alpha = 0.92 - u * 0.25;

        // Stroke concentric rectangle in clear violet
        ctx.strokeStyle = `rgba(91, 33, 182, ${(0.55 - u * 0.15).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(rx, ry, rw, rh);

        // Draw repeating text along all 4 sides, clipped out of corners
        ctx.font = `700 ${fontSize.toFixed(1)}px ${fontFamily}`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillStyle = `rgba(91, 33, 182, ${alpha.toFixed(3)})`;

        const unitWidth = ctx.measureText(TUNNEL_TEXT).width || 100;
        const baseOffset = (marqueeDist * (1 - u * 0.25)) % unitWidth;
        // Alternate physical rings scroll in opposite directions
        const isReverse = Math.abs(i - floorStep) % 2 === 1;
        const offset = isReverse ? (unitWidth - baseOffset) % unitWidth : baseOffset;

        const drawClippedSide = (
          clipX: number,
          clipY: number,
          clipW: number,
          clipH: number,
          sideLen: number,
          tx: number,
          ty: number,
          angle: number,
        ) => {
          if (clipW <= 0 || clipH <= 0) return;
          ctx.save();
          ctx.beginPath();
          ctx.rect(clipX, clipY, clipW, clipH);
          ctx.clip();
          ctx.translate(tx, ty);
          ctx.rotate(angle);
          let x = -offset;
          while (x < sideLen) {
            ctx.fillText(TUNNEL_TEXT, x, 0);
            x += unitWidth;
          }
          ctx.restore();
        };

        const midOffset = ringGap * 0.5;
        // Top (exclude left/right corner squares)
        drawClippedSide(rx + ringGap, ry, rw - ringGap * 2, ringGap, rw, rx, ry + midOffset, 0);
        // Right (exclude top/bottom corner squares)
        drawClippedSide(rx + rw - ringGap, ry + ringGap, ringGap, rh - ringGap * 2, rh, rx + rw - midOffset, ry, Math.PI / 2);
        // Bottom (exclude left/right corner squares)
        drawClippedSide(rx + ringGap, ry + rh - ringGap, rw - ringGap * 2, ringGap, rw, rx + rw, ry + rh - midOffset, Math.PI);
        // Left (exclude top/bottom corner squares)
        drawClippedSide(rx, ry + ringGap, ringGap, rh - ringGap * 2, rh, rx + midOffset, ry + rh, -Math.PI / 2);
      }

      // Crisp inner border separating the white tunnel from the hero gradient
      ctx.strokeStyle = 'rgba(91, 33, 182, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(band, band, innerW, innerH);

      ctx.restore();

      if (DEBUG) {
        ctx.strokeStyle = '#ff2222';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, width - 2, height - 2);
        ctx.strokeRect(band, band, innerW, innerH);
        if (now - lastDebugLog > 1000) {
          lastDebugLog = now;
          console.log('tunnel frame', { width: Math.round(width), height: Math.round(height), pulses: pulses.length });
        }
      }
    };

    const loop = (now: number) => {
      if (!isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        drawFrame(performance.now());
        return;
      }
      if (!rafId && isVisible && isTabVisible) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 },
    );
    io.observe(container);

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const handleMouseMove = (e: MouseEvent) => {
      if (!finePointer) return;
      const bounds = container.getBoundingClientRect();
      targetX = e.clientX - bounds.left;
      targetY = e.clientY - bounds.top;

      if (Math.hypot(targetX - lastPulseX, targetY - lastPulseY) >= PULSE_SPACING_PX) {
        spawnPulse(1);
        lastPulseX = targetX;
        lastPulseY = targetY;
      }
    };

    const handleMouseEnter = (e: MouseEvent) => {
      if (!finePointer) return;
      isInside = true;
      const bounds = container.getBoundingClientRect();
      targetX = e.clientX - bounds.left;
      targetY = e.clientY - bounds.top;
      lastPulseX = targetX;
      lastPulseY = targetY;
    };

    const handleMouseLeave = () => {
      isInside = false;
    };

    const handleClick = () => {
      if (!finePointer) return;
      spawnPulse(1.5);
    };

    if (finePointer && !prefersReducedMotion) {
      container.addEventListener('mousemove', handleMouseMove, { passive: true });
      container.addEventListener('mouseenter', handleMouseEnter, { passive: true });
      container.addEventListener('mouseleave', handleMouseLeave, { passive: true });
      container.addEventListener('click', handleClick, { passive: true });
    }

    startLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseenter', handleMouseEnter);
      container.removeEventListener('mouseleave', handleMouseLeave);
      container.removeEventListener('click', handleClick);
    };
  }, [prefersReducedMotion, showBorder]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className={`relative ${prefersReducedMotion ? 'h-[calc(100svh-72px)]' : 'h-[200svh]'}`}
    >
      <div
        ref={heroContainerRef}
        data-hero-container="true"
        className="sticky top-[72px] isolate h-[calc(100svh-72px)] overflow-hidden bg-[#2e1065] text-white relative"
      >
        {/* 1. ShaderGradientBackground (lowered brightness, colors unchanged) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-br from-violet-300 via-purple-500 to-purple-900"
          style={{ filter: `brightness(${BG_BRIGHTNESS}) saturate(1.12)` }}
        >
          {shaderReady && !prefersReducedMotion && (
            <React.Suspense
              fallback={
                <div className="absolute inset-0 bg-gradient-to-br from-violet-300 via-purple-500 to-purple-900" />
              }
            >
              <ShaderGradientBackground animate="on" isHovered={false} />
            </React.Suspense>
          )}
        </div>

        {/* 2. Text Tunnel Canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[2] h-full w-full ${showBorder ? '' : 'hidden'}`}
        />

        {/* 3. Centered VYUGAM AI heading + Countdown */}
        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1800px] flex-col items-center justify-center px-4 text-center sm:px-8">
          <div className="w-full space-y-8 sm:space-y-12">
            <h1
              aria-label="VYUGAM AI"
              className="vyugam-main-title mx-auto max-w-full text-[clamp(2rem,16vw,19rem)] leading-[0.9] tracking-[0.02em]"
            >
              {/* Text portion with background-clip fill: "V" + SVG Y + "UGAM AI" */}
              <motion.span
                aria-hidden="true"
                className="inline-block whitespace-nowrap text-transparent"
                style={{
                  fontFamily: '"Anton", sans-serif',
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
                {'V'}
                <YGlyph
                  fillPercent={fillPercent}
                  outlineWidth={outlineWidth}
                  reducedMotion={!!prefersReducedMotion}
                />
                {'UGAM AI'}
              </motion.span>
            </h1>

            <CountdownTimer className="mx-auto max-w-4xl" />
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-5 z-10 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/65 sm:bottom-7 sm:text-xs">
          <ArrowDown className="h-4 w-4" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
