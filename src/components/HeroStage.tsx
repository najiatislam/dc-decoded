'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import WorldMotif from '@/components/WorldMotif';
import { WORLD_REGISTRY, type WorldDefinition } from '@/lib/worlds';

export default function HeroStage({
  title,
  subtitle,
  stats,
  hint,
  world = WORLD_REGISTRY['rift-multiverse'],
}: {
  title: string;
  subtitle: string;
  stats: string;
  hint?: ReactNode;
  world?: WorldDefinition;
}) {
  const stageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || window.innerWidth < 768) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotion.matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      if (window.innerWidth < 768 || reduceMotion.matches) return;
      const rect = stage.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const y = Math.max(0, rect.top);
      stage.style.setProperty('--hero-parallax-far', `${-y * 0.15}px`);
      stage.style.setProperty('--hero-parallax-mid', `${-y * 0.3}px`);
      stage.style.setProperty('--hero-parallax-near', `${-y * 0.5}px`);
    };
    const onScroll = () => {
      if (window.innerWidth < 768 || reduceMotion.matches) return;
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={stageRef} className="explorer-hero-stage" aria-labelledby="explorer-hero-title">
      <div className="explorer-hero-layer explorer-hero-layer--far" aria-hidden="true" />
      <div className="explorer-hero-layer explorer-hero-layer--mid" aria-hidden="true" />
      <WorldMotif world={world} className="explorer-hero-motif" />
      <div className="explorer-hero-layer explorer-hero-layer--near" aria-hidden="true" />
      <div className="explorer-hero-scrim" />
      <div className="explorer-hero-content">
        <h1 id="explorer-hero-title" className="font-display text-4xl tracking-wide text-[var(--text-primary)] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--text-secondary)] sm:text-base">{subtitle}</p>
        <p className="mt-3 font-numeric text-xs text-[var(--text-muted)]">{stats}</p>
        {hint && <div className="mt-2 flex w-fit max-w-full items-center gap-2 text-xs text-[var(--text-muted)]">{hint}</div>}
      </div>
    </section>
  );
}
