import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { MotionConfig } from 'motion/react';
import { Ellipsis, Focus, Monitor, Moon, PanelLeftClose, PanelLeftOpen, Search, Settings, Sun } from 'lucide-react';
import { patterns } from '@content/index';
import { visualizers } from '@/components/visualizers/registry';
import { Sheet } from '@/components/ui/primitives';
import { useReducedMotion, useResolvedTheme } from '@/lib/hooks';
import { cn } from '@/lib/util';
import { useSettings, type ThemePreference } from '@/store/settings';
import { useUi } from '@/store/ui';
import { cheatSheetLinks } from '@/components/reference/sheets';
import { CommandPalette } from './CommandPalette';
import { CurriculumNav } from './CurriculumNav';
import { PRACTICE_MODES, REFERENCE_PAGES, SECTIONS, isActive } from './nav';

function openPalette() {
  window.dispatchEvent(new Event('open-command-palette'));
}

/** Applies the theme and motion preference to <html>. */
function useDocumentPreferences() {
  const theme = useResolvedTheme();
  const reduced = useReducedMotion();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reduced);
  }, [reduced]);
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-control" aria-label="Blueprint LLD home">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden className="shrink-0">
        <rect width="32" height="32" rx="7" fill="#173A63" />
        <path d="M8 8h16M8 16h16M8 24h16M8 8v16M16 8v16M24 8v16" stroke="#fff" strokeOpacity=".3" strokeWidth="1" />
        <rect x="9" y="9" width="14" height="8" rx="1.5" fill="#fff" />
        <path d="M16 17v6" stroke="#fff" strokeWidth="1.5" />
        <circle cx="16" cy="23" r="2.5" fill="#FFC832" />
      </svg>
      {!compact && <span className="font-display text-[21px] leading-none font-semibold text-ink">Blueprint LLD</span>}
    </Link>
  );
}

const THEME_ORDER: ThemePreference[] = ['system', 'light', 'dark'];
const THEME_LABEL: Record<ThemePreference, string> = { system: 'Theme: match system', light: 'Theme: light', dark: 'Theme: dark' };

function ThemeButton({ showLabel }: { showLabel: boolean }) {
  const theme = useSettings((s) => s.theme);
  const update = useSettings((s) => s.update);
  const next = THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length] as ThemePreference;
  const Icon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  return (
    <button type="button" onClick={() => update({ theme: next })} className={railButton(showLabel)} aria-label={`${THEME_LABEL[theme]}. Switch to ${next}.`} title={THEME_LABEL[theme]}>
      <Icon size={18} strokeWidth={1.5} aria-hidden />
      {showLabel && <span>{THEME_LABEL[theme]}</span>}
    </button>
  );
}

function railButton(showLabel: boolean) {
  return cn('flex h-9 items-center gap-3 rounded-control text-ui text-graphite hover:bg-ink-wash hover:text-ink', showLabel ? 'px-3' : 'justify-center');
}

