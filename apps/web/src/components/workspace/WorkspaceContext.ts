import { createContext, useContext } from 'react';
import type { WsFile } from './draft';

/** What a side-panel tab can use from the workspace it sits in: the current files, and jumping to a line. */
export type WorkspaceApi = { files: WsFile[]; jump: (path: string, line: number) => void };

export const WorkspaceContext = createContext<WorkspaceApi | null>(null);

/** The workspace around this component, or null outside one. */
export function useWorkspace(): WorkspaceApi | null {
  return useContext(WorkspaceContext);
}
