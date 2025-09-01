# Resonabank 投資ゲーム

## プロジェクト概要

Resonabank投資ゲームは、中学生がお金の勉強を楽しくできるゲームです！仮想のお金を使って株式や投資信託などを売ったり買ったりして、お金の増やし方や投資について学べます。本当のお金は使わないので安心です。

## 目的

- お金に関する基本的な知識を身につける
- 投資の仕組みや株式会社について学ぶ  
- 将来のお金の計画の立て方を体験する
- 経済の動きやニュースに興味を持つ
- 数学の計算（割合、グラフなど）を実生活で活用する

## ターゲットユーザー

- **中学生（主要ターゲット）**
  - 社会科で株式会社について学習中の生徒
  - 数学で割合やグラフを学習中の生徒
  - 将来の進路（商業高校、経済学部など）を考えている生徒
- 中学生にお金の教育をしたい保護者・教師
- 金融教育に興味のある教育関係者

## 主要機能

### 基本機能
- かんたんユーザー登録（メールアドレス不要）
- 自分の投資成績を見る画面
- 仮想のお金で株を買ったり売ったり
- 会社の株価をリアルタイムで確認
- グラフで成績を確認

### ゲーム要素  
- レベルアップシステム（取引するとレベルが上がる！）
- バッジ・称号システム（「初心者投資家」「計算マスター」など）
- クラス内ランキング機能
- 分かりやすい学習コンテンツ
- アニメーション付きチュートリアル

### 投資商品（中学生にも分かりやすいもの）
- **日本の有名企業の株式**（トヨタ、任天堂、ソニーなど）
- **投資信託**（みんなでお金を出し合って投資する仕組み）
- **国債**（国にお金を貸してお利息をもらう）
- 将来的に仮想通貨も追加予定

## 技術スタック

### フロントエンド
- React.js / Next.js
- TypeScript
- Tailwind CSS
- Chart.js

### バックエンド
- Node.js / Express
- TypeScript
- PostgreSQL
- Redis

### インフラ・その他
- Docker
- AWS / Azure
- GitHub Actions
- Jest（テスト）

## ディレクトリ構成

```
resonabank_game/
├── README.md
├── docs/              # ドキュメント類
├── frontend/          # フロントエンドアプリ
├── backend/           # バックエンドAPI
├── database/          # データベース設計・マイグレーション
├── mock/              # モック画面・デザイン
└── deployment/        # デプロイ設定
```

## ドキュメント一覧

- [要件定義書](./docs/requirements.md)
- [機能仕様書](./docs/functional-specification.md)
- [技術仕様書](./docs/technical-specification.md)
- [データベース設計書](./docs/database-design.md)
- [モック画面仕様書](./docs/mock-screens.md)
- [学習コンテンツ仕様書](./docs/learning-content-specification.md)
- [カードゲーム仕様書](./docs/card-game-specification.md)
- [開発計画](./docs/development-plan.md)
- [引き継ぎドキュメント](./docs/handover-guide.md)

## 開発環境セットアップ

### 必要な環境
- Node.js (v18以上)
- PostgreSQL (v14以上)
- Redis (v6以上)
- Docker & Docker Compose

### セットアップ手順
```bash
# リポジトリクローン
git clone <repository-url>
cd resonabank_game

# 依存関係インストール
npm install

# 環境設定ファイル作成
cp .env.example .env

# データベースセットアップ
npm run db:setup

# 開発サーバー起動
npm run dev
```

## 貢献方法

1. イシューを確認し、担当するタスクを決定
2. フィーチャーブランチを作成
3. 機能実装・テスト実行
4. プルリクエスト作成
5. コードレビュー後マージ

## ライセンス

MIT License

## 連絡先

プロジェクトに関する質問や提案は、GitHubのIssueにて受け付けています。

---

最終更新日: 2025-08-26