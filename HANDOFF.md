# 引き継ぎドキュメント（HANDOFF）

このリポジトリは、小学生（初心者）向けの iPad 完全対応タイピングゲーム **「わくわくタイピング 〜 ぼうけん記 〜」** です。
次のフェーズとして **「お手伝いポイント」「釣りすごろく」とのアカウント・ポイント連携** を実装するための引き継ぎ資料です。

---

## 1. プロジェクト概要・リンク

- **ローカルパス**: `/Users/shigenoburyuto/dev/github/game/typing_game`
- **GitHub**: `https://github.com/lutelute/typing_game`（Public / `main` ブランチ）
- **公開URL（GitHub Pages）**: `https://lutelute.github.io/typing_game/`
- **自動デプロイ**: `.github/workflows/deploy.yml`（`main` push で `npm ci` → `npm test` → `npm run build` → GitHub Pages 公開）
- **技術スタック**: Vite 6 / React 19 / TypeScript (strict) / Vitest / lucide-react / 純CSS

### コマンド
```bash
npm run dev    # ローカル起動 (--host 付き。iPadからLAN経由でアクセス可)
npm test       # Vitest ユニットテスト（現在 5ファイル / 24テスト全合格）
npm run build  # tsc -b && vite build
```

---

## 2. 現在の実装状況（完了済み）

### 学習設計（「文字より先に、指と場所」）
- **全8段階カリキュラム**（`src/data/levels.ts`）
  - **Lv.1** `lv1-home`: ゆびのおうち（ホームポジション `F J D K S L A`）※`inputMode: 'direct'`
  - **Lv.2** `lv1-rows`: ゆびジャンプ（ホームから上・下・横 `FG JH FR JU DE KI LO JN JM FT JY DC`）※`inputMode: 'direct'`
  - **Lv.3** `lv1-vowels`: あ・い・う・え・お（ローマ字入門）
  - **Lv.4** `lv2-short-words`: はじめての2〜3文字単語
  - **Lv.5** `lv3-animals-food`: 濁音・半濁音・長音・撥音
  - **Lv.6** `lv4-small-kana`: 促音（っ）・拗音（ゃゅょ）
  - **Lv.7** `lv5-otetsudai`: おてつだいミッション（短い文）
  - **Lv.8** `lv6-master`: マスターチャレンジ（長文・つりすごろく＆おてつだいワード含む）
- **指・場所ファーストUI**:
  - `src/data/keyboard.ts`: 全キーに担当指・行・ホーム起点 (`homeAnchor`)・移動方向 (`moveDir`, `moveLabel`) を定義
  - `src/components/HandGuide.tsx`: 左右10本指SVGイラスト＋ホームからの移動方向ガイド
  - `src/components/VirtualKeyboard.tsx`: 白ベースの清潔な3Dキーボード。次に打つキーがオレンジ発光し、移動が必要なキーでは出発点のホームキーにドット＆枠を表示

### ローマ字＆iPadOS入力対策
- `src/engine/romaji.ts`: 訓令式・ヘボン式ガイド切替可能（入力は両方＋`っ`重ね打ち/`ltu`/`xtu`・`ん`単体`n`/`nn`・拗音分割すべて受理）
- `src/engine/keyNormalizer.ts`: iPadOS Safari × 外付けキーボード対策済み
  - Space/Enter/Tab/矢印での誤スクロール＆ボタン誤爆防止（`capture: true` + プレイ中ボタン `tabIndex={-1}` + `blur()`）
  - 長音/スマートダッシュ（`ー`/`－`/`–`/`—` → `'-'`）、全角英字、Space揺れ、IME ON（`Process`/`Unidentified`）の `e.code` フォールバック
  - `e.repeat` 無視（長押し連続ミス防止）、`-webkit-touch-callout: none`

