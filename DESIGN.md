# DESIGN.md

個人用の PWA 群（Preact + Vite）で共有する、見た目と操作の決まり。トークン・基本コンポーネントはこのリポジトリ（`ui`）に置き、各アプリは git の依存として読む。見た目を持たない PWA の処理（新しい版・通知・テーマの保存など）は `pwa-kit`（za29ra/pwa-kit）に移した（2.6）。

方針は 1 つ: **ユーザーが覚えるもの（操作の文法）は統一し、ドメインに依存するもの（情報の見せ方）はアプリごとに最適化する。** 原則として揃え、揃えないところは理由を書く。

| 層 | 方針 | 置き場所 |
|---|---|---|
| デザイントークン（色の役割・文字・余白・角丸・影・動き） | 統一。標準テーマの主の色（`--primary`）だけアプリ別 | `ui` |
| 基本コンポーネント（ボタン・入力・ダイアログ・シート・トースト・メニュー・空の状態など） | 統一 | `ui` |
| 操作の文法（閉じ方・決定・削除と取り消し・スワイプ・検索・設定の構成） | 統一 | この文書 |
| PWA の状態（新しい版・ログイン切れ・オフライン・通知） | 統一 | `pwa-kit` |
| レイアウト・情報密度 | アプリ別 | 各アプリ |
| ドメインの部品（予定の行・記事のカード・エディタなど） | アプリ別 | 各アプリ |

---

## 1. デザイントークン

すべて CSS のカスタムプロパティ。`ui/tokens.css` が定義し、アプリは `styles.css` の先頭で読む（6 章）。名前は見た目ではなく役割で付ける（`--muted-foreground` であって `--gray-500` ではない）。色の名前は shadcn/ui にそろえる（v0.8.0。旧い名前との対応は 1.2 の終わり）。

### 1.1 テーマ

テーマは 6 つ。`<html data-theme="…">` で切り替え、各テーマが `color-scheme` も決める（`light-dark()` はこれに従う）。`data-theme` は描画の前に必ず付ける（`pwa-kit/theme` の `themeBootScript`。2.6）。`data-theme` の無い文書（部品の見本の iframe など）のために、`ui/tokens.css` は `:root:not([data-theme])` にも `default-light` の値を置く。

| `data-theme` | 系統 | 備考 |
|---|---|---|
| `default-light` | ライト | 標準 |
| `default-dark` | ダーク | 標準 |
| `latte` | ライト | Catppuccin |
| `frappe` | ダーク | Catppuccin |
| `macchiato` | ダーク | Catppuccin |
| `mocha` | ダーク | Catppuccin |

利用者が選ぶのは「表示」（自動・ライト・ダーク）と、ライト・ダークそれぞれのテーマ。設定の色見本は、見本の要素に `data-theme` を付けてその中だけをそのテーマの色にする。

### 1.2 色

