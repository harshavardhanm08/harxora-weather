import { useEffect, useRef } from 'react';
import type { SceneKind } from '../lib/types';

interface Particle { x: number; y: number; vx: number; vy: number; r: number; a: number }

/**
 * Animated sky behind the glass cards. Canvas particles for rain, snow and
 * stars; CSS glows for sun/moon/fog; a soft lightning flash for thunder.
 * Pauses when the tab is hidden and stays still for reduced-motion users.
 */
export default function Background({ scene }: { scene: SceneKind }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const particleScene = scene === 'rain' || scene === 'thunder' || scene === 'snow'
      || scene === 'clear-night' || scene === 'partly-night';
    if (!particleScene) return;

    let width = 0, height = 0, raf = 0, running = true;
    let particles: Particle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const seed = () => {
      const area = (width * height) / 1000;
      const count = scene === 'snow' ? Math.min(160, area / 9)
        : scene === 'clear-night' || scene === 'partly-night' ? Math.min(220, area / 6)
        : Math.min(220, area / 7);
      particles = Array.from({ length: Math.floor(count) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: scene === 'snow' ? (Math.random() - 0.5) * 0.6 : scene === 'rain' || scene === 'thunder' ? -2.2 : 0,
        vy: scene === 'snow' ? 0.6 + Math.random() * 1.1
          : scene === 'rain' || scene === 'thunder' ? 11 + Math.random() * 7
          : (Math.random() - 0.5) * 0.05,
        r: scene === 'snow' ? 1 + Math.random() * 2.4 : 0.6 + Math.random() * 1.4,
        a: 0.25 + Math.random() * 0.65,
      }));
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (scene === 'rain' || scene === 'thunder') {
          ctx.strokeStyle = `rgba(147, 197, 253, ${p.a * 0.55})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.6, p.y + 13);
          ctx.stroke();
        } else if (scene === 'snow') {
          ctx.fillStyle = `rgba(240, 249, 255, ${p.a})`;
          ctx.beginPath();
          ctx.arc(p.x + Math.sin(t / 900 + p.y / 40) * 8, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const twinkle = 0.55 + 0.45 * Math.sin(t / 700 + p.x);
          ctx.fillStyle = `rgba(226, 232, 255, ${p.a * twinkle})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > height + 16) { p.y = -16; p.x = Math.random() * width; }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;
      }
      if (running && !reduced) raf = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      running = !document.hidden;
      if (running && !reduced) raf = requestAnimationFrame(draw);
      else cancelAnimationFrame(raf);
    };

    resize();
    draw(0); // one static frame even for reduced motion / first paint
    if (!reduced) raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [scene]);

  return (
    <div className={`bg bg-${scene}`} aria-hidden="true">
      <div className="bg-glow bg-glow-cyan" />
      <div className="bg-glow bg-glow-violet" />
      {(scene === 'clear-day' || scene === 'partly-day') && <div className="bg-sun" />}
      {(scene === 'clear-night' || scene === 'partly-night') && <div className="bg-moon" />}
      {(scene === 'cloudy' || scene === 'partly-day' || scene === 'partly-night' || scene === 'thunder') && (
        <>
          <div className="bg-cloud bg-cloud-1" />
          <div className="bg-cloud bg-cloud-2" />
          <div className="bg-cloud bg-cloud-3" />
        </>
      )}
      {scene === 'fog' && <div className="bg-fog" />}
      {scene === 'thunder' && <div className="bg-flash" />}
      <canvas ref={canvasRef} className="bg-canvas" />
    </div>
  );
}
