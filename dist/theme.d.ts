/**
 * テーマの設定（表示モードと、ライト・ダークそれぞれで使うテーマ）と、今使うテーマの決め方。
 * 設定は端末ごとに localStorage に覚える。アプリの index.html（`themeBootScript` を差し込む）も同じ規則で決める（テストで確かめる）
 */
import type { StorageLike } from "./storage.ts";
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export type Mode = "auto" | "light" | "dark";
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export type LightTheme = "default-light" | "latte";
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export type DarkTheme = "default-dark" | "frappe" | "macchiato" | "mocha";
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export type ThemeId = LightTheme | DarkTheme;
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export interface ThemePrefs {
    mode: Mode;
    light: LightTheme;
    dark: DarkTheme;
}
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export interface ResolvedTheme {
    id: ThemeId;
    scheme: "light" | "dark";
}
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export declare const MODES: Array<{
    id: Mode;
    name: string;
}>;
/**
 * 先頭が既定（現行のテーマ）
 * @deprecated pwa-kit/theme を使う。v1.0.0 で消す
 */
export declare const LIGHT_THEMES: Array<{
    id: LightTheme;
    name: string;
}>;
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export declare const DARK_THEMES: Array<{
    id: DarkTheme;
    name: string;
}>;
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export declare const DEFAULT_THEME_PREFS: ThemePrefs;
/**
 * 設定を覚えるキー（`<アプリ名>.theme`）
 * @deprecated pwa-kit/theme を使う。v1.0.0 で消す
 */
export declare function themeKey(app: string): string;
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export declare const DARK_QUERY = "(prefers-color-scheme: dark)";
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export declare function resolveTheme(prefs: ThemePrefs, systemDark: boolean): ResolvedTheme;
/**
 * storage は関数で受ける（localStorage を読むだけで例外になるブラウザがあるため）。
 * アプリ名が不正なら投げる（storage の例外と違い、黙って既定にしない）
 * @deprecated pwa-kit/theme を使う。v1.0.0 で消す
 */
export declare function loadThemePrefs(app: string, storage: () => StorageLike): ThemePrefs;
/** @deprecated pwa-kit/theme を使う。v1.0.0 で消す */
export declare function saveThemePrefs(app: string, storage: () => StorageLike, prefs: ThemePrefs): void;
/**
 * 描画の前に <html data-theme> を付ける、index.html の <head> に差し込む小さなスクリプト（読み込み直後に色がちらつかないように）。
 * 決め方は resolveTheme・loadThemePrefs と同じ（テストで全部の組を確かめる）。古いブラウザでも動くよう ES5 で書く
 * @deprecated pwa-kit/theme を使う。v1.0.0 で消す
 */
export declare function themeBootScript(app: string): string;