色の名前は [shadcn/ui のテーマ](https://ui.shadcn.com/docs/theming) にそろえる。`-foreground` で終わるものは、同じ名前の面の上の文字。

| トークン | 用途 |
|---|---|
| `--background` / `--foreground` | 画面の地 / 文字 |
| `--card` / `--card-foreground` | 地から一段上がった面（カード・入力欄・ボタン） / その上の文字 |
| `--popover` / `--popover-foreground` | 浮かぶ面（シート・ダイアログ・メニュー・ポップアップ） / その上の文字 |
| `--primary` | 主の色（主ボタン・選択の印・リンク） |
| `--primary-foreground` | `--primary` の面の上の文字（`--primary` と 4.5:1 以上） |
| `--secondary` / `--secondary-foreground` | 二番目の面（今は `--accent` と同じ値） / その上の文字 |
| `--muted` | 地より一段沈んだ面（サイドバーの地・コード・引用）。**地より暗い（ライトでもダークでも）** |
| `--muted-foreground` | 補足の文字（時刻・件数・説明・placeholder） |
| `--accent` / `--accent-foreground` | 押せるものの hover・押している間の地 / その上の文字。**v0.8.0 で意味が変わった**（旧い `--accent` は今の `--primary`） |
| `--destructive` | 危険な操作・正しくない値・エラーの文 |
| `--border` | 線・区切り |
| `--input` | 入力欄の線（今は `--border` と同じ値） |
| `--ring` | フォーカスの輪（既定は `--primary` と同じ値。1.6） |
| `--warning` | 注意（使えない・設定が要る） |
| `--warning-foreground` | `--warning` の面の上の文字（`--warning` と 4.5:1 以上） |

shadcn に無いもの（行き先は部品を作り替えるときに決める）:

| トークン | 用途 |
|---|---|
| `--bg-selected` | 選んでいる行・項目・タブ |
| `--fg-faint` | 無効の表示と飾りだけ（読ませる文字には使わない。1.9） |
| `--accent-soft` | 主の色を薄くした面（選んでいるカードなど）。`color-mix(in srgb, var(--primary) 14%, var(--background))` |
| `--danger-fg` | `--destructive` の面の上の文字（件数のバッジなど。`--destructive` と 4.5:1 以上） |
| `--success` | 済んだ・うまくいった |
| `--toast-bg` / `--toast-fg` | トースト（地と逆の明るさ） |
| `--scrim` | モーダルの背景の幕 |
| `--on-media` | 画像・動画・色の面の上に、テーマによらず白で置くもの（画像の上の文字、スイッチのつまみ） |

`--accent-soft` のように別のトークンから作るものは、`:root` だけでなく**すべての `[data-theme]` のセレクタで宣言する**（var は宣言した要素で解決されるので、`:root` だけだと色見本の中が親のテーマの色になる）。

#### 標準テーマ（`default-light` / `default-dark`）

| トークン | light | dark |
|---|---|---|
| `--background` | `#f7f6f2` | `#16181c` |
| `--foreground`・`--card-foreground`・`--popover-foreground`・`--secondary-foreground`・`--accent-foreground` | `#1f2328` | `#e6e6e6` |
| `--card`・`--popover` | `#ffffff` | `#1f2228` |
| `--secondary`・`--accent` | `#ecebe5` | `#2a2e35` |
| `--muted` | `#efede7` | `#121418` |
| `--muted-foreground` | `#5f6672` | `#9ca3af` |
| `--bg-selected` | `#e2dfd6` | `#33373f` |
| `--fg-faint` | `#9ca3af` | `#6b7280` |
| `--border`・`--input` | `#dcdad3` | `#30343b` |
| `--destructive` | `#c92a2a` | `#ff6b6b` |
| `--danger-fg` | `#ffffff` | `#16181c` |
| `--success` | `#2b8a3e` | `#51cf66` |
| `--warning` | `#d9480f` | `#ff8a5c` |
| `--warning-foreground` | `#000000` | `#16181c` |
| `--toast-bg` / `--toast-fg` | `#1f2328` / `#ffffff` | `#e6e6e6` / `#16181c` |
| `--scrim` | `rgb(0 0 0 / 0.35)` | `rgb(0 0 0 / 0.5)` |

`--primary` と `--primary-foreground`（と `--ring`）はアプリ別（1.8）。`ui/tokens.css` は、アプリが書かなかったときの既定（light `#2f5d8a` / `#ffffff`、dark `#8cb4d8` / `#0b1d28`。`--ring` は `--primary` と同じ値）を持つ。

- default-light の `--warning` の上では、白は 4.30:1 で届かないので、`--warning-foreground` は黒にする（4.88:1）。

#### Catppuccin のテーマ

[Catppuccin の style guide](https://github.com/catppuccin/catppuccin/blob/main/docs/style-guide.md) の役割に合わせる。値はそのフレーバーのパレットから取る。

| トークン | パレットの色 | style guide の役割 |
|---|---|---|
| `--background` | base | Background Pane |
| `--card`・`--popover` | base | （地と同じ。線と影で分ける） |
| `--muted` | mantle | Secondary Panes |
| `--secondary`・`--accent` | surface0 | Surface Elements |
| `--bg-selected` | overlay2 を 25% で base に重ねた色（`color-mix`） | Selection Background |
| `--foreground`・`--card-foreground`・`--popover-foreground`・`--secondary-foreground`・`--accent-foreground` | text | Body Copy |
| `--muted-foreground` | subtext0 | Sub-Headlines, Labels |
| `--fg-faint` | overlay1 | Subtle |
| `--border`・`--input` | surface0 | Surface Elements |
| `--primary`・`--ring` | mauve（**全アプリ共通**。アプリ別の主の色は標準テーマだけ） | |
| `--primary-foreground` | base | |
| `--destructive` | red | Errors |
| `--danger-fg` | base | |
| `--success` | green | Success |
| `--warning` | peach | |
| `--warning-foreground` | base | |
| `--toast-bg` / `--toast-fg` | text / base | |
| `--scrim` と影（1.6） | テーマの `color-scheme`（latte はライト、ほかはダーク）の値 | |

- `--bg-selected` の Selection Background は、公式では文字の選択の色。それを選んでいる項目の面に転用している。
- `--accent`（hover の地）と `--border` はどちらも surface0 で同じ色になる。線のある行に hover すると線が地に溶けるが、hover の間だけなので許す。
- 値はパレットのまま使う。1.9 の基準に届かない組（latte の subtext0 on base 4.37:1、green on base 2.96:1、peach on base 2.64:1 など）は、公式の配色を優先した例外とする。

#### 旧い名前（v0.7.0 まで）

v0.8.0 で色の名前を shadcn/ui にそろえた。旧い名前は、アプリのために別名（`--bg: var(--background)` など）として `ui/tokens.css` に残し、v1.0.0 で消す。`ui` の中（CSS・部品・見本）は新しい名前だけを使う。

| 旧い名前 | 新しい名前 |
|---|---|
| `--bg` | `--background` |
| `--bg-raised` | `--card`（浮かぶ面は `--popover`） |
| `--bg-sunken` | `--muted` |
| `--bg-hover` | `--accent` |
| `--fg` | `--foreground` |
| `--fg-muted` | `--muted-foreground` |
| `--accent`（主の色） | `--primary`（フォーカスの輪は `--ring`）。**別名は無い**: `--accent` は hover の地（shadcn の意味）になった |
| `--accent-fg` | `--primary-foreground` |
| `--danger` | `--destructive` |

`--border`・`--warning` は名前も意味も変わらない。

### 1.3 文字

| トークン | 値 | 用途 |
|---|---|---|
| `--font-sans` | `system-ui, -apple-system, "Hiragino Sans", sans-serif` | 全体 |
| `--font-mono` | `ui-monospace, SFMono-Regular, Menlo, monospace` | コード・URL |
| `--text-2xs` | `0.6875rem`（11px） | バッジの数字・小さな印 |
| `--text-xs` | `0.75rem`（12px） | 件数・補足のラベル |
| `--text-sm` | `0.8125rem`（13px） | 時刻・メタ情報・一覧の補足 |
| `--text-md` | `0.875rem`（14px） | 密な一覧の主な文字・小さなボタン |
| `--text-base` | `1rem`（16px） | 本文。`body` の大きさ |
| `--text-lg` | `1.125rem`（18px） | シート・ダイアログの見出し |
| `--text-xl` | `1.375rem`（22px） | 画面・記事の見出し |
| `--text-input` | `16px` | 入力欄（iOS は 16px 未満の入力欄に入ると拡大する。rem にしない） |
| `--leading-tight` | `1.3` | 見出し・1 行のラベル |
| `--leading-body` | `1.5` | 本文 |

- 本文は**全アプリ 16px**。情報密度は本文の大きさではなく、一覧の部品が使う段階（`--text-sm`・`--text-md`）で決める。
- 太さは 400（本文）・600（強調・ラベル・ボタン）・700（見出し）の 3 つ。500 は 600 に寄せる。数値は直書きしてよい。
- 段階にない大きさ（15px など）は、近い段階に寄せる。寄せられないもの（記事の本文の読みやすさで決めた大きさなど）は、アプリの例外に理由を書く。
- 段階より小さい文字は作らない（`--text-2xs` の 11px が最小）。部品の大きさで決まる文字（狭い幅に収めるタブバーの名前、印の上の件数など）だけ、その部品の CSS で直書きし、`/* ui-allow: <理由> */` を付ける（5.1）。

### 1.4 余白

4px を単位にする。半端な 2・6・10px も頻繁に使っているので段階に入れる。

| トークン | 値 |
|---|---|
| `--space-0_5` | 2px |
| `--space-1` | 4px |
| `--space-1_5` | 6px |
| `--space-2` | 8px |
| `--space-2_5` | 10px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-5` | 20px |
| `--space-6` | 24px |
| `--space-8` | 32px |
| `--gutter` | 16px（画面の左右の余白。安全領域と `max()` で合わせる） |

`padding`・`margin`・`gap`・`inset` に使う。部品の大きさ（幅・高さ）はトークンにしない（1.10）。

### 1.5 角丸

| トークン | 値 | 用途 |
|---|---|---|
| `--radius` | `0.625rem`（10px） | 角丸の基準（shadcn の既定）。ほかの段階はここから計算する |
| `--radius-sm` | `calc(var(--radius) * 0.6)`（6px） | チップの中・小さな印・入力の中の部品 |
| `--radius-md` | `calc(var(--radius) * 0.8)`（8px） | ボタン・入力欄・カード・メニュー |
| `--radius-lg` | `var(--radius)`（10px） | シート・ダイアログ・大きなカード |
| `--radius-xl` | `calc(var(--radius) * 1.4)`（14px） | （まだ使っていない。shadcn にそろえて置く） |
| `--radius-full` | 999px | 丸いボタン・ピル |

v0.8.0 で shadcn と同じ計算にした。`--radius-sm` は 4px から 6px に、`--radius-lg` は 12px から 10px に変わった。

枠の内側に接する角丸（隙間や線をはさんで枠の中に置いた部品）は、**外の角丸から隙間を引いた値**にして同心にする。値は `calc()` でトークンから書く。

- 隙間（`padding`）をはさむ: `calc(var(--radius-lg) - var(--space-0_5))`
- 線（1px）の内側に接する: `calc(var(--radius-lg) - 1px)`

### 1.6 影

| トークン | ライトのテーマ | ダークのテーマ | 用途 |
|---|---|---|---|
| `--shadow-sm` | `0 1px 4px rgb(0 0 0 / 0.15)` | `0 1px 4px rgb(0 0 0 / 0.4)` | 浮いたボタン・つまみ |
| `--shadow-md` | `0 4px 16px rgb(0 0 0 / 0.18)` | `0 4px 16px rgb(0 0 0 / 0.5)` | メニュー・ポップアップ・トースト |
| `--shadow-lg` | `0 8px 24px rgb(0 0 0 / 0.22)` | `0 8px 24px rgb(0 0 0 / 0.55)` | ダイアログ・シート |

フォーカスの輪は `outline: 2px solid var(--ring); outline-offset: 2px`（`:focus-visible` だけ）。枠に出す輪（検索欄の `:focus-within` の線など）も `--ring`。

### 1.7 動きと時間

| トークン | 値 | 用途 |
|---|---|---|
| `--duration-fast` | 120ms | hover・押したときの色 |
| `--duration-base` | 200ms | メニュー・ポップアップ・トーストの出入り |
| `--duration-slow` | 300ms | シート・ドロワーの出入り |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | 出てくる動き |
| `--ease-in` | `cubic-bezier(0.3, 0, 1, 1)` | 消える動き |
| `--toast-duration` | 5s | トーストが消えるまで（3.4） |
| `--toast-duration-action` | 10s | 操作（「取り消す」など）のあるトーストが消えるまで |

- トーストの時間は CSS のアニメーションで数える（hover・フォーカスの間は `animation-play-state: paused` で止める）。JS の定数で数えない。
- `prefers-reduced-motion: reduce` では、出入りの動きを止める（色の変化は残してよい）。ただしトーストの時間（`animation-delay`）は変えない（変えるとトーストが消えなくなるか、すぐ消える）。止めるのは消える動きの長さだけ。止めるのは各部品の CSS で行い、全体に一律の規則（`* { transition-duration: … }` など）は置かない（`transition` の無い要素まで動かしてしまうため）。
- くるくる回る・明滅する繰り返しの周期は、その `@keyframes` を使う部品の CSS で決める（`ui` でもアプリでも。5.1 で許す）。

### 1.8 アプリ別の主の色とドメインの色

アプリは、`ui` の CSS を読んだあとに、自分の `styles.css` で次だけを足す・上書きする。

```css
/* 標準テーマの主の色。:root を付けない（付けると、あとに読むこの規則が Catppuccin のテーマにも勝ち、mauve が消える） */
[data-theme="default-light"] {
  --primary: #0f6e6e;
  --primary-foreground: #ffffff;
  --ring: #0f6e6e;
}
[data-theme="default-dark"] {
  --primary: #7fcfcf;
  --primary-foreground: #0b2424;
  --ring: #7fcfcf;
}

/* ドメインの色: 標準テーマは light-dark()、Catppuccin はテーマごとにパレットの色 */
[data-theme="default-light"],
[data-theme="default-dark"] {
  --marker: light-dark(#b35c00, #f0a050);
}
[data-theme="latte"] { --marker: #fe640b; } /* peach */
[data-theme="frappe"] { --marker: #ef9f76; }
[data-theme="macchiato"] { --marker: #f5a97f; }
[data-theme="mocha"] { --marker: #fab387; }
```

主の色の値（標準テーマの `--primary` と `--primary-foreground`）は、各アプリの側で決めて書く。`ui` には置かない。`--primary-foreground` は `--primary` の上で 4.5:1 以上にする。フォーカスの輪を主の色に合わせるなら `--ring` も同じ値にする（書かなければ `ui` の既定の青のまま）。

**旧い `--accent` を上書きしない。** v0.8.0 から `--accent` は hover の地なので、上書きすると押せるものの hover の地が主の色になる。v0.7.0 以前の書き方（`--accent`・`--accent-fg`）は、`--primary`・`--primary-foreground` に読み替える（README の「版」）。

決まり:

- **テーマで変わる値（主の色・ドメインの色）の上書きに `:root` だけのセレクタを使わない**（`data-theme` は常に付いている）。テーマで変わらない値（レイアウトの `--side-w` など）は `:root` に置いてよい。
- ドメインの色は、共通のトークンと同じ名前を付けない。共通の役割（`--destructive` など）で足りるなら、そちらを使う。
- ドメインの色は 6 テーマのすべてで決める。Catppuccin のテーマでは、パレットの名前の付いた色（peach・blue など）から選ぶ。対応する色がパレットに無いもの（茶・灰など）や、数が多くパレットに割り当てきれないもの（カテゴリの色など）は、`light-dark()` のままでよい。その場合はアプリの例外に理由を書く。
- ドメインの色にも 1.9 のコントラストの基準を当てる。
- アプリの `CLAUDE.md` の「このアプリの例外」に、名前と理由を列挙する。

### 1.9 コントラスト

標準テーマで満たす基準。Catppuccin のテーマはパレットを優先する（1.2 の例外）。

| 組 | 基準 |
|---|---|
| `--foreground` on `--background`・`--card`・`--muted`・`--accent`・`--bg-selected` | 4.5:1 以上 |
| `--muted-foreground` on `--background`・`--card`・`--muted`・`--accent` | 4.5:1 以上（選んでいる行の補足の文字は `--foreground` にするか、基準の外として薄さを許す） |
| `--card-foreground` on `--card`、`--popover-foreground` on `--popover`、`--secondary-foreground` on `--secondary`、`--accent-foreground` on `--accent` | 4.5:1 以上 |
| `--primary-foreground` on `--primary` | 4.5:1 以上 |
| `--warning-foreground` on `--warning` | 4.5:1 以上 |
| `--destructive` on `--background`・`--card`（エラーの文） | 4.5:1 以上 |
| `--danger-fg` on `--destructive` | 4.5:1 以上 |
| `--primary`・`--success`・`--warning`・`--destructive` on `--background`（アイコン・状態の印・選択の印） | 3:1 以上 |
| `--toast-fg` on `--toast-bg` | 4.5:1 以上 |

- `--success` と `--warning` は文字には使わない（印・アイコン・線だけ）。済んだことや注意を文で言うときは `--foreground`。
- `--fg-faint` と `--border` は基準の外（無効の表示・飾り・区切り）。入力欄は線だけでなく、ラベルと置き場所で欄と分かるようにする。
- `ui` のテストは、この表の組を標準テーマの値で検査する。アプリの主の色とドメインの色は、アプリのテストで `ui` の検査の関数を呼んで確かめる。

### 1.10 トークンにしないもの

次は直書きしてよい（値の検査の扱いは 5.1）。

- 部品やレイアウトの大きさ（幅・高さ・押せる大きさ 44px など）。レイアウトはアプリ別なので、アプリの `:root` に名前を付けて置く（`--side-w` など）
- 太さ（`font-weight`）の 400・600・700（ほかの数値は 5.1 の検査で失敗にする）
- 位置（`top`・`left` など。タイムラインの予定の位置のように計算で決めるものも多い）
- 安全領域の計算（`env(safe-area-inset-*)` を含む `calc()`・`max()`）
- `z-index`（重なりは top layer で作る。2.3）

---

## 2. 基本コンポーネント

`ui` の部品は Preact のコンポーネントと、それが使う CSS の class の組。見た目だけのもの（ボタンなど）は class だけでもよい。

### 2.1 一覧と使い分け

`ui/components.css` の書き方:

- `button`・`input`・`select`・`textarea` には要素に既定の見た目を付ける（class なしで「普通のボタン」「入力欄」になる）。
- 種類と部品は `ui-` で始まる class にする（`.ui-primary`・`.ui-chip` など）。アプリの class と名前がぶつからず、`ui` のものだと grep で分かる。
- 規則はすべて `:where()` で包む（詳細度 0）。アプリの規則は、要素だけのセレクタでも必ず勝つ。
- 選んでいる状態は class ではなく属性で表す: チップ・タブは `aria-pressed="true"`（タブは `aria-selected="true"` も）、ナビの項目は `aria-current`。
- `@keyframes` の名前も `ui-` で始める。

| 部品 | class | 使うとき | 使わないとき |
|---|---|---|---|
| **Button** | 要素の `button`。種類は `.ui-primary`・`.ui-danger`・`.ui-icon`・`.ui-text` | 操作 1 つ。種類は `primary`（その画面の主な操作。1 つだけ）・既定・`danger`（消す・購読をやめるなどの壊す操作）・`icon`（アイコンだけ。`aria-label` 必須）・`text`（地のない文字だけ） | 移動だけなら `<a>`（Button の見た目にしない） |
| **Field** | 欄は要素の `input`・`select`・`textarea`。ラベルとの組は `ui/field` の `Field`（`.ui-field`・`.ui-field-label`・`.ui-field-hint`・`.ui-field-error`）: ラベル（`--text-xs`・`--muted-foreground`・太さ 600）→ 欄 → 補足 → エラーの縦積み。欄は children の関数で受け取り、渡された `id`・`aria-describedby`・`aria-invalid` を付ける。ラベルは `<label for>` で、欄を中に入れない。チップの並びなど欄でないものは `group`（`role="group"` とラベルの名前。補足とエラーは group の `aria-describedby`）。横に並べる形はまだ無い。検索欄は `.ui-search`（虫眼鏡の `ui-ico-search` と線の無い欄。中に消すボタンを置ける。フォーカスの輪は枠の外に出す）で、欄には `ui/field` の `SEARCH_INPUT` を広げる | 入力欄・`select`・`textarea`・検索欄。ラベル・補足・エラーの並びが共通 | — |
| **Switch** | `input[type="checkbox"].ui-switch`、行は `.ui-switch-row` | すぐ反映されるオン・オフ（設定） | 保存ボタンのあるフォームの中ではチェックボックス |
| **Dialog** | `ui/modal` の `Modal`（`dialog.ui-sheet`。2.2 の `html.dialogs` でダイアログの形）。下のボタンは `ui/confirm` の `DialogActions`（`.ui-dialog-actions`） | 画面の真ん中に重ねる小さな画面（確認・短い入力） | 長い編集はシート |
| **Sheet** | `ui/modal` の `Modal`（`dialog.ui-sheet`。シートの振る舞いは `sheet`、既定 `true`）・`SheetClose`（`button.ui-icon.ui-sheet-close`）。骨格は `ui/sheet-frame` の `SheetFrame`（`.ui-sheet-frame`・`.ui-sheet-head`・`.ui-sheet-title`・`.ui-sheet-sub`・`.ui-sheet-main`・`.ui-sheet-foot`）。閉じる操作の判定は `ui/modal-rules` | 編集や選択の画面。狭い画面では下から、広い画面（2.2）ではダイアログになる | 選ぶだけの短い一覧は、広い画面では Popup |
| **ConfirmDialog** | `ui/confirm` の `useConfirm`（`.ui-confirm`・`.ui-confirm-message`。ボタンは `.ui-dialog-actions`）。入力を捨てる確認は `DISCARD_CONFIRM`・`discardGuard` | 戻せない操作の前の確認（3.3） | 取り消せる操作には使わない（トーストで取り消す） |
| **Toast** | `ui/toast` の `Toast`・`useToastState`。`.ui-toast-region`（popover）の中に `.ui-toast[data-kind="plain" \| "action" \| "sticky"]`、✕ は `.ui-toast-close`。読み上げは外に常に置く `.ui-visually-hidden` の `role="status"`。下からの位置は `--toast-offset` | 操作の結果・失敗・取り消し・新しい版の知らせ（3.4） | 入力が要るものは Dialog |
| **Menu** | `ui/menu` の `Menu`・`useMenu`・`menuTrigger`（`dialog.ui-menu[popover]` の中に `.ui-menu-list`。項目は `button`・`a`、区切りは `.ui-menu-sep`、チェックは `.ui-menu-check[aria-pressed]`、右クリックの位置は `.ui-menu-anchor`）。項目は操作・リンク・区切りの 3 種類で、操作にはチェック・危険・アイコンを付けられる。ボタンから開く（ボタンに `menuTrigger` を広げる。位置はボタンの下で、右端をそろえる）ときと、右クリックで押した位置の右下に開く（`useMenu` の `openAt`。開いている間は dialog に `data-at`）ときがある。どちらも収まらなければ反転する。右クリックでボタンを押したままなら、離してから開く（押したまま開くと、離したときに閉じるため）。選ぶと閉じてから項目の操作を行う。幅は部品の変数 `--menu-width`（既定 220px）で替えられる。`role="menu"` は付けず、開くボタンに `aria-haspopup="menu"`、メニューに `aria-label`、チェックは `aria-pressed`。キーの判定は `ui/menu-rules` | ⋯ やボタンから出す操作の一覧・行の右クリック | 値を 1 つ選ぶなら Popup |
| **Popup** | `ui/popup` の `Popup`（`.ui-popup`。置き方（位置・高さの上限・安全域）は ui が持つ。位置の計算は `ui/popup-rules` の `placePopup`。幅と中身はアプリ） | 欄やボタンに接して出す選択（日付・候補・行き先など）。中身はアプリ別でよい | — |
| **Chip** | `.ui-chips` の中に `button.ui-chip` | 絞り込みのオン・オフ、選択肢の並び | 画面の切り替えは Tabs |
| **Tabs** | `.ui-tabs` の中に `button` | 同じ場所の中身の切り替え（下線のタブ。設定の項目など） | — |
| **Badge** | `.ui-badge`（`.ui-tab-item` の中では小さく右上に） | 件数（ナビの項目の右・アイコンの上） | — |
| **Icon** | `span.ui-ico`（土台）に `ui-ico-<名前>`（`ui` のアイコン）か、アプリのアイコンの class を足す | アイコン（2.5） | — |
| **NavItem** | `.ui-tab-item`（タブバー）・`.ui-side-item`（サイドナビ） | サイドナビ・タブバー・ドロワーの項目（アイコン・名前・選択中・バッジ） | ナビの構成はアプリ別 |
| **Skeleton** | `.ui-skeleton`（棒の見た目と動き。並べ方はアプリ） | 読み込み中の形（灰色の棒の見た目と動き）。並べ方はアプリ別 | すぐ出るもの（0.3 秒以内）には出さない |
| **Empty** | `.ui-empty` | 一覧が空のときの文（中央・`--muted-foreground`）。文言はアプリ別 | — |
| **Banner** | `ui/banner` の `Banner`（`.ui-banner`・`.ui-banner-text`・`.ui-banner-actions`、赤い枠は `data-kind="danger"`）。文とボタン（既定の見た目）を横に並べ、狭ければボタンを下の行に送る。`role="alert"`。置き場所は画面の上か、食い違った中身の上（置き場所はアプリ。ui は外の余白も位置も決めない） | 選ぶまで消せない、操作の付いた知らせ（ほかの端末との食い違いなど。4 章） | 時間で消えてよいものは Toast |
| **PullRefresh** | `ui/pull-refresh` の `PullRefresh`。見た目は `.ui-pull`（状態は `data-state`）。引ける幅（`media`）と、引かない状態（`block`）・流れる枠（`scroller`）はアプリが渡す | 下へ引いて読み直す（3.6） | — |
| **SettingsLayout** | `ui/settings` の `SettingsLayout`（`.ui-settings`・`.ui-settings-body`。タブは `.ui-tabs`）。開いている項目と URL の結び付けはアプリ | 設定の画面の枠（3.8） | — |
| **ThemeSettings** / **NotifySettings** | `ui/settings` の `ThemeSettings`（`.ui-settings-group`・`.ui-segmented`・`.ui-theme-grid`・`.ui-theme-card`・`.ui-theme-card-name`・`.ui-theme-card-check`・`.ui-theme-preview`・`.ui-settings-note`。見本の中身はアプリが `preview(id)` で渡す）・`NotifySettings`（`.ui-push-status[data-state]`・`.ui-push-status-icon`・`.ui-push-status-title`・`.ui-push-status-detail`。文言は `ui/settings-text` の `pushStateText`、アプリの表示名 `appName` と受け取っているときの説明 `onDetail` は props） | 設定の「テーマ」「通知」の項目（全アプリ同じ並び・同じ文言） | — |

アプリにしかない部品（画面の隅の追加ボタン、横から出るドロワーなど）は `ui` に置かない。2 つ目のアプリで要ったら `ui` へ移す。

### 2.2 シートとダイアログの境目

**画面の短い辺と窓の幅がどちらも 600px 以上なら、シートをダイアログにする**（iPad・PC）。判定は `pwa-kit/dialog-layout` の 1 つだけで行い（`ui/dialog-layout` は非推奨）、`<html>` の class（`dialogs`）で CSS に伝える。アプリは自分で決めない。アプリのレイアウトの境目（サイドナビを出す幅など）とは別。

### 2.3 共通の約束

- **重なり**は `<dialog>`（`showModal()`）と `popover` の top layer で作る。`z-index` の取り合いをしない。top layer はあとから入れたものが上なので、トーストは出すたびに popover を出し直して、開いているモーダルより前にする。
- **フォーカス**: 開いたら中の最初の欄（欄がなければ 2.4 の決まりのボタン）に移す。閉じたら開いたボタンに戻す。
- **読み上げ**: アイコンだけのボタンは `aria-label`。トーストは常に置いた `role="status"` の要素に同じ文言を入れる。
- **押せる大きさ**: タッチでは 44px 以上。
- **hover はマウスのときだけ**（`@media (hover: hover)`）。タッチで押したあとに色が残らないように。押している間は `:active`。

部品の状態:

| 状態 | 見た目 | 振る舞い |
|---|---|---|
| hover | 地を `--accent`（`primary` は `filter: brightness(1.1)`）。地の無いボタン（アプリが `background: none` にしたもの）には付かない | マウスのときだけ |
| 押している間 | 地を `--bg-selected`（`primary` は `filter: brightness(0.9)`） | — |
| フォーカス | 輪（1.6） | `:focus-visible` だけ |
| 選んでいる | 地を `--bg-selected`、または印に `--primary` | — |
| 無効 | 部品ごと `opacity: 0.5`（`primary` の上の文字も同じ割合で薄くなる） | 押せない（`disabled`）。押せない理由が分かりにくいときは、近くに文で書く |
| 送信中 | ボタンの文言を「〜中…」にして無効にする | 二重に送らない |
| エラーのある Field | 線と文を `--destructive`、欄の下（補足の下）に理由の文 | `aria-invalid`、文は `aria-describedby`（`Field` に `error` を渡すと付く） |

`ui/base.css` が持つもの: `body` の文字（`--font-sans`・`--text-base`・`--leading-body`）、`touch-action: manipulation`（`html`・`body`・`a`・`button`。ダブルタップの拡大を止める）、`-webkit-tap-highlight-color: transparent`、フォーカスの輪（詳細度 0 なのでアプリの指定が勝つ。入力欄は `outline-offset: 0`）、スクロールバーの色、読み上げだけに残す `.ui-visually-hidden`。`box-sizing` と `prefers-reduced-motion` は持たない（アプリ・部品の側で決める）。`components.css` は、`width: 100%` にする入力欄だけ `box-sizing: border-box` にする。

### 2.4 ダイアログ・シートの構成と文言

| | Dialog | Sheet |
|---|---|---|
| 上 | 見出し（`--text-lg`） | 左に ✕、見出し、右に任意の操作 1 つ（⋯ など）。上の帯は流れない（sticky） |
| 中 | 本文・欄 | 本文・欄（ここだけ流れる） |
| 下 | 右寄せの横並び: キャンセルの側（「やめる」「続ける」）→ 主の操作（右端） | 主の操作のボタンを下に固定（やめるボタンは置かない。✕ で閉じる） |
| 最初のフォーカス | 欄があれば最初の欄。`danger` の確認ではキャンセルの側（押し間違いで消さない） | 最初の欄 |

部品が守ること: `DialogActions` は子を渡した順に右寄せの横並びにする（キャンセルの側 → その他 → 主の操作を右端に渡す）。`useConfirm` は `danger` の確認で最初のフォーカスをキャンセルの側に、それ以外では主の操作に置く。

文言:

| 文言 | 使うところ |
|---|---|
| やめる | 何もせずにダイアログを閉じる（キャンセルの側） |
| 続ける | 破棄の確認で、破棄せずに編集へ戻る（キャンセルの側） |
| 閉じる | 変えるもののない画面を閉じる。アイコンの ✕ にするときは `aria-label="閉じる"` |
| 〜する（削除する・保存する・購読する） | 主の操作。何が起きるかの動詞 |
| 〜中… | 送信中の主の操作 |
| **取り消す** | **したことを取り消す（トーストの操作）だけ**。「やめる」の意味では使わない |
| 再読み込み | 新しい版の知らせ |

### 2.5 アイコン

- 色は `currentColor`（テーマとボタンの状態に追従する）。SVG を CSS の `mask` で塗る（`--glyph` に SVG の URL を入れる）か、`fill`/`stroke` に `currentColor` を使う。
- 大きさは 20px（ボタンの中）を基本にし、小さな印は 16px、タブバーは 24px。線の太さは 2（20px のとき）。
- アイコンだけのボタンは押せる大きさ（2.3）を満たし、`aria-label` を付ける。
- 書き方は `<span class="ui-ico ui-ico-名前" aria-hidden="true"></span>`。土台の `.ui-ico` は 20px・`currentColor`・`mask: var(--glyph)`。大きさを変えるときは `width`・`height` を上書きする。
- `ui` が持つアイコンは、部品が使う `ui-ico-close`・`ui-ico-check`・`ui-ico-bell`・`ui-ico-bell-off`・`ui-ico-alert`・`ui-ico-more`・`ui-ico-search`（24 の枠・線 2.5 前後の SVG）。`SheetClose`・`Toast` の ✕、`ThemeSettings` の選んだ印、`NotifySettings` の状態、検索欄の虫眼鏡は、これを描く。
- アプリのアイコンは、同じ土台（`.ui-ico`）の上で、アプリの class（`ui-` を付けない名前）に `--glyph` を書く。

### 2.6 共通のロジック

見た目のない共通の処理。**下の表で「非推奨」と書いたモジュールは `pwa-kit` に移した。** アプリは `pwa-kit/<名前>` から読む（`ui` の同じ名前のものは v1.0.0 で消す）。中身と使い方の決まりは pwa-kit の DESIGN.md にある。アプリはコピーせず、ここか `pwa-kit` から読む。

| モジュール | export | 中身 |
|---|---|---|
| `theme`（**非推奨。`pwa-kit/theme`・`pwa-kit/use-theme`**） | `ui/theme`: 型・`MODES`・`LIGHT_THEMES`・`DARK_THEMES`・`DEFAULT_THEME_PREFS`・`DARK_QUERY`・`themeKey(app)`・`resolveTheme`・`loadThemePrefs(app, storage)`・`saveThemePrefs(app, storage, prefs)`・`themeBootScript(app)`。`ui/use-theme`: `useTheme(app, storage)`・`ThemeState` | 表示とテーマの選択・保存・`data-theme` の付け替え・`<meta name="theme-color">`。描画の前に `data-theme` を付ける `index.html` の小さなスクリプトも、同じ規則で `ui` が出す。`themeBootScript(app)` をアプリのビルドで `<head>` に差し込む |
| `update-check` / `version`（**非推奨。`pwa-kit/update-check`・`pwa-kit/version`**） | `ui/version`: `VERSION_PATH`・`buildIdOf`・`hasNewVersion`。`ui/update-check`: `useUpdateCheck(buildId, notify)` | 新しい版の配信を見つけて、トーストで再読み込みを勧める（4 章） |
| `register-sw` / `sw-message`（**非推奨。`pwa-kit/register-sw`・`pwa-kit/sw-message`**） | `ui/register-sw`: `registerServiceWorker(url?)`・`listenNavigate(isAppPath, handler)`。`ui/sw-message`: `navigatePath(data, isAppPath)` | Service Worker の登録と、画面との知らせ |
| `sw`（**非推奨。`pwa-kit/sw`**） | `ui/sw`: `ClientLike`・`ClientsLike`・`openOrFocus(clients, path)`・`notificationPath(data, isAppPath)` | Service Worker の共通の部分（通知のタップで開く `openOrFocus`・`notificationPath`）。Push を受けたら必ず通知を出すのはアプリの push の処理で守る |
| `push`（**非推奨。`pwa-kit/push`・`pwa-kit/use-push`**） | `ui/push`: `PushStatus`・`PushEnv`・`pushStatus`・`SubscriptionLike`・`PushSubscribeRequest`・`subscribeRequest`・`sameKey`・`b64urlEncode`・`b64urlDecode`。`ui/use-push`: `PushApi`・`PushControl`・`usePush(api, notify)` | Web Push の購読・鍵の入れ替え。VAPID の公開鍵は引数で受け取る |
| `badge`（**非推奨。`pwa-kit/badge`**） | `ui/badge`: `BadgeApi`・`setBadge(nav, count)` | ホーム画面のアイコンのバッジを付ける・消す（数えるものはアプリ別） |
| `auth`（**非推奨。`pwa-kit/auth`**） | `ui/auth`: `RELOAD_INTERVAL_MS`・`ResponseHead`・`authExpired(res)`・`reloadOnce(app, storage, now, reload)` | ログイン切れの検出（`authExpired`）と、間を空けた読み込み直し（`reloadOnce`） |
| `pull`（**`ui/pull` は非推奨。`pwa-kit/pull`**。`ui/pull-refresh` は残る） | `ui/pull`: 判定の関数と定数（`PULL_TRIGGER`・`pullDistance`・`pullReady`・`pullAxis`・`isScrollContainer`・`refreshDone` など）。`ui/pull-refresh`: `PullRefresh`・`PullRefreshProps`・`DEFAULT_BLOCK`・`blocked(target, block?, scroller?)` | 下へ引く操作の判定と、PullRefresh の部品（2.1） |
| `dialog-layout`（**非推奨。`pwa-kit/dialog-layout`**） | `ui/dialog-layout`: `SHEET_MAX_PX`・`usesDialog`・`isDialogLayout`・`watchDialogLayout` | 2.2 の判定 |
| `toast` | `ui/toast-state`: `ToastAction`・`ToastState`・`Notify`・`dismissToast`・`toastKind`。`ui/toast`: その再 export と `useToastState()`・`Toast` | トーストの状態（文言・操作・sticky・id）と部品（2.1・3.4） |
| `modal-rules` / `popup-rules` | `ui/modal-rules`: `isBackdropClick`・`closesOnEscape`・`inSheetTop`・`isDismissSwipe`・`keyboardInset`・`blocksTouchScroll`・`isTextField`・`revealDelta` など。`ui/popup-rules`: `placePopup`・`popupMaxHeight`・`visibleView`・`pickStep`・`pressKind` など | シートを閉じる操作の判定・キーボードの分の高さと、Popup の位置（`ui/modal`・`ui/popup` が使う） |
| `menu-rules` | `ui/menu-rules`: `nextMenuIndex(key, current, count)`・`moveInMenu(e)`・`opensOnRelease(buttons)`・`afterRelease(win, run, defer?)` | メニューの ↑↓・Home・End の移動と、右クリックでボタンを押したままなら離してから開く判定（`ui/menu` が使う） |
| `settings-text`（**非推奨。`pwa-kit/settings-text`**） | `ui/settings-text`: `PushIconName`・`PushTextOptions`・`PUSH_STATES`・`pushStateText(status, { appName, onDetail })` | 通知の状態の見出し・説明・アイコンの名前（4 章。`NotifySettings` が使う） |
| `storage`（**非推奨。`pwa-kit/storage`**） | `ui/storage`: `StorageLike`・`appKey(app, key)` | 端末に覚えるキーの決まり（`<アプリ名>.<キー>`。アプリ名は英小文字・数字・`-`）と `StorageLike`。読み書きは各モジュール（`theme`・`auth`）が行う |
| `pwa`（**非推奨。`pwa-kit/pwa`**） | `ui/pwa`: `isStandalone()`・`isIos()` | ホーム画面から開いているか・iOS か |

アプリが渡すもの（アプリごとに違うので `ui` は持たない）:

- アプリ名（`theme`・`use-theme`・`auth`・`storage` のキー）
- パスの検査 `isAppPath`（`listenNavigate`・`navigatePath`・`notificationPath`。アプリの画面のパスだけを通す）
- ビルドの ID（`useUpdateCheck`）
- API の呼び出し（`usePush` の `PushApi`）
- PullRefresh の `media`（アプリの 1 列のレイアウトのメディアクエリ）

---

## 3. 操作の文法

### 3.1 閉じる

- ✕・背景を押す・Esc・シートの上部を下へスワイプは、**どれも同じ「閉じる要求」**。
- Esc は**内側から 1 つずつ**閉じる（ポップアップ → 開いた行 → シート）。
- メニューは、項目を選ぶと閉じる（閉じてから項目の操作を行う。確認のダイアログやシートを、メニューを出したまま開かない）。外側を押す・Esc でも閉じ、開いたボタンにフォーカスが戻る（ボタンから開いたとき）。
- 入力を自動で残せるもの（下書き）は、確認なしに閉じて残す。残せないものは、**変えた項目があるときだけ**「変更を破棄しますか？」（「破棄する」`danger`／「続ける」）を出す。

### 3.2 キー

| キー | 意味 |
|---|---|
| Enter | 1 行の入力欄で決定。メニュー・候補では選んでいるものを決める |
| Space | メニューの項目・ボタン・スイッチを押す |
| ⌘ Enter（Ctrl Enter） | 複数行の入力の中でも、その画面の主の操作 |
| Esc | 閉じる（3.1） |
| ↑ ↓ | メニュー・候補・選択の一覧の中で移る |
| Tab / Shift+Tab | 候補の中では選ぶだけ（決めるのは Enter） |
| Home / End | メニュー・候補の先頭・末尾 |

アプリ全体のショートカット（1 文字のキーなど）は今は作らない。作るときは、先にこの表に足す。

### 3.3 削除と取り消し

| 操作 | やり方 |
|---|---|
| **一覧から消える、または一度に複数を変える操作**で、取り消せるもの（タスクを終える・まとめて既読・消す） | **すぐ実行し、トーストに「取り消す」を出す**。確認は出さない |
| その場で元に戻せる切り替え（星・あとで読む・既読の 1 件） | すぐ実行し、トーストも出さない（もう一度押せば戻る） |
| 戻せない削除（外部のサービスから消す、ほかのものが連鎖して消える） | **ConfirmDialog**。題は「〜を削除しますか？」、本文に何が消えて何が残るか、ボタンは「やめる」と「削除する」（`danger`）。最初のフォーカスは「やめる」 |
| `window.confirm()` | 使わない |

今の各アプリの削除は、ほとんどが「確認してから戻せない削除」。取り消せる削除に変えるにはサーバー側の作りが要るので、アプリごとに別の Issue で行う。

### 3.4 トースト

- 出す場所・見た目は共通。**一度に 1 つ**（新しいものが古いものに替わる。sticky も替わる。新しい版の知らせは、次に前面に戻ったときにまた出る）。
- 消えるまで `--toast-duration`（5 秒）、操作があれば `--toast-duration-action`（10 秒）。マウスを載せている間とフォーカスのある間は止まる。
- 操作のないトーストには、閉じるアイコンのボタン（✕、`aria-label="閉じる"`）を付ける。
- **sticky**（時間で消えない）は、押すまで意味があるものだけ（新しい版の再読み込み、ほかの端末との食い違いで手元の文を渡すものなど）。
- 失敗の文言は「〜できませんでした」。画面を先に変えていたなら「〜できませんでした。元に戻しました」。

### 3.5 書き込みと失敗

- 先に画面を変えてから送る（楽観的な更新）。失敗したら画面を戻し、**トースト**で知らせる。
- **開いているダイアログ・シートから送ったもの**（追加・名前の変更など）の失敗は、トーストではなく**そのダイアログの中**に出す（入力を直してもう一度送れるように）。送っている間は主の操作を「〜中…」にする。
- 保存中・同期中の表示は出さない。うまくいったときは何も出さない（3.3 で取り消しがあるときだけトースト）。
- 自動で保存するもの（エディタなど）は保存ボタンを置かない。

### 3.6 スワイプと長押し

| ジェスチャー | 意味 |
|---|---|
| 左端から右へ | **戻る**（iOS に任せる）。戻る先のない最上位の画面だけ、そのアプリのナビゲーション（ドロワー）を開いてよい |
| 画面の中ほどを横へ | **1 件を見る画面で、同じ種類の隣へ送る**（前後の日・期間・記事）。左へで次、右へで前 |
| 一覧の行を横へ | 今は使わない（予約）。使うときは全アプリで同じ向き・同じ色の行の操作にし、この表に足す |
| シートの上部を下へ | 閉じる（3.1） |
| 下へ引く | 読み直す。ホーム画面のアプリで、1 列の形（スマホの幅）のときだけ |
| 長押し | 項目を動かせる一覧での並べ替えだけ。操作のメニューは ⋯ のボタンから出す |

縦のスクロール・下へ引く・並べ替え・横に流れる領域とは取り合わない（横と縦は、動いた量の比で決める）。

### 3.7 検索と絞り込み

| 種類 | 対象 | いつ探す | 条件を URL に持つか |
|---|---|---|---|
| **絞り込み** | 画面にある一覧（手元のデータ） | 入力のたびに | 持たなくてよい |
| **検索** | サーバーのデータ | 確定したとき（Enter・検索ボタン） | 持つ（戻る・読み込み直しで同じ結果を出す） |

- どちらも**最後の条件を端末に覚える**（ほかの画面から戻ったとき、開き直したときも残る）。
- 検索は、URL に条件があれば URL を使い（戻る・共有した URL）、無ければ端末に覚えた条件を使う。
- 欄は `<input type="search">`、`enterkeyhint="search"`、自動の補完と iOS の連絡先の候補を切る（検索欄（`.ui-search` と `ui/field` の `SEARCH_INPUT`））。
- 入口の場所はアプリ別。

### 3.8 設定

- 変えたら**すぐ反映して保存**する。保存ボタンは置かない。
- 項目が 2 つ以上なら、上の Tabs で 1 つずつ出し、開いている項目は URL（`/settings/<項目>`）に持つ。
- 共通の項目は同じ名前・同じ中身: **テーマ**（1.1）、**通知**（4 章）。並びは アプリ固有の項目 → テーマ → 通知。
- 端末ごとの設定は `localStorage` に `<アプリ名>.<キー>` で持つ（`pwa-kit/storage`。2.6）。

---

## 4. PWA の状態

| 状態 | 出し方 |
|---|---|
| **新しい版がある** | sticky のトースト「新しいバージョンがあります」と「再読み込み」。勝手に読み込み直さない（読んでいる位置が消えるため）。前面に戻るたびに確かめる |
| **ログインが切れた** | ページを読み込み直してログインに回す（続けて切れたときに繰り返さないよう、間を空ける） |
| **オフライン・つながらない** | 常に出す表示は作らない。書き込みが失敗したら 3.5 のとおり。手元に溜めて後で送るもの（送り待ち）は、溜まっているものをその場に `--muted-foreground` で出す |
| **同期中** | 出さない（3.5） |
| **ほかの端末と食い違った** | Banner。手元の内容を残したまま、「最新を読み込む」と「手元の内容で上書き」を置く。画面の上か、食い違った中身の上に出す（置き場所はアプリ）。使うかはアプリ別 |
| **ホーム画面への追加** | 案内のバナーは出さない（iOS には追加を促す API がない）。ホーム画面のアプリでしか使えない通知の設定の中だけで、見出し「ホーム画面への追加が必要です」、本文「iPhone では、Safari の共有メニューから「ホーム画面に追加」して、そのアイコンから開くと通知を使えます。」を出す |
| **通知** | 設定の「通知」で、この端末の購読の状態（非対応・許可されていない・受け取っていない・受け取っている・ホーム画面への追加が必要）と操作を出す |
| **バッジ** | ホーム画面のアイコンに件数を出す。数えるものはアプリ別 |

Service Worker は、共通の部分を `pwa-kit/sw` から読み（`ui/sw` は非推奨）、キャッシュする範囲はアプリで決める。

---

## 5. ずれを防ぐ

### 5.1 値の検査

`ui` の `check-tokens`（node だけで書いたスクリプト）を、アプリのテストから呼ぶ。呼び方は `ui` の README。

対象: アプリの `web/src` の `*.css` と、`*.tsx` の `style` 属性のうち値が文字列で書かれたもの（テンプレート文字列や式で計算する値は検査しない）。`ui` の CSS 自身も同じ規則で検査する。

| プロパティ | 書いてよい値 |
|---|---|
| 色（`color`・`background`・`border-color`・`fill`・`stroke`・`outline-color`・`box-shadow` と `text-shadow` の色など） | `var(--…)`、`currentColor`、`transparent`、`inherit`、中身が `var(--…)` だけの `color-mix()` |
| `font-size` | `var(--text-…)`、`inherit`、`1em`、`smaller` |
| `font-weight` | `400`・`600`・`700`、`normal`・`bold`、`inherit` |
| `padding`・`margin`・`gap`（と各辺） | `var(--…)`（`--space-*`・`--gutter`・アプリのレイアウトのトークン）、`0`、`auto`、それらと `env()` だけでできた `calc()`・`max()`・`min()` |
| `border-radius` | `var(--radius-…)`、`0`、`50%`、`inherit`、同心の角丸（1.5）の `calc(var(--radius-…) - var(--space-…))`・`calc(var(--radius-…) - 1px)` |
| `box-shadow` | `var(--shadow-…)`、`none`、`inset` の線（`inset 0 -1px 0 var(--border)` など。色は var） |
| `transition`・`animation` の時間 | `var(--duration-…)`、`var(--toast-duration…)`。`@keyframes` の繰り返しの周期（`infinite` のもの） |

いつでも許すもの:

- **カスタムプロパティの定義そのもの**（`--primary: #0f6e6e` のように、`--` で始まる宣言の値）。アプリの主の色とドメインの色はここに書く（1.8）。
- `border` の太さの `1px`・`2px`、`outline` の `2px`。
- `url("data:…")` の中（アイコンの SVG の `black` など。`mask` で使うので色ではない）と、`mask` のグラデーションの `#000`。
- 大きさ（`width`・`height`・`min-*`・`max-*`・`flex-basis` など）と位置（`top`・`left`・`inset` など）は検査しない（1.10）。

やむを得ない行は、その行の末尾に `/* ui-allow: <理由> */` を書く（理由のないものは失敗にする）。

### 5.2 見た目の比較（VRT）

Home のリポジトリの Playwright で撮り、main と作業ブランチを比べる。

- テーマ: 標準ライト・標準ダーク・latte・mocha
- 幅: 390px・1280px
- 対象: `ui` の部品の見本（`ui` に作る。全部品を全テーマで並べる）と、各アプリの主な画面

UI を変えたらこれで確かめる。

### 5.3 新しい部品と、この文書の更新

- 新しい部品は、まず `ui` から探す。無ければ「`ui` に足すか、アプリ固有か」を理由付きで決めてから作る（2 つ目のアプリで要ったら `ui` へ移す）。
- 操作の文法（3 章）を足す・変えるときは、先にこの文書を直す。
- トークンの名前を変える・消すのは破壊的な変更（`ui` の版の上げ方は README）。

---

## 6. アプリでの使い方

- `package.json` で `ui` をタグで固定して読む（`github:za29ra/ui#v<版>`）。
- `web/src/styles.css` の先頭で `ui/tokens.css`・`ui/base.css`・`ui/components.css` の順に読み、そのあとにアプリの主の色・ドメインの色（1.8）・レイアウトを書く。`components.css` はすべて詳細度 0 なので、アプリの規則が必ず勝つ。文脈で使う規則の多いアプリの class（シートの `.sheet` など）は残し、`ui-` の class を足して、重なる宣言だけを消してよい。
- ロジックは `ui/<モジュール>` から読む。見た目を持たない PWA の処理（2.6 で非推奨と書いたもの）は `pwa-kit/<モジュール>` から読む。純粋な関数（`modal-rules`・`popup-rules`・`menu-rules`・`toast-state` など）と、フック・部品（`toast`・`pull-refresh`・`modal`・`popup`・`sheet-frame`・`confirm`・`settings`・`menu`・`field`・`banner`）はファイルが別なので、アプリの `node --test` は純粋な関数だけを読める。
- 部品はアプリの class を `class` で受けて、`ui-` の class の後ろに足す。部品のアイコンは `ui-ico-*`（2.5）。
- アプリの `CLAUDE.md` は、**`node_modules/ui/DESIGN.md`**（固定した版と同じ文書）を参照し、「このアプリの例外」（ドメインの色・段階にない大きさ・レイアウトの境目・使わない部品とその理由）を書く。