### ゲーム性・ビジュアル・サウンド
- `src/components/GameArt.tsx`: 統一テイストのオリジナルSVGアート（勇者＋4種の装備武器、モンスター/ボス/おとも全種、宝箱）
- `src/components/AdventureMap.tsx` & `src/components/HomeScreen.tsx`: 8エリアのS字絵本ワールドマップ＋右しゅつげきカードの2ペイン構成（`ぼうけん` / `なかま・きろく` の2タブ）
- `src/components/PlayScreen.tsx`: リアルタイム1キー着弾＆HP減少、敵攻撃チャージ＆カウンターブレイク、コンボによるフィーバータイム、全8体のおとも固有スキル（`src/data/adventure.ts`）、ほし数で解放される4種の勇者ぶき（`src/data/weapons.ts`）
- `src/engine/sound.ts`: Web Audio API シンセ効果音。正解キー音は音階変化なしの一定ピッチで **「タイピング音（カチッ）」／「射撃音（ピシュッ！）」** をプレイ中ワンタップ切替可能

---

## 3. アカウント＆ポイント連携の既存基盤（ここから拡張する）

現在、将来の外部連携を前提に以下の型・サービス・UIがすでに分離実装されています。

| ファイル | 役割 |
|---|---|
| `src/types/account.ts` | `PlayerAccount`, `ExternalProviderType` (`'local' \| 'otetsudai' \| 'tsuri-sugoroku' \| 'custom'`), `ExternalLinkConfig`, `PointLedgerEntry`, `IncomingLinkPayload`, `OutgoingPointsPayload` |
| `src/services/storage.ts` | `localStorage` (`wakuwaku_typing_app_v1`) 永続化、複数アカウント管理、`applyIncomingExternalLink()`, `recordSessionToAccount()`（クリアごとに `totalPoints` / `pendingSyncPoints` / `pointHistory` を更新） |
| `src/services/accountBridge.ts` | 外部アプリ連携アダプター。URLパラメータ引き継ぎ（`parseIncomingLinkFromSearch`）、標準ポイントペイロード出力（`buildOutgoingPointsPayload`）、戻りURL生成（`buildReturnUrlWithPoints`）、`postMessage` 通知、`markAccountPointsSynced()` |
| `src/components/AccountModal.tsx` | きょうだい複数アカウント切替・新規作成UI |
| `src/components/SettingsModal.tsx` | 「アカウント・ポイントれんけい」タブUI（プロバイダ選択・外部ID/URL・未同期ポイント履歴） |

### 現在のURL起動パラメータ仕様
- 外部アカウント引き継ぎ: `/?provider=otetsudai&userId=<id>&name=<表示名>&returnUrl=<戻りURL>`（`provider=tsuri-sugoroku` も対応）
- 特定ステージ直起動: `/?stage=lv1-home`（Lv.1〜Lv.8の任意ステージID）

---

## 4. 次のタスク（Claude への引き継ぎ事項）

1. **連携先アプリの仕様確認**
   - ユーザーの「お手伝いポイント」アプリおよび「釣りすごろく」アプリのリポジトリ／データストア（Firebase / Supabase / API / 共通認証など）を確認する。
2. **アカウント・ポイントの本連携実装**
   - `src/services/accountBridge.ts` と `src/services/storage.ts` を軸に、お手伝いポイント・釣りすごろくの実際のアカウント認証・ポイント加算処理へ接続する。
   - 重要：**タイピングゲーム内の武器解放は「獲得ほし数」ベースにしてあり、おてつだいポイントは消費しない設計**なので、外部アプリ側のポイント残高と整合しやすい。
   - 重複加算を防ぐため、`PointLedgerEntry.id`（冪等キー）と `synced` フラグを活用して安全に同期する。
3. **実機フィードバック反映（必要時）**
   - お子さんが Lv.1〜Lv.2 でキーボードの場所練習をした感想をもとに、問題数・難易度・表示を調整する。
   - 変更後は `npm test && npm run build` を通し、`main` へ push すれば GitHub Pages に自動反映される。
