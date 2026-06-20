'use client';

import { useEffect, useRef } from 'react';
import { Link } from '@/navigation';
import { useTranslations } from 'next-intl';
import { ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HypnoticHero() {
  const t = useTranslations('Hero');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let frame = 0;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    const render = () => {
      frame++;
      const { width, height } = canvas;
      
      // Clear with dark alpha to leave a motion-blur trail
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      
      // Draw hypnotic spiral vortex
      const numLines = 4;
      const points = 160;

      ctx.lineWidth = 1.2;
      
      for (let s = 0; s < numLines; s++) {
        ctx.beginPath();
        const baseRotation = (s * Math.PI * 2) / numLines + frame * 0.003;
        
        for (let i = 0; i < points; i++) {
          // Angle grows with distance to form spiral
          const angle = (i * 0.08) + baseRotation + Math.sin(frame * 0.005 + i * 0.01) * 0.1;
          
          // Radius expands exponentially
          const radius = Math.pow(i, 1.4) * (1.2 + Math.sin(frame * 0.015 + i * 0.04) * 0.05);
          
          const x = cx + Math.cos(angle) * radius;
          const y = cy + Math.sin(angle) * radius;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        // Radial glowing gradient from neon red to deep purple
        const grad = ctx.createRadialGradient(cx, cy, 50, cx, cy, Math.max(width, height) / 2);
        grad.addColorStop(0, '#FF1E1E');
        grad.addColorStop(0.2, '#7a1eff');
        grad.addColorStop(0.5, '#0c002b');
        grad.addColorStop(1, '#000000');

        ctx.strokeStyle = grad;
        ctx.stroke();
      }

      // Add a subtle glowing core in the middle
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#FF1E1E';
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#FF1E1E';
      ctx.fill();
      ctx.shadowBlur = 0; // reset

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const scrollToEvents = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById('events');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full h-screen flex items-center justify-center overflow-hidden z-10">
      {/* Canvas visual loop */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
      />
      
      {/* Dark overlay grid for screen styling */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,_transparent_40%,_rgba(0,0,0,0.85)_100%)] pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-grid-white/[0.02] pointer-events-none" />

      {/* Hero Content */}
      <div className="relative z-10 text-center max-w-4xl px-6 flex flex-col items-center">
        <motion.span
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-xs md:text-sm tracking-[0.4em] uppercase font-bold text-[#FF1E1E] mb-4 glow-ambient"
        >
          ANTALYA PREMIUM EXPERIENCE
        </motion.span>
        
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="font-display text-5xl md:text-8xl font-black tracking-[0.15em] text-white leading-tight uppercase select-none drop-shadow-[0_5px_15px_rgba(255,30,30,0.2)]"
        >
          HYPNO<span className="text-[#FF1E1E]">.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="font-sans text-sm md:text-lg text-gray-400 max-w-2xl mt-6 tracking-wide leading-relaxed font-light"
        >
          {t('subtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="flex flex-col sm:flex-row gap-4 mt-10 w-full sm:w-auto"
        >
          <Link
            href="/whitelist"
            className="px-8 py-4 bg-[#FF1E1E] hover:bg-red-700 text-white font-bold text-xs tracking-widest uppercase rounded-full shadow-[0_0_20px_rgba(255,30,30,0.4)] hover:shadow-[0_0_35px_rgba(255,30,30,0.7)] transition-all duration-300 border border-transparent hover:border-white/10"
          >
            {t('applyButton')}
          </Link>
          <a
            href="#events"
            onClick={scrollToEvents}
            className="px-8 py-4 border border-white/20 hover:border-[#FF1E1E] text-white font-bold text-xs tracking-widest uppercase rounded-full hover:bg-white/5 transition-all duration-300"
          >
            {t('eventsButton')}
          </a>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.a
          href="#events"
          onClick={scrollToEvents}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="absolute bottom-10 flex flex-col items-center text-gray-500 hover:text-white transition-colors duration-300 cursor-pointer"
        >
          <span className="text-[10px] uppercase tracking-[0.2em] mb-2">{t('scrollDown')}</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          >
            <ChevronDown size={18} />
          </motion.div>
        </motion.a>
      </div>
    </section>
  );
}
