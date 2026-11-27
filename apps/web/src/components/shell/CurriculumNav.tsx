import { useState } from 'react';
import { NavLink, useParams } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { curriculum } from '@content/curriculum';
import { isBuilt, lessonById, lessonPath } from '@content/index';
import { StatusMark } from '@/components/ui/primitives';
import { lessonStatus } from '@/lib/status';
import { cn } from '@/lib/util';
import { useFlashcards } from '@/store/flashcards';
import { useProgress } from '@/store/progress';

/** The module and lesson tree, opened at the module being read. */
export function CurriculumNav({ onNavigate }: { onNavigate?: () => void }) {
  const { moduleId } = useParams();
  const progress = useProgress();
  const cards = useFlashcards((s) => s.cards);
  const [open, setOpen] = useState<Record<string, boolean>>(() => (moduleId ? { [moduleId]: true } : { m1: true, m7: true }));

  return (
    <nav aria-label="Curriculum" className="flex flex-col gap-0.5">
      {curriculum.map((m) => {
        const built = m.lessons.filter((l) => isBuilt(l.id)).length;
        const expanded = open[m.id] ?? false;
        return (
          <div key={m.id}>
            <button
              type="button"
              onClick={() => setOpen((o) => ({ ...o, [m.id]: !expanded }))}
              aria-expanded={expanded}
              className="flex w-full items-center gap-2 rounded-control px-2 py-1.5 text-left text-ui text-ink hover:bg-ink-wash"
            >
              <ChevronRight size={14} strokeWidth={1.5} className={cn('shrink-0 text-graphite transition-transform duration-150', expanded && 'rotate-90')} aria-hidden />
              <span className="w-5 shrink-0 tabular-nums text-graphite">{m.number}</span>
              <span className="min-w-0 flex-1 truncate">{m.title}</span>
              {built > 0 && <span className="text-small tabular-nums text-graphite">{built}</span>}
            </button>
            {expanded && (
              <ul className="mb-1 ml-[22px] border-l border-rule">
                {m.lessons.map((l) => {
                  const lesson = lessonById(l.id);
                  if (!lesson) {
                    return (
                      <li key={l.id} className="flex items-center gap-2 py-1 pr-2 pl-3 text-small text-graphite/70">
                        <span className="w-8 shrink-0 tabular-nums">{l.number}</span>
                        <span className="truncate">{l.title}</span>
                      </li>
                    );
                  }
                  const status = lessonStatus(lesson, progress.lessons, progress.exercises, cards);
                  return (
                    <li key={l.id}>
                      <NavLink
                        to={lessonPath(l.id)}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          cn('-ml-px flex items-center gap-2 border-l-2 py-1 pr-2 pl-3 text-small', isActive ? 'border-blueprint bg-blueprint-wash text-ink' : 'border-transparent text-ink hover:bg-ink-wash')
                        }
                      >
                        <span className="w-8 shrink-0 tabular-nums text-graphite">{l.number}</span>
                        <span className="min-w-0 flex-1 truncate">{l.title}</span>
                        <StatusMark status={status} size={14} />
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
