import { useEffect } from 'react';
import { create } from 'zustand';

/** Screen state that lasts only while the page is open. */
type UiStore = {
  /** A full-screen tool is open (a mock interview round), so the app shell hides its navigation. */
  immersive: boolean;
  setImmersive: (immersive: boolean) => void;
};

export const useUi = create<UiStore>()((set) => ({
  immersive: false,
  setImmersive: (immersive) => set({ immersive }),
}));

/** Hides the app's navigation while the calling component is on screen. */
export function useImmersive(): void {
  const setImmersive = useUi((s) => s.setImmersive);
  useEffect(() => {
    setImmersive(true);
    return () => setImmersive(false);
  }, [setImmersive]);
}
