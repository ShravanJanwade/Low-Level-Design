import { referenceSheetById } from '@content/index';
import { APP_SHEETS, CHEAT_SHEET_ORDER } from '@/components/shell/nav';

export type SheetLink = { id: string; title: string; summary: string };

/** The cheat sheets in the spec's order, each with its title and summary, leaving out any not in this build. */
export function cheatSheetLinks(): SheetLink[] {
  return CHEAT_SHEET_ORDER.flatMap((id) => {
    const app = APP_SHEETS[id];
    if (app) return [{ id, ...app }];
    const meta = referenceSheetById(id);
    return meta ? [{ id, title: meta.title, summary: meta.summary }] : [];
  });
}