function ContextNav({ pathname }: { pathname: string }) {
  const linkClass = ({ isActive: active }: { isActive: boolean }) =>
    cn('block rounded-control px-3 py-1.5 text-ui', active ? 'bg-blueprint-wash text-ink' : 'text-ink hover:bg-ink-wash');
  if (pathname.startsWith('/learn')) return <CurriculumNav />;
  if (pathname.startsWith('/reference')) {
    return (
      <nav aria-label="Reference pages" className="flex flex-col gap-0.5">
        {REFERENCE_PAGES.map((p) => (
          <div key={p.id} className="flex flex-col gap-0.5">
            <NavLink to={`/reference/${p.id}`} className={linkClass}>
              {p.title}
            </NavLink>
            {p.id === 'cheat-sheets' && (
              <ul className="ml-3 flex flex-col gap-0.5 border-l border-rule pl-2" aria-label="Cheat sheets">
                {cheatSheetLinks()
                  .filter((s) => s.id !== 'uml-legend')
                  .map((s) => (
                    <li key={s.id}>
                      <NavLink to={`/reference/${s.id}`} className={({ isActive: active }) => cn('block rounded-control px-2 py-1 text-small', active ? 'bg-blueprint-wash text-ink' : 'text-graphite hover:bg-ink-wash hover:text-ink')}>
                        {s.title}
                      </NavLink>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        ))}
      </nav>
    );
  }
  if (pathname.startsWith('/practice')) {
    return (
      <nav aria-label="Practice modes" className="flex flex-col gap-0.5">
        {PRACTICE_MODES.map((m) => (
          <NavLink key={m.id} to={`/practice/${m.id}`} className={linkClass}>
            {m.title}
          </NavLink>
        ))}
      </nav>
    );
  }
  if (pathname.startsWith('/playground')) {
    return (
      <nav aria-label="Visualizers" className="flex flex-col gap-0.5">
        {visualizers.map((v) => (
          <NavLink key={v.id} to={`/playground/${v.id}`} className={linkClass}>
            {v.title}
          </NavLink>
        ))}
      </nav>
    );
  }
  if (pathname.startsWith('/patterns')) {
    const families = (['creational', 'structural', 'behavioral', 'other'] as const)
      .map((family) => ({ family, items: patterns.filter((p) => p.family === family) }))
      .filter((g) => g.items.length > 0);
    return (
      <nav aria-label="Patterns" className="flex flex-col gap-4">
        {families.map((g) => (
          <div key={g.family} className="flex flex-col gap-0.5">
            <p className="px-3 pb-1 text-ui font-bold capitalize text-graphite">{g.family}</p>
            {g.items.map((p) => (
              <NavLink key={p.id} to={`/patterns/${p.id}`} className={linkClass}>
                {p.name}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    );
  }
  return null;
}

function Sidebar() {
  const { pathname } = useLocation();
  const collapsed = useSettings((s) => s.sidebarCollapsed);
  const update = useSettings((s) => s.update);
  const showLabel = !collapsed;
  const context = showLabel ? <ContextNav pathname={pathname} /> : null;
  return (
    <aside
      className={cn('sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-rule bg-canvas lg:flex', collapsed ? 'w-16' : 'w-[272px]')}
      aria-label="Main navigation"
    >
      <div className={cn('flex h-16 items-center', collapsed ? 'justify-center' : 'justify-between px-4')}>
        <Wordmark compact={collapsed} />
        {!collapsed && (
          <button type="button" onClick={() => update({ sidebarCollapsed: true })} className="rounded-control p-1.5 text-graphite hover:bg-ink-wash hover:text-ink" aria-label="Collapse sidebar">
            <PanelLeftClose size={18} strokeWidth={1.5} aria-hidden />
          </button>
        )}
      </div>
      <div className={cn('pb-2', collapsed ? 'px-2' : 'px-3')}>
        <button type="button" onClick={openPalette} className={cn(railButton(showLabel), 'w-full border border-rule bg-paper', showLabel && 'justify-between')} aria-label="Search (Ctrl K)">
          <span className="flex items-center gap-3">
            <Search size={17} strokeWidth={1.5} aria-hidden />
            {showLabel && <span>Search</span>}
          </span>
          {showLabel && <kbd className="rounded-[4px] border border-rule px-1.5 text-small text-graphite">Ctrl K</kbd>}
        </button>
      </div>
      <nav className={cn('flex flex-col gap-0.5', collapsed ? 'px-2' : 'px-3')} aria-label="Sections">
        {SECTIONS.map((s) => {
          const active = isActive(pathname, s.match);
          return (
            <Link
              key={s.to}
              to={s.to}
              aria-current={active ? 'page' : undefined}
              title={collapsed ? s.label : undefined}
              className={cn(
                'flex h-9 items-center gap-3 rounded-control text-ui',
                collapsed ? 'justify-center' : 'px-3',
                active ? 'bg-paper font-bold text-ink shadow-[inset_2px_0_0_var(--blueprint)]' : 'text-ink hover:bg-ink-wash',
              )}
            >
              <s.icon size={18} strokeWidth={1.5} className={active ? 'text-blueprint' : 'text-graphite'} aria-hidden />
              {showLabel && <span>{s.label}</span>}
            </Link>
          );
        })}
      </nav>
      <div className={cn('scrollbar-thin mt-4 min-h-0 flex-1 overflow-y-auto border-t border-rule pt-4', collapsed ? 'px-2' : 'px-3')}>{context}</div>
      <div className={cn('flex flex-col gap-0.5 border-t border-rule py-3', collapsed ? 'px-2' : 'px-3')}>
        {collapsed && (
          <button type="button" onClick={() => update({ sidebarCollapsed: false })} className={railButton(false)} aria-label="Expand sidebar">
            <PanelLeftOpen size={18} strokeWidth={1.5} aria-hidden />
          </button>
        )}
        <button type="button" onClick={() => update({ focusMode: true })} className={railButton(showLabel)} aria-label="Focus mode" title="Focus mode">
          <Focus size={18} strokeWidth={1.5} aria-hidden />
          {showLabel && <span>Focus mode</span>}
        </button>
        <ThemeButton showLabel={showLabel} />
        <NavLink to="/settings" className={({ isActive: active }) => cn(railButton(showLabel), active && 'text-ink')} aria-label="Settings" title="Settings">
          <Settings size={18} strokeWidth={1.5} aria-hidden />
          {showLabel && <span>Settings</span>}
        </NavLink>
      </div>
    </aside>
  );
}

function MobileBar() {
  const { pathname } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const primary = SECTIONS.filter((s) => ['/', '/learn', '/problems', '/practice'].includes(s.match));
  const more = SECTIONS.filter((s) => !primary.includes(s));
  const update = useSettings((s) => s.update);
  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-rule bg-canvas px-4 lg:hidden print:hidden">
        <Wordmark />
        <button type="button" onClick={openPalette} className="rounded-control p-2 text-graphite hover:bg-ink-wash hover:text-ink" aria-label="Search">
          <Search size={20} strokeWidth={1.5} aria-hidden />
        </button>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-rule bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Sections">
        {primary.map((s) => {
          const active = isActive(pathname, s.match);
          return (
            <Link key={s.to} to={s.to} aria-current={active ? 'page' : undefined} className={cn('flex h-14 flex-col items-center justify-center gap-0.5 text-small', active ? 'text-blueprint' : 'text-graphite')}>
              <s.icon size={20} strokeWidth={1.5} aria-hidden />
              <span>{s.label}</span>
            </Link>
          );
        })}
        <button type="button" onClick={() => setMoreOpen(true)} className="flex h-14 flex-col items-center justify-center gap-0.5 text-small text-graphite" aria-haspopup="dialog">
          <Ellipsis size={20} strokeWidth={1.5} aria-hidden />
          <span>More</span>
        </button>
      </nav>
      <Sheet open={moreOpen} onOpenChange={setMoreOpen} side="right" title="More">
        <div className="flex flex-col gap-1 p-3">
          {more.map((s) => (
            <Link key={s.to} to={s.to} onClick={() => setMoreOpen(false)} className="flex h-11 items-center gap-3 rounded-control px-3 text-ui text-ink hover:bg-ink-wash">
              <s.icon size={18} strokeWidth={1.5} className="text-graphite" aria-hidden />
              {s.label}
            </Link>
          ))}
          <Link to="/settings" onClick={() => setMoreOpen(false)} className="flex h-11 items-center gap-3 rounded-control px-3 text-ui text-ink hover:bg-ink-wash">
            <Settings size={18} strokeWidth={1.5} className="text-graphite" aria-hidden />
            Settings
          </Link>
          <button
            type="button"
            onClick={() => {
              update({ focusMode: true });
              setMoreOpen(false);
            }}
            className="flex h-11 items-center gap-3 rounded-control px-3 text-left text-ui text-ink hover:bg-ink-wash"
          >
            <Focus size={18} strokeWidth={1.5} className="text-graphite" aria-hidden />
            Focus mode
          </button>
          <div className="mt-2 border-t border-rule pt-2">
            <ThemeButton showLabel />
          </div>
        </div>
      </Sheet>
    </>
  );
}

function FocusExit() {
  const update = useSettings((s) => s.update);
  return (
    <button
      type="button"
      onClick={() => update({ focusMode: false })}
      className="fixed top-3 right-3 z-30 inline-flex h-9 items-center gap-2 rounded-control border border-rule bg-paper px-3 text-ui text-ink shadow-pop hover:border-graphite"
    >
      <Focus size={16} strokeWidth={1.5} aria-hidden />
      Exit focus mode
    </button>
  );
}

export function AppShell({ children }: { children?: ReactNode }) {
  useDocumentPreferences();
  const reduced = useReducedMotion();
  const focusMode = useSettings((s) => s.focusMode);
  const { pathname, hash } = useLocation();
  const immersive = useUi((s) => s.immersive);
  const inWorkspace = pathname.startsWith('/workspace') || immersive;

  // New pages start at the top; links with a #section jump to it once the page has rendered.
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const timer = window.setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView(), 60);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <a href="#main" className="sr-only z-50 rounded-control bg-paper px-3 py-2 text-ui focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <div className="min-h-dvh bg-canvas lg:flex">
        {!focusMode && !inWorkspace && <Sidebar />}
        <div className="flex min-w-0 flex-1 flex-col">
          {!focusMode && !inWorkspace && <MobileBar />}
          <main id="main" className={cn('min-w-0 flex-1', !focusMode && !inWorkspace && 'pb-20 lg:pb-0')}>
            {children ?? <Outlet />}
          </main>
        </div>
      </div>
      {focusMode && <FocusExit />}
      <CommandPalette />
    </MotionConfig>
  );
}
