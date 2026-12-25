# kadai4

デジタル名刺（オンライン名刺システム）

## アプリの概要

React と TypeScript で作成した、プロフィールやスキル、SNSアカウントを表示するデジタル名刺アプリです。名刺はIDを使ったURL（`/cards/:id`）で表示できます。データの保存・取得にはSupabase、ホスティングにはFirebase Hostingを利用しています。

### 主な機能

- IDで名刺を検索し、名刺ページを表示
- 名前、自己紹介、好きな技術、SNS IDを登録
- React Routerによるトップ・登録・名刺ページ間の移動
- React Testing LibraryとVitestによるページ単位のテスト
- GitHub Actionsでのビルド・テスト・Firebase Hostingへのデプロイ
- GitHub Actions Cronによる期限切れ名刺データの削除

## 必要なもの

- Node.js 22
- npm
- Supabaseプロジェクト
- デプロイする場合はFirebaseプロジェクトへのアクセス権

## 開発環境のセットアップ

```sh
git clone <リポジトリURL>
cd kadai4
npm ci
cp .env.example .env.local
```

`.env.local`を開き、Supabaseの **Project URL** と **anon/public key** を設定します。

```dotenv
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

ブラウザーで使う値はビルド後のJavaScriptから見えるため、`SUPABASE_SERVICE_ROLE_KEY`などの秘密鍵を`VITE_`変数に設定しないでください。anon/public keyを使う場合も、データベースのRLS（Row Level Security）と権限設定が必要です。

### データベースの準備

新しいSupabaseプロジェクトでは、SQL Editorで次のSQLを順に実行します。

1. `supabase/schema.sql`（テーブル、読み取りポリシー、名刺登録関数、サンプルデータ）
2. `supabase/migrations/20261225_daily_card_cleanup.sql`（作成日時列と削除関数）

既存プロジェクトでは、適用状況を確認して必要なマイグレーションだけを実行してください。特に削除用SQLは本番データに影響するため、実行前に内容と対象プロジェクトを確認してください。

### 起動・テスト

```sh
npm run dev
```

ターミナルに表示されたローカルURLをブラウザーで開きます。品質確認には次のコマンドを使います。

```sh
npm test
npm run lint
npm run build
```

## 画面とURL

| URL | 内容 |
| --- | --- |
| `/` | ID検索、サンプル名刺へのリンク、新規登録へのリンク |
| `/cards/register` | 名刺の新規登録 |
| `/cards/:id` | URLのIDに対応する名刺表示 |

登録ではID・名前・自己紹介・技術が必須で、SNS IDは任意です。登録処理はSupabaseの`register_business_card`関数を呼び出します。

## データベースのテーブル

| テーブル | 役割 | 主な列 |
| --- | --- | --- |
| `users` | 名刺のプロフィール | `user_id`（主キー）、`name`、`description`、`github_id`、`qiita_id`、`x_id`、`created_at` |
| `skills` | 選択できる技術の一覧 | `id`（主キー）、`name` |
| `user_skill` | 名刺と技術の関連付け | `user_id`、`skill_id`、`created_at` |

`user_skill`は`users`と`skills`をつなぐ中間テーブルです。1人のユーザーが複数の技術を持てる設計にしています。ユーザー削除時に関連データも消えるよう、外部キーに`on delete cascade`を設定しています。

## デプロイ

Firebaseプロジェクトは`.firebaserc`で`kadai4-1225`に設定されています。Firebaseへのログインとプロジェクトへのアクセス権を用意したうえで、次を実行します。

```sh
make deploy
```

`make deploy`はビルド後、Firebase Hostingへデプロイします。GitHub Actionsでは、リポジトリの **Settings → Secrets and variables → Actions** に以下をRepository secretとして登録します。

- `VITE_SUPABASE_URL`: Supabase Project URL
- `VITE_SUPABASE_ANON_KEY`: Supabase anon/public key
- `FIREBASE_SERVICE_ACCOUNT_KADAI4_1225`: Firebaseデプロイ用サービスアカウントJSON
- `SUPABASE_URL`: バッチ用Supabase Project URL
- `SUPABASE_SERVICE_ROLE_KEY`: バッチ用秘密鍵

`SUPABASE_SERVICE_ROLE_KEY`は権限の強い秘密情報です。ブラウザー向けの環境変数やソースコードに含めないでください。GitHub Actionsで使う場合はGitHub Secretに登録し、ローカル実行時はシェルの環境変数として渡してください。

## MVP 7: 毎朝の名刺データ削除

このバッチは、当日の日本時間 0:00 より前に作成された名刺と技術の関連データを削除します。GitHub Actions は日本時間 6:00（UTC 21:00）に実行されます。`workflow_dispatch` から手動実行することもできます。

### Supabase の準備

1. Supabase SQL Editor で `supabase/migrations/20261225_daily_card_cleanup.sql` を実行します。
2. 既存レコードの `created_at` は、このSQLを実行した時刻になります。以前の実際の登録日時は復元できません。そのレコードは次の日本時間 0:00 の締め切りを過ぎた後、次回のバッチで削除対象になります。
3. `sample-id` も削除対象です。削除後はトップ画面のサンプル名刺リンクから名刺を表示できません。

新しいSupabaseプロジェクトを用意する場合は、先に `supabase/schema.sql` を実行してから上記のマイグレーションを実行してください。

### GitHub Actions の設定

リポジトリの **Settings → Secrets and variables → Actions** に、次のRepository secretを登録します。

- `SUPABASE_URL`: SupabaseプロジェクトのURL
- `SUPABASE_SERVICE_ROLE_KEY`: Supabaseのservice role secret key

service role keyはDBの書き込み権限を持つ秘密鍵です。`VITE_`変数やソースコードに入れず、GitHub Secretとしてのみ保管してください。

Actionsの **Daily card cleanup** を選び、**Run workflow** から手動実行できます。手動実行も本番DBの期限切れデータを削除するため、実行前に削除対象を確認してください。成功すると削除件数がActionsログに表示されます。

### ローカルで実行

`SUPABASE_URL` と `SUPABASE_SERVICE_ROLE_KEY` をシェルの環境変数に設定してから、次のコマンドを実行します。Node.js 22上で `ts-node` のESMローダーを使うため、`NODE_OPTIONS` も付けています。

```sh
NODE_OPTIONS='--loader=ts-node/esm' npx ts-node --esm ./batch/index.ts
```

実際のSupabaseに接続して実行すると、締め切りより前の名刺データが削除されます。安全に動作を確かめる単体テストは `npm test` で実行します。

## 振り返り記事

Qiita / Zennなどに投稿するための振り返り記事の原稿は [`docs/mvp8-retrospective.md`](docs/mvp8-retrospective.md) にあります。投稿先やアカウントを確認してから公開してください。
