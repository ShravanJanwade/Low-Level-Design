import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as Slider from '@radix-ui/react-slider';
import { buttonClass } from '@/components/ui/primitives';
import { AiReviewStatus } from '@/components/workspace/AiReview';
import { RunnerStatusLine } from '@/components/workspace/RunnerStatusLine';
import { cn } from '@/lib/util';
import { allEntries, writeKey } from '@/store/idbStorage';
import { DEFAULT_RUNNER_URL, useSettings, type Settings } from '@/store/settings';
import { useProgress } from '@/store/progress';
import { useFlashcards } from '@/store/flashcards';
import { usePlanStore } from '@/store/plan';
import { useProblems } from '@/store/problems';
import { useUmlBuilder } from '@/store/umlBuilder';
import { Link, useNavigate } from 'react-router';

function Row({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="grid gap-3 border-b border-rule py-5 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-8">
      <div>
        <p className="text-ui font-bold text-ink">{title}</p>
        {description && <p className="mt-0.5 text-ui text-graphite">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: { value: T; label: string; mono?: boolean }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-control border border-rule bg-paper p-0.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn('rounded-[4px] px-3 py-1.5 text-ui', o.mono && 'font-mono text-[13px]', value === o.value ? 'bg-blueprint text-on-blueprint' : 'text-ink hover:bg-ink-wash')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const EXPORT_VERSION = 1;

export function SettingsPage() {
  const settings = useSettings();
  const [runnerDraft, setRunnerDraft] = useState(settings.runnerUrl);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const resetProgress = useProgress((s) => s.resetAll);
  const resetProblems = useProblems((s) => s.resetAll);
  const resetCards = useFlashcards((s) => s.resetAll);
  const resetDrills = useUmlBuilder((s) => s.resetAll);
  const reopenOnboarding = usePlanStore((s) => s.reopenOnboarding);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Settings | Blueprint LLD';
  }, []);
  useEffect(() => setRunnerDraft(settings.runnerUrl), [settings.runnerUrl]);

  const set = (patch: Partial<Settings>) => settings.update(patch);

  const exportProgress = async () => {
    const entries = await allEntries();
    const payload = { app: 'blueprint-lld', version: EXPORT_VERSION, exportedAt: new Date().toISOString(), entries: Object.fromEntries(entries) };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blueprint-lld-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ ok: true, text: `Exported ${entries.length} saved items: progress, flashcards, your study plan, UML drills, settings and code drafts.` });
  };

  const importProgress = async (file: File) => {
    try {
      const data = JSON.parse(await file.text()) as { app?: string; version?: number; entries?: Record<string, unknown> };
      if (data.app !== 'blueprint-lld' || typeof data.entries !== 'object' || data.entries === null) {
        setMessage({ ok: false, text: "That file isn't a Blueprint LLD export. Choose a file made with Export progress." });
        return;
      }
      for (const [key, value] of Object.entries(data.entries)) await writeKey(key, value);
      setMessage({ ok: true, text: 'Imported. Reloading so every screen picks it up.' });
      window.setTimeout(() => window.location.reload(), 600);
    } catch {
      setMessage({ ok: false, text: "That file couldn't be read as JSON. Choose a file made with Export progress." });
    }
  };

  return (
    <div className="mx-auto flex max-w-[960px] flex-col gap-6 px-4 py-8 sm:px-8 lg:py-12">
      <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">Settings</h1>
      <div className="flex flex-col">
        <Row title="Theme">
          <Segmented
            label="Theme"
            value={settings.theme}
            onChange={(theme) => set({ theme })}
            options={[
              { value: 'system', label: 'Match system' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
        </Row>
        <Row title="Reduced motion" description="Diagram animations become numbered still steps.">
          <Segmented
            label="Reduced motion"
            value={settings.reducedMotion}
            onChange={(reducedMotion) => set({ reducedMotion })}
            options={[
              { value: 'system', label: 'Match system' },
              { value: 'reduce', label: 'Reduce' },
              { value: 'full', label: 'Full motion' },
            ]}
          />
        </Row>
        <Row title="Code runner address" description="Where the Java runner service listens. The default works with docker compose up and with npm run runner.">
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              set({ runnerUrl: runnerDraft.trim() || DEFAULT_RUNNER_URL });
            }}
          >
            <div className="flex flex-wrap gap-2">
              <label className="min-w-0 flex-1">
                <span className="sr-only">Runner address</span>
                <input
                  value={runnerDraft}
                  onChange={(e) => setRunnerDraft(e.target.value)}
                  className="h-9 w-full rounded-control border border-rule bg-paper px-3 font-mono text-[13px] text-ink"
                  spellCheck={false}
                />
              </label>
              <button type="submit" className={buttonClass.secondary}>
                Save address
              </button>
              <button type="button" className={buttonClass.ghost} onClick={() => set({ runnerUrl: DEFAULT_RUNNER_URL })}>
                Use default
              </button>
            </div>
            <RunnerStatusLine />
          </form>
        </Row>
        <Row title="Java language level" description="Java 17 matches most interview environments. Java 21 allows newer features.">
          <Segmented
            label="Java language level"
            value={settings.javaRelease}
            onChange={(javaRelease) => set({ javaRelease })}
            options={[
              { value: 17, label: 'Java 17' },
              { value: 21, label: 'Java 21' },
            ]}
          />
        </Row>
        <Row title="Editor font size">
          <div className="flex max-w-sm items-center gap-4">
            <Slider.Root
              className="relative flex h-5 flex-1 touch-none items-center select-none"
              min={12}
              max={20}
              step={1}
              value={[settings.editorFontSize]}
              onValueChange={([v]) => set({ editorFontSize: v ?? 14 })}
              aria-label="Editor font size"
            >
              <Slider.Track className="relative h-1 flex-1 rounded-full bg-rule">
                <Slider.Range className="absolute h-full rounded-full bg-blueprint" />
              </Slider.Track>
              <Slider.Thumb className="block size-4 rounded-full border-2 border-blueprint bg-paper" />
            </Slider.Root>
            <span className="w-12 text-ui tabular-nums text-ink">{settings.editorFontSize} px</span>
          </div>
        </Row>
        <Row
          title="Editor keybindings"
          description="IntelliJ style adds its shortcuts: Alt+Enter for fixes, Ctrl+P for parameter hints, Ctrl+B to go to a declaration, Shift+F6 to rename, Alt+Insert to generate code, Ctrl+D to duplicate a line, Ctrl+Alt+L to format and Shift+F10 to run."
        >
          <Segmented
            label="Editor keybindings"
            value={settings.keybindings}
            onChange={(keybindings) => set({ keybindings })}
            options={[
              { value: 'vscode', label: 'VS Code' },
              { value: 'intellij', label: 'IntelliJ' },
            ]}
          />
        </Row>
        <Row
          title="Code intelligence"
          description="Suggestions for your own classes and the JDK as you type, with the import added for you, parameter hints, documentation on hover, errors underlined as you type, quick fixes such as importing a class or implementing an interface, rename and go to definition. It runs in the code runner."
        >
          <Segmented
            label="Code intelligence"
            value={settings.codeIntelligence ? 'on' : 'off'}
            onChange={(value) => set({ codeIntelligence: value === 'on' })}
            options={[
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off' },
            ]}
          />
        </Row>
        <Row title="Minimap" description="A miniature of the whole file beside the editor's scroll bar.">
          <Segmented
            label="Minimap"
            value={settings.editorMinimap ? 'on' : 'off'}
            onChange={(value) => set({ editorMinimap: value === 'on' })}
            options={[
              { value: 'off', label: 'Off' },
              { value: 'on', label: 'On' },
            ]}
          />
        </Row>
        <Row title="Word wrap" description="Wrap long lines at the editor's edge instead of scrolling sideways.">
          <Segmented
            label="Word wrap"
            value={settings.editorWordWrap ? 'on' : 'off'}
            onChange={(value) => set({ editorWordWrap: value === 'on' })}
            options={[
              { value: 'off', label: 'Off' },
              { value: 'on', label: 'On' },
            ]}
          />
        </Row>
        <Row title="UML members" description="Show diagram members in UML style or as Java declarations.">
          <Segmented
            label="UML member style"
            value={settings.memberStyle}
            onChange={(memberStyle) => set({ memberStyle })}
            options={[
              { value: 'uml', label: '- balance: Money', mono: true },
              { value: 'java', label: 'private Money balance;', mono: true },
            ]}
          />
        </Row>
        <Row
          title="AI design review"
          description="After you score your own design, ask a model for comments that cite rubric items and lines. Your code and rubric go from the runner to the Anthropic API, using the runner's own API key. It never replaces the tests."
        >
          <div className="flex flex-col gap-2">
            <Segmented
              label="AI design review"
              value={settings.aiReview ? 'on' : 'off'}
              onChange={(value) => set({ aiReview: value === 'on' })}
              options={[
                { value: 'off', label: 'Off' },
                { value: 'on', label: 'On' },
              ]}
            />
            <AiReviewStatus />
          </div>
        </Row>
        <Row title="Study plan" description="Your weekly plan comes from the setup questions. Change it in Learn, or run the setup again, placement quiz included.">
          <div className="flex flex-wrap gap-2">
            <Link to="/learn#plan" className={buttonClass.secondary}>
              Open my plan
            </Link>
            <button
              type="button"
              className={buttonClass.ghost}
              onClick={() => {
                reopenOnboarding();
                navigate('/');
              }}
            >
              Run setup again
            </button>
          </div>
        </Row>
        <Row title="Your progress" description="Progress, mock interviews, flashcards, your study plan, UML drills, settings and code drafts live in this browser. Export them to back up or move to another machine.">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" className={buttonClass.secondary} onClick={() => void exportProgress()}>
                Export progress
              </button>
              <button type="button" className={buttonClass.secondary} onClick={() => fileRef.current?.click()}>
                Import progress
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void importProgress(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                className={cn(buttonClass.ghost, 'text-alert hover:bg-alert-wash')}
                onClick={() => {
                  if (window.confirm('Reset all lesson and problem progress, mock interview history, flashcards and UML drills? Your study plan, code drafts and settings stay. This cannot be undone.')) {
                    resetProgress();
                    resetProblems();
                    resetCards();
                    resetDrills();
                    setMessage({ ok: true, text: 'Progress, mock interviews, flashcards and UML drills were reset.' });
                  }
                }}
              >
                Reset progress
              </button>
            </div>
            {message && (
              <p role="status" className={cn('text-ui', message.ok ? 'text-success' : 'text-alert')}>
                {message.text}
              </p>
            )}
          </div>
        </Row>
      </div>
    </div>
  );
}
