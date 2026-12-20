# 開発の引き継ぎ

わくわくタイピングの、コードを読むだけでは分かりにくいことをまとめます。遊びかたは [README.md](README.md) にあります。

- 公開: `main` に push → `.github/workflows/deploy.yml` がテストとビルドをして GitHub Pages へ
- 技術: Vite 6 / React 19 / TypeScript（strict）/ Vitest / lucide-react / 素の CSS

## どこに何があるか

| 場所 | 中身 |
|---|---|
| `src/data/levels.ts` | 8 エリア・56 ステージと言葉。エリアの id（`lv1-home` など）は保存データの鍵なので変えない |
| `src/data/adventure.ts` | 敵 32 体と特徴（かたい・すばやい・かくれんぼ）、仲間 8 体のスキル |
| `src/engine/battle.ts` | 戦闘。React に依存しないクラスで、`press()` と `tick()` が出来事の配列を返す |
| `src/engine/keyStats.ts` | キーごとの成績と花の 6 段階。段階は下がらず、しばらく打たないと「のどがかわく」 |
| `src/engine/trainer.ts` | 練習の出題（水やり・苦手・60 秒） |
| `src/engine/starfall.ts` | 流れ星 |
| `src/engine/romaji.ts`, `keyNormalizer.ts` | ローマ字の判定と、iPad の Safari・日本語入力への対策 |
| `src/services/storage.ts` | 保存データ v2 と、旧 v1 からの移行 |
| `src/offline/sw.js` | 通信がないときに開けるようにする Service Worker |
| `src/hooks/useGame.ts` | 画面から使う状態。変わるたびに localStorage へ保存する |

## 学習の決めごと

順番と目安は、小学校で使われている教材に合わせた（出典は README の「学習の順番」）。

- **習い終わっていないキーや文字を、お題に出さない。** `levels.test.ts` が、キーは中だん → 上だん → 下だん、文字は 1 文字ずつのステージのあとで言葉、の順を確かめている。
- ステージの種類は `kind` の 4 つ。`letters` は「1 文字ずつ（はじめの 6 割）→ 2 文字の組み合わせ」で、言葉は出さない。
- 合格の正確さ（`PASS_ACCURACY`）に届かないとクリアにならず、次が開かない。速さでは止めない。
- ステージを増やすと番号がずれる。そのステージより先をクリアしていれば開くので（`isStageUnlocked`）、前にクリアしたステージが閉じることはない。

## 遊びの決めごと

- **ゲームオーバーはない。** ハートが 0 になると仲間が助けてくれる。
- **敵の攻撃の間隔は、その子がいま打っている速さから決まる**（`Battle.resetAttack`）。全ステージを模擬の子で通した目安は、めやすの速さで反撃 1〜9 回・被弾 2 回以下、めやすの 6 割でミス 2 割の子で反撃 3〜9 回・被弾 5 回以下。数値を変えたら `battle.test.ts` の「カウンターの チャンスが くる」を確かめる。
- 武器はメダルの数で手に入る。コインは使うものではなく、称号を決めるがんばりの目安。

## 安全のための決めごと

サーバーもログインもない、ファイルを配るだけのサイトにしてある。守る秘密を持たないことが、いちばんの守りになる。

- **外と通信しない。** ビルドした `index.html` に CSP を入れ（`vite.config.ts` の `contentSecurityPolicy()`）、自分のサイト以外のプログラム・画像・通信をブラウザに断らせる。外のサービスを使うなら、この指定をゆるめることになるので、必要かどうかから考える。
- `dangerouslySetInnerHTML` や `innerHTML` を使わない。名前などは React がただの文字として出す。
- URL から受け取るのは `?stage=` だけで、実在するステージの id でなければ無視する。
- パスワード・API キー・個人の情報を、コードにも保存データにも入れない。このリポジトリはだれでも読める。
- 開発サーバーは `localhost` だけに開く。`--host` を付けると、同じ Wi-Fi の全員に見える。
- 部品を足したり更新したりしたら `npm audit` を見る。

## オフライン

- `src/offline/sw.js` がひな形。ビルドのとき `vite.config.ts` の `offline()` がファイルの一覧と版の番号を書きこみ、`dist/sw.js` にする。開発サーバーでは動かない。
- 新しい版は、開いている画面を全部閉じてから入れ替わる。遊んでいる途中で古いファイルが消えないようにするため。通信があるときは、`index.html` は先に新しいものを取りに行く。
- `https://` か `localhost` でしか動かない。`http://` で開いた iPad では、オフラインは試せない。
- 自動テストで確かめるときは、Playwright の WebKit を `launchPersistentContext` で起動しない。Cache Storage への保存が常に空になる（ふつうの `launch()` なら動く）。

## 気をつけること

- 見出しの書体（`src/assets/fonts/`）は使う文字だけに切り出してある。見出しやボタンに新しい漢字を足したら作り直す。切り出しにない漢字は別の書体で出る。
- 画面の文は、言葉の間に空白を入れて書く。`word-break: keep-all` で空白のところだけ折り返している。
- 画面は動かない作りにしてある（`base.css` の `body` と `src/services/holdStill.ts`）。スクロールするわくを増やしたら、そのわくに `touch-action: pan-y` を書く。書かないと、iPad でそこだけ拡大できてしまうか、逆にスクロールできなくなる。
