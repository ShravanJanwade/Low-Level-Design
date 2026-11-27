import { memo, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { FileCode, FlaskConical, FolderOpen, Pencil, Plus, Trash2, X } from 'lucide-react';
import { buttonClass } from '@/components/ui/primitives';
import { cn, fileName, packageOf } from '@/lib/util';
import type { NewFileKind, WsFile } from './draft';

/** What the tree shows of a file: its path and role, never its source, so typing doesn't redraw it. */
type TreeFile = Pick<WsFile, 'path' | 'role' | 'readOnly'>;

type Props = {
  files: TreeFile[];
  active: string;
  errorPaths: Set<string>;
  onOpen: (path: string) => void;
  onAdd?: (kind: NewFileKind, pkg: string, name: string) => string | null;
  /** Renames or moves a source file; returns a problem to show, or null. */
  onRename?: (path: string, pkg: string, name: string) => string | null;
  onDelete?: (path: string) => void;
};

/** Files grouped by package, sources first and tests below, with templates for new types. */
export const FileTree = memo(function FileTree({ files, active, errorPaths, onOpen, onAdd, onRename, onDelete }: Props) {
  const [renaming, setRenaming] = useState<TreeFile | null>(null);
  const [deleting, setDeleting] = useState<TreeFile | null>(null);
  const groups = useMemo(() => {
    const byRole = (role: WsFile['role']) => {
      const map = new Map<string, TreeFile[]>();
      for (const f of files.filter((x) => x.role === role).sort((a, b) => a.path.localeCompare(b.path))) {
        const pkg = packageOf(f.path) || '(default package)';
        map.set(pkg, [...(map.get(pkg) ?? []), f]);
      }
      return [...map.entries()];
    };
    return { main: byRole('main'), test: byRole('test') };
  }, [files]);

  const packages = useMemo(() => [...new Set(files.filter((f) => f.role === 'main').map((f) => packageOf(f.path)))], [files]);

  const renderGroup = (label: string, Icon: typeof FileCode, entries: [string, TreeFile[]][]) =>
    entries.length > 0 && (
      <div className="flex flex-col gap-1">
        <p className="px-3 text-small text-graphite">{label}</p>
        {entries.map(([pkg, list]) => (
          <div key={`${label}-${pkg}`}>
            <p className="flex items-center gap-1.5 px-3 py-1 font-mono text-[12px] text-graphite">
              <FolderOpen size={13} strokeWidth={1.5} aria-hidden />
              {pkg}
            </p>
            <ul>
              {list.map((f) => (
                <li key={f.path} className="group relative">
                  <button
                    type="button"
                    onClick={() => onOpen(f.path)}
                    title={f.path}
                    aria-current={f.path === active ? 'true' : undefined}
                    className={cn(
                      'flex w-full items-center gap-2 py-1 pr-2 pl-7 text-left font-mono text-[13px]',
                      f.path === active ? 'bg-blueprint-wash text-ink' : 'text-ink hover:bg-ink-wash',
                    )}
                  >
                    <Icon size={14} strokeWidth={1.5} className="shrink-0 text-graphite" aria-hidden />
                    <span className={cn('truncate', errorPaths.has(f.path) && 'text-alert underline decoration-wavy underline-offset-4')}>{fileName(f.path)}</span>
                    {errorPaths.has(f.path) && <span className="sr-only">has compile errors</span>}
                  </button>
                  {f.role === 'main' && !f.readOnly && (onRename || onDelete) && (
                    <span className="absolute top-0.5 right-1 flex opacity-0 group-hover:opacity-100 focus-within:opacity-100">
                      {onRename && (
                        <button type="button" onClick={() => setRenaming(f)} className="rounded-control p-1 text-graphite hover:bg-ink-wash hover:text-ink" aria-label={`Rename or move ${fileName(f.path)}`} title="Rename or move">
                          <Pencil size={13} strokeWidth={1.5} aria-hidden />
                        </button>
                      )}
                      {onDelete && (
                        <button type="button" onClick={() => setDeleting(f)} className="rounded-control p-1 text-graphite hover:bg-ink-wash hover:text-alert" aria-label={`Delete ${fileName(f.path)}`} title="Delete">
                          <Trash2 size={13} strokeWidth={1.5} aria-hidden />
                        </button>
                      )}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-3 py-2">
        <p className="text-ui font-bold text-ink">Files</p>
        {onAdd && <AddFileButton packages={packages} onAdd={onAdd} />}
      </div>
      <div className="scrollbar-thin flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-4">
        {renderGroup('Source', FileCode, groups.main)}
        {renderGroup('Tests you can read and edit', FlaskConical, groups.test)}
      </div>
      {renaming && onRename && <RenameDialog file={renaming} packages={packages} onRename={onRename} onClose={() => setRenaming(null)} />}
      {deleting && onDelete && (
        <Dialog.Root open onOpenChange={(open) => !open && setDeleting(null)}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
            <Dialog.Content className="fixed top-[20vh] left-1/2 z-50 w-[min(440px,calc(100vw-32px))] -translate-x-1/2 rounded-panel border border-rule bg-paper p-5 shadow-pop">
              <Dialog.Title className="font-display text-[22px] font-semibold text-ink">Delete {fileName(deleting.path)}?</Dialog.Title>
              <Dialog.Description className="mt-2 text-ui text-ink">
                Other files that still use it stop compiling until you change them. Reset to starter brings every starter file back.
              </Dialog.Description>
              <div className="mt-5 flex justify-end gap-2">
                <Dialog.Close className={buttonClass.ghost}>Keep it</Dialog.Close>
                <button
                  type="button"
                  className={cn(buttonClass.primary, 'bg-alert')}
                  onClick={() => {
                    onDelete(deleting.path);
                    setDeleting(null);
                  }}
                >
                  Delete file
                </button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </div>
  );
});

function RenameDialog({ file, packages, onRename, onClose }: { file: TreeFile; packages: string[]; onRename: (path: string, pkg: string, name: string) => string | null; onClose: () => void }) {
  const current = packageOf(file.path);
  const [pkg, setPkg] = useState(current);
  const [name, setName] = useState(fileName(file.path).replace(/\.java$/, ''));
  const [error, setError] = useState<string | null>(null);
  const options = [...new Set([current, ...packages])];
  const submit = () => {
    if (!/^[A-Z][A-Za-z0-9_]*$/.test(name)) {
      setError('Use a type name that starts with a capital letter, such as GiftCard.');
      return;
    }
    const problem = onRename(file.path, pkg, name);
    if (problem) setError(problem);
    else onClose();
  };
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
        <Dialog.Content className="fixed top-[20vh] left-1/2 z-50 w-[min(440px,calc(100vw-32px))] -translate-x-1/2 rounded-panel border border-rule bg-paper p-5 shadow-pop">
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-display text-[22px] font-semibold text-ink">Rename or move {fileName(file.path)}</Dialog.Title>
            <Dialog.Close className="rounded-control p-1 text-graphite hover:bg-ink-wash" aria-label="Close">
              <X size={18} strokeWidth={1.5} aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-1 text-ui text-graphite">
            The type is renamed everywhere in this file. Other files keep the old name until you change them; Run tests points them out.
          </Dialog.Description>
          <form
            className="mt-4 flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <label className="flex flex-col gap-1 text-ui text-ink">
              Package
              <select value={pkg} onChange={(e) => setPkg(e.target.value)} className="h-9 rounded-control border border-rule bg-paper px-2 font-mono text-[13px]">
                {options.map((p) => (
                  <option key={p} value={p}>
                    {p || '(default package)'}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-ui text-ink">
              Name
              <input
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value.trim());
                  setError(null);
                }}
                className="h-9 rounded-control border border-rule bg-paper px-3 font-mono text-[13px]"
                spellCheck={false}
              />
            </label>
            {error && (
              <p className="text-ui text-alert" role="alert">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Dialog.Close className={buttonClass.ghost}>Cancel</Dialog.Close>
              <button type="submit" className={buttonClass.primary}>
                Rename
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const KINDS: { kind: NewFileKind; label: string }[] = [
  { kind: 'class', label: 'Class' },
  { kind: 'interface', label: 'Interface' },
  { kind: 'enum', label: 'Enum' },
  { kind: 'record', label: 'Record' },
];

function AddFileButton({ packages, onAdd }: { packages: string[]; onAdd: (kind: NewFileKind, pkg: string, name: string) => string | null }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<NewFileKind>('class');
  const [pkg, setPkg] = useState(packages[0] ?? '');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!/^[A-Z][A-Za-z0-9_]*$/.test(name)) {
      setError('Use a type name that starts with a capital letter, such as LoyaltyPricing.');
      return;
    }
    const problem = onAdd(kind, pkg, name);
    if (problem) {
      setError(problem);
      return;
    }
    setOpen(false);
    setName('');
    setError(null);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="inline-flex h-7 items-center gap-1 rounded-control px-2 text-ui text-blueprint hover:bg-blueprint-wash">
        <Plus size={15} strokeWidth={1.5} aria-hidden />
        Add class
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
        <Dialog.Content className="fixed top-[20vh] left-1/2 z-50 w-[min(440px,calc(100vw-32px))] -translate-x-1/2 rounded-panel border border-rule bg-paper p-5 shadow-pop">
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-display text-[22px] font-semibold text-ink">Add a Java type</Dialog.Title>
            <Dialog.Close className="rounded-control p-1 text-graphite hover:bg-ink-wash" aria-label="Close">
              <X size={18} strokeWidth={1.5} aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-1 text-ui text-graphite">The file is created from a template in the package you choose.</Dialog.Description>
          <form
            className="mt-4 flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <div role="radiogroup" aria-label="Kind" className="flex flex-wrap gap-1">
              {KINDS.map((k) => (
                <button
                  key={k.kind}
                  type="button"
                  role="radio"
                  aria-checked={kind === k.kind}
                  onClick={() => setKind(k.kind)}
                  className={cn('rounded-control border px-3 py-1.5 text-ui', kind === k.kind ? 'border-blueprint bg-blueprint-wash text-ink' : 'border-rule text-graphite hover:border-graphite')}
                >
                  {k.label}
                </button>
              ))}
            </div>
            <label className="flex flex-col gap-1 text-ui text-ink">
              Package
              <select value={pkg} onChange={(e) => setPkg(e.target.value)} className="h-9 rounded-control border border-rule bg-paper px-2 font-mono text-[13px]">
                {packages.map((p) => (
                  <option key={p} value={p}>
                    {p || '(default package)'}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-ui text-ink">
              Name
              <input
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value.trim());
                  setError(null);
                }}
                placeholder="LoyaltyPricing"
                className="h-9 rounded-control border border-rule bg-paper px-3 font-mono text-[13px]"
                spellCheck={false}
              />
            </label>
            {error && (
              <p className="text-ui text-alert" role="alert">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Dialog.Close className={buttonClass.ghost}>Cancel</Dialog.Close>
              <button type="submit" className={buttonClass.primary}>
                Create {KINDS.find((k) => k.kind === kind)?.label.toLowerCase()}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
