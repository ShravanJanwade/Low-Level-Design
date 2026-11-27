import type { AnalysisFile } from '@/runner/types';
import type { JavaRunner } from '@/runner/JavaRunner';

/**
 * What the Monaco providers need from the open workspace. Providers are registered once per
 * language, so the workspace on screen registers itself here and the providers look it up.
 */
export type IntelligenceHost = {
  /** The workspace id: every model of its files lives under file:///<id>/. */
  id: string;
  /** Whether to ask the runner at all (the setting is on and the runner answers /analysis). */
  enabled: () => boolean;
  release: () => 17 | 21;
  runner: () => JavaRunner;
  /** Every workspace file with its current text, unsaved edits included. */
  files: () => AnalysisFile[];
  /** Shows a file in the editor and selects a range (go to definition, a reference). */
  open: (path: string, start?: number, end?: number) => void;
  /** Renames a file after a class rename (Monaco can only edit text). */
  renameFile: (from: string, to: string) => void;
  notify: (text: string, ok: boolean) => void;
};

let current: IntelligenceHost | null = null;

export function setIntelligenceHost(host: IntelligenceHost | null) {
  current = host;
}

export function intelligenceHost(): IntelligenceHost | null {
  return current;
}

/** The workspace path of a model URI such as file:///ex-1/shop/Cart.java, or null for other models. */
export function pathOfUri(host: IntelligenceHost, uri: string): string | null {
  const prefix = `file:///${host.id}/`;
  return uri.startsWith(prefix) ? decodeURIComponent(uri.slice(prefix.length)) : null;
}

export function uriOfPath(host: IntelligenceHost, path: string): string {
  return `file:///${host.id}/${path}`;
}
