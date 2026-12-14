/**
 * Easter eggs on the website (the moon mission keeps its own, see
 * content/easterEggs.ts). Found secrets live in memory only, never in
 * cookies or storage, so a reload starts the hunt again.
 *
 *   konami  the old cheat code (↑ ↑ ↓ ↓ ← → ← → B A)       Secrets.tsx
 *   disco   click the theme switch five times quickly     ThemeSwitch.tsx
 *   wave    say "hi" back to the hero                      Hero.tsx
 *   lost    end up on a page that doesn't exist            NotFoundPage.tsx
 *   paper   try to cite the paper that isn't one           content/research.ts
 *   melies  poke tonight's Moon three times                 LiveTrackers.tsx
 *   alarm   type Apollo 11's famous program alarm, 1202     Secrets.tsx
 */
import { create } from "zustand";

export const SECRETS = [
  { id: "konami", hint: "An old cheat code still works here." },
  { id: "disco", hint: "The theme switch has a party mode." },
  { id: "wave", hint: "Someone at the top says hi. Say it back." },
  { id: "lost", hint: "Get lost. Really lost." },
  { id: "paper", hint: "One of the papers on my desk (see About) was never peer reviewed." },
  { id: "melies", hint: "Tonight's Moon, on the live page, doesn't like being poked." },
  { id: "alarm", hint: "Apollo 11's computer raised a four-digit alarm on the way down. Type it." },
] as const;

export type SecretId = (typeof SECRETS)[number]["id"];

interface SecretState {
  found: ReadonlySet<SecretId>;
  toast: { id: number; text: string } | null;
  /** Mark a secret found and say so (once per visit). */
  find: (id: SecretId, text: string) => void;
  /** A plain message in the same toast, for things that aren't secrets. */
  say: (text: string) => void;
  clearToast: (id: number) => void;
}

export const useSecrets = create<SecretState>((set, get) => ({
  found: new Set(),
  toast: null,
  find: (id, text) => {
    if (get().found.has(id)) {
      get().say(text);
      return;
    }
    const found = new Set(get().found).add(id);
    set({ found, toast: { id: Date.now(), text: `${text}  ·  secret ${found.size} of ${SECRETS.length}` } });
  },
  say: (text) => set({ toast: { id: Date.now(), text } }),
  clearToast: (id) => set((s) => (s.toast?.id === id ? { toast: null } : s)),
}));
