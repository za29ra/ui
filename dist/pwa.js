/**
 * ホーム画面から開いたか・iOS か。DOM を読むので、テストでは呼ばない
 */
/** @deprecated pwa-kit/pwa を使う。v1.0.0 で消す */
export function isIos() {
    // iPadOS は Macintosh を名乗る
    return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
/** @deprecated pwa-kit/pwa を使う。v1.0.0 で消す */
export function isStandalone() {
    return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}
