import type { StorageLike } from "./storage.ts";
import { type ResolvedTheme, type ThemePrefs } from "./theme.ts";
/** @deprecated pwa-kit/use-theme を使う。v1.0.0 で消す */
export interface ThemeState {
    prefs: ThemePrefs;
    resolved: ResolvedTheme;
    change(next: ThemePrefs): void;
}
/** @deprecated pwa-kit/use-theme を使う。v1.0.0 で消す */
export declare function useTheme(app: string, storage: () => StorageLike): ThemeState;
