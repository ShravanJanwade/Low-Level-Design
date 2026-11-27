import { useCallback, useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useReducedMotion } from '@/lib/hooks';
import { MdInline } from '@/lib/markdown';
import { cn } from '@/lib/util';

export type Stepper = {
  index: number;
  count: number;
  playing: boolean;
  next: () => void;
  prev: () => void;
  restart: () => void;
  togglePlay: () => void;
  goTo: (index: number) => void;
};

const PLAY_INTERVAL_MS = 2200;

export function useStepper(count: number, initial = 0): Stepper {
  const [index, setIndex] = useState(Math.min(initial, Math.max(count - 1, 0)));
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setIndex((i) => Math.min(i, Math.max(count - 1, 0)));
  }, [count]);

  useEffect(() => {
    if (!playing) return;
    if (index >= count - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setIndex((i) => Math.min(i + 1, count - 1)), PLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [playing, index, count]);

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, count - 1)), [count]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const restart = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, []);
  const togglePlay = useCallback(() => {
    setPlaying((p) => {
      if (!p && index >= count - 1) setIndex(0);
      return !p;
    });
  }, [index, count]);
  const goTo = useCallback((i: number) => setIndex(Math.max(0, Math.min(i, count - 1))), [count]);

  return { index, count, playing, next, prev, restart, togglePlay, goTo };
}

/** ← and → step through when focus is anywhere inside the player. */
export function stepKeys(stepper: Stepper) {
  return (event: KeyboardEvent) => {
    if (event.target instanceof HTMLButtonElement && event.key === ' ') return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepper.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepper.prev();
    }
  };
}

const button =
  'inline-flex h-8 items-center gap-1.5 rounded-control border border-rule bg-paper px-2.5 text-ui text-ink hover:border-graphite disabled:opacity-40 disabled:hover:border-rule';

export function StepControls({ stepper, className }: { stepper: Stepper; className?: string }) {
  const reduced = useReducedMotion();
  const atStart = stepper.index === 0;
  const atEnd = stepper.index >= stepper.count - 1;
  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      <button type="button" className={button} onClick={stepper.prev} disabled={atStart} aria-label="Previous step">
        <ChevronLeft size={16} strokeWidth={1.5} aria-hidden />
        <span className="max-sm:sr-only">Previous</span>
      </button>
      {!reduced && (
        <button type="button" className={button} onClick={stepper.togglePlay} aria-label={stepper.playing ? 'Pause' : 'Play'}>
          {stepper.playing ? <Pause size={16} strokeWidth={1.5} aria-hidden /> : <Play size={16} strokeWidth={1.5} aria-hidden />}
          <span className="max-sm:sr-only">{stepper.playing ? 'Pause' : 'Play'}</span>
        </button>
      )}
      <button type="button" className={button} onClick={stepper.next} disabled={atEnd} aria-label="Next step">
        <span className="max-sm:sr-only">Next</span>
        <ChevronRight size={16} strokeWidth={1.5} aria-hidden />
      </button>
      <button type="button" className={button} onClick={stepper.restart} disabled={atStart && !stepper.playing} aria-label="Restart">
        <RotateCcw size={15} strokeWidth={1.5} aria-hidden />
        <span className="max-sm:sr-only">Restart</span>
      </button>
      <span className="ml-1 text-ui tabular-nums text-graphite" aria-live="polite">
        Step {stepper.index + 1} of {stepper.count}
      </span>
    </div>
  );
}

/** A focusable wrapper that gives a diagram arrow-key stepping and a caption slot. */
export function StepFrame({ stepper, children, caption, label }: { stepper: Stepper; children: ReactNode; caption: ReactNode; label: string }) {
  return (
    <div role="group" aria-label={label} tabIndex={-1} onKeyDown={stepKeys(stepper)} className="outline-none">
      {children}
      <div className="mt-3 flex flex-col gap-3">
        <StepControls stepper={stepper} />
        <p className="min-h-[3rem] max-w-[70ch] text-ui text-ink" aria-live="polite">
          {typeof caption === 'string' ? <MdInline text={caption} /> : caption}
        </p>
      </div>
    </div>
  );
}
