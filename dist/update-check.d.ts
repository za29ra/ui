import type { Notify } from "./toast-state.ts";
/**
 * buildId は画面に埋め込んだビルドの ID（version.json の buildId と比べる）
 * @deprecated pwa-kit/update-check を使う。v1.0.0 で消す
 */
export declare function useUpdateCheck(buildId: string, notify: Notify): void;
