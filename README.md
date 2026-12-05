# ui

個人用の PWA 群（Preact + Vite）で共有する、デザイントークンと基本コンポーネント。見た目を持たない PWA の処理は [`pwa-kit`](https://github.com/za29ra/pwa-kit) にある。

決まりは [DESIGN.md](DESIGN.md)。

## 配り方

- アプリは git の依存として読む: `"ui": "github:za29ra/ui#v<版>"`。
- **タグには、ビルドした `dist/`（`.js` と `.d.ts`）をコミットする。** Node は `node_modules` の中の `.ts` の型を除去しない（`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`）ので、アプリの `node --test` が読めない。pnpm は依存の build スクリプトを既定で走らせないので、`prepare` には頼らない。
- `package.json` の `exports` で、JS のモジュール（`ui/contrast`・`ui/css-themes`・`ui/modal-rules`・`ui/pull-refresh`・部品の `ui/modal`・`ui/menu` など。共通のロジックの一覧は DESIGN.md 2.6）と CSS（`ui/tokens.css`・`ui/base.css`・`ui/components.css`）・`ui/DESIGN.md` を出す。モジュールを足したら、ここにも足す。
- `package.json` の `files` に `dist`・CSS・`DESIGN.md` を入れる（pnpm は git の依存を pack してから入れるので、`files` が無いと `.gitignore` に入れたものが落ちる）。
- `preact` は `peerDependencies`（`>=11`）にしている（`dependencies` にすると Preact が 2 つ読まれ、フックが壊れる）。部品（`ui/modal`・`ui/toast`・`ui/pull-refresh` など）が `preact` と `preact/hooks` を読むので、アプリは自分の依存に `preact` を入れておく。
- 値の検査（`bin/check-tokens.js`、DESIGN.md 5.1）は、まだ無い。作ったら、アプリのテストから呼ぶ（呼び方は実装のときに書く）。

## 版

- `v<major>.<minor>.<patch>`。トークン・部品の名前を変える・消すのは major。足すのは minor。
- 名前を変えるときは、旧い名前を別名（`--old: var(--new)`）として残し、次の major で消す。
- v0.3.0: 共通のロジック（DESIGN.md 2.6）と PullRefresh（`ui/pull-refresh`、見た目は `.ui-pull`）。
- v0.4.0: シート・ダイアログ・確認・トースト・Popup・設定の部品。
- v0.5.0: アイコンの土台とメニュー（`.ui-ico`・`ui-ico-*`、`ui/menu`・`ui/menu-rules`）。破壊的な変更: `ui/close-icon` と、部品のアイコンの props（`SheetClose` の `icon`・`SheetFrame` の `closeIcon`・`ThemeSettings` の `checkIcon`・`NotifySettings` の `icons`）を消した。部品は `ui-ico-*` を描く。
- v0.6.0: Field・検索欄・Banner（`ui/field`・`.ui-field`、`.ui-search`・`ui-ico-search`、`ui/banner`・`.ui-banner`）。
- v0.7.0: 見た目を持たない PWA の処理（`pwa`・`register-sw`・`sw-message`・`sw`・`push`・`use-push`・`badge`・`auth`・`version`・`update-check`・`theme`・`use-theme`・`dialog-layout`・`pull`・`settings-text`・`storage`）を `pwa-kit` に移し、`ui` のものを非推奨にした（JSDoc の `@deprecated`。v1.0.0 で消す）。アプリは `pwa-kit/<名前>` から読む。`ui` の中身は変えていない（`pwa-kit` の `authExpired` だけは、本文の無い応答をログイン切れにしない点が違う。pwa-kit の README）。
- v0.8.0: トークンの色の名前を shadcn/ui にそろえた（`--background`・`--foreground`・`--card`・`--popover`・`--primary`・`--secondary`・`--muted`・`--accent`・`--destructive`・`--input`・`--ring`・`--warning-foreground` など。対応は DESIGN.md 1.2）。旧い名前は別名で残し、v1.0.0 で消す。破壊的な変更:
  - `--accent` の意味が変わった。主の色（主ボタン・選択の印・リンク・フォーカスの輪）から、shadcn と同じ hover の地になった。`--accent` は別名にできないので、旧い意味では読めない。
  - 角丸を shadcn と同じく `--radius`（`0.625rem`）から計算する。`--radius-sm` は 4px から 6px に、`--radius-lg` は 12px から 10px に変わった（`--radius-md` は 8px のまま。`--radius-xl` を足した）。
  - アプリの移し方: 標準テーマで上書きしている `--accent` を `--primary` に、`--accent-fg` を `--primary-foreground` に書き換える。フォーカスの輪も同じ色にするなら `--ring` も書く（DESIGN.md 1.8）。CSS で `var(--accent)` を主の色として読んでいるところは `var(--primary)` にする（そのままだと hover の地の色になる）。ほかの旧い名前（`--bg`・`--fg` など）は別名で動くが、新しい名前に移しておく。

## 手元で `ui` とアプリを一緒に変える

作業の worktree（`<作業>/ui` と `<作業>/<アプリ>`）が兄弟に並んでいるとき:

1. `src/` を変えるときは、`ui` で `pnpm build --watch` を動かす（`dist/` を作り続ける）。CSS だけなら要らない。
2. アプリの側で一時的に `pnpm add ui@link:../ui` で繋ぐ。`ui` のファイルが `../ui/node_modules/preact` を読まないよう、アプリの Vite の設定に `resolve.dedupe: ["preact"]` を入れておく。
3. コミットする前に、アプリの依存をタグの指定へ戻す。

## pnpm の `minimumReleaseAge`

git の依存にはかからない。作ったばかりのタグでも `pnpm add ui@github:za29ra/ui#v<版>` で入る（pnpm 12.14 で確かめた）。lockfile には、タグが指すコミットの tarball の URL と integrity が入る。

## 部品の見本

`pnpm gallery` で `http://127.0.0.1:5190/gallery/` に全部の部品を並べる（`gallery/` は配らない）。`?theme=<data-theme>` でテーマを、`?sheet` でシートを開いた状態を、`?menu` でメニューを開いた状態を、`?dialogs` でダイアログの形を選ぶ。部品を足す・変えるときは、見本も足す・直す。
