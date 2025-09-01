# Resonabank 投資ゲーム 引き継ぎドキュメント

## 1. プロジェクト概要

### 1.1 プロジェクトについて
Resonabank投資ゲームは、投資初心者が安全に投資を学習できるシミュレーションゲームです。ゲーミフィケーション要素を取り入れ、楽しみながら金融リテラシーを向上させることを目的としています。

### 1.2 主要な特徴
- **仮想通貨での安全な投資体験**
- **リアルタイムの市場データを活用**
- **学習コンテンツ・チュートリアル機能**
- **レベルシステム・アチーブメント機能**
- **ランキング・コミュニティ機能**

## 2. ドキュメント構成

### 2.1 作成済みドキュメント一覧

| ドキュメント名 | ファイルパス | 目的 |
|--------------|-------------|------|
| プロジェクト概要 | `README.md` | プロジェクトの全体像・セットアップ方法 |
| 要件定義書 | `docs/requirements.md` | 機能要件・非機能要件の詳細 |
| 機能仕様書 | `docs/functional-specification.md` | 各機能の詳細仕様・API仕様 |
| 技術仕様書 | `docs/technical-specification.md` | アーキテクチャ・技術選定・実装方針 |
| データベース設計書 | `docs/database-design.md` | テーブル設計・ER図・インデックス設計 |
| モック画面仕様書 | `docs/mock-screens.md` | UI/UX設計・画面仕様・コンポーネント設計 |
| 開発計画書 | `docs/development-plan.md` | 開発スケジュール・タスク・リスク管理 |
| 引き継ぎガイド | `docs/handover-guide.md` | 本文書 |

### 2.2 ドキュメントの読み方

**初めて参加する開発者の推奨読書順序:**

1. **README.md** - プロジェクト全体理解
2. **requirements.md** - 要件・制約の理解
3. **technical-specification.md** - 技術方針の理解
4. **database-design.md** - データ構造の理解
5. **functional-specification.md** - 機能詳細の理解
6. **mock-screens.md** - UI/UX設計の理解
7. **development-plan.md** - 開発タスクの確認

## 3. 技術スタック詳細

### 3.1 フロントエンド
```json
{
  "framework": "Next.js 14",
  "language": "TypeScript",
  "styling": "Tailwind CSS",
  "ui_components": "shadcn/ui",
  "state_management": "Zustand",
  "forms": "React Hook Form + Zod",
  "charts": "Chart.js / Recharts",
  "testing": "Jest + React Testing Library"
}
```

### 3.2 バックエンド
```json
{
  "framework": "Express.js",
  "language": "TypeScript", 
  "database": "PostgreSQL",
  "orm": "Prisma",
  "cache": "Redis",
  "auth": "JWT",
  "validation": "Joi",
  "testing": "Jest + Supertest"
}
```

### 3.3 インフラ・DevOps
```json
{
  "containerization": "Docker",
  "orchestration": "Docker Compose",
  "ci_cd": "GitHub Actions",
  "cloud": "AWS / Azure",
  "monitoring": "Prometheus + Grafana",
  "logging": "Winston + ELK Stack"
}
```

## 4. 開発環境構築手順

### 4.1 必要なツール
- Node.js v18以上
- Docker & Docker Compose
- PostgreSQL 14
- Redis 6
- Git

### 4.2 初期セットアップ

```bash
# 1. リポジトリクローン
git clone <repository-url>
cd resonabank_game

# 2. 依存関係インストール
npm install

# 3. 環境変数設定
cp .env.example .env
# .envファイルを適切に編集

# 4. Dockerコンテナ起動
docker-compose up -d

# 5. データベースセットアップ
npx prisma migrate dev
npx prisma db seed

# 6. 開発サーバー起動
npm run dev
```

### 4.3 環境変数設定例

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/resonabank_game"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_ACCESS_SECRET="your-access-secret"
JWT_REFRESH_SECRET="your-refresh-secret"

# External APIs
YAHOO_FINANCE_API_KEY="your-api-key"
ALPHA_VANTAGE_API_KEY="your-api-key"
```

## 5. アーキテクチャ概要

### 5.1 システム構成図

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Next.js)     │◄──►│   (Express)     │◄──►│   (PostgreSQL)  │
│   Port: 3000    │    │   Port: 3001    │    │   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │              ┌─────────────────┐              │
         │              │   Redis Cache   │              │
         └──────────────►│   Port: 6379    │◄─────────────┘
                        └─────────────────┘
```

### 5.2 ディレクトリ構成

```
resonabank_game/
├── README.md                   # プロジェクト概要
├── package.json               # 依存関係管理
├── docker-compose.yml         # 開発環境構成
├── .env.example              # 環境変数テンプレート
├── docs/                     # ドキュメント類
│   ├── requirements.md
│   ├── functional-specification.md
│   ├── technical-specification.md
│   ├── database-design.md
│   ├── mock-screens.md
│   ├── development-plan.md
│   └── handover-guide.md
├── frontend/                 # Next.jsアプリケーション
│   ├── src/
│   │   ├── app/             # App Router
│   │   ├── components/      # Reactコンポーネント
│   │   ├── hooks/          # カスタムフック
│   │   ├── stores/         # Zustand状態管理
│   │   ├── lib/            # ユーティリティ
│   │   └── types/          # TypeScript型定義
│   ├── public/             # 静的ファイル
│   └── tests/              # テストファイル
├── backend/                  # Express.jsアプリケーション
│   ├── src/
│   │   ├── controllers/    # APIコントローラー
│   │   ├── services/       # ビジネスロジック
│   │   ├── repositories/   # データアクセス層
│   │   ├── middleware/     # ミドルウェア
│   │   ├── routes/         # ルーティング
│   │   ├── utils/          # ユーティリティ
│   │   └── types/          # TypeScript型定義
│   ├── prisma/             # Prismaスキーマ
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── tests/              # テストファイル
└── deployment/               # デプロイ設定
    ├── docker/
    ├── kubernetes/
    └── scripts/
```

## 6. 重要な設計決定・注意事項

### 6.1 データベース設計の注意点

**UUIDの使用**
- 全てのテーブルで主キーにUUIDを使用
- スケーラビリティとセキュリティを考慮した設計

**パーティショニング**
```sql
-- 大容量テーブルは月別パーティション
CREATE TABLE asset_prices_y2025m01 PARTITION OF asset_prices
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
```

**インデックス戦略**
- 複合インデックスを効果的に活用
- パフォーマンスクリティカルなクエリに最適化

### 6.2 API設計方針

**RESTful API**
```
GET    /api/users/profile     # プロフィール取得
PUT    /api/users/profile     # プロフィール更新
POST   /api/orders            # 注文作成
GET    /api/portfolio         # ポートフォリオ取得
```

**エラーハンドリング**
```json
{
  "error": {
    "code": "INSUFFICIENT_FUNDS",
    "message": "取引に必要な資金が不足しています",
    "details": {
      "required": 100000,
      "available": 50000
    }
  }
}
```

### 6.3 セキュリティ考慮事項

**認証・認可**
- JWT Access Token (15分) + Refresh Token (7日)
- ロールベースアクセス制御の実装

**入力値検証**
- フロントエンド：Zod
- バックエンド：Joi
- SQLインジェクション対策：Prisma ORM使用

## 7. 外部API連携

### 7.1 市場データAPI

**Yahoo Finance API**
```javascript
// 例：株価取得
const response = await axios.get(
  `https://query1.finance.yahoo.com/v8/finance/chart/7203.T`
);
```

**Alpha Vantage API**
```javascript
// 例：ヒストリカルデータ取得
const response = await axios.get(
  `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=AAPL&apikey=${API_KEY}`
);
```

### 7.2 API制限・注意点
- Yahoo Finance: レート制限あり（1秒間に5リクエスト）
- Alpha Vantage: 無料版は1日500リクエストまで
- フォールバック機構の実装が必要

## 8. テスト戦略

### 8.1 テストピラミッド

```
        E2E Tests (少)
       ┌─────────────┐
      │   Playwright  │
     └───────────────┘
    
    Integration Tests (中)
   ┌─────────────────────┐
  │   Jest + Supertest   │
 └─────────────────────────┘

Unit Tests (多)
┌─────────────────────────────┐
│ Jest + React Testing Library │
└─────────────────────────────┘
```

### 8.2 テスト実行コマンド

```bash
# 全テスト実行
npm run test

# 単体テスト
npm run test:unit

# 統合テスト  
npm run test:integration

# E2Eテスト
npm run test:e2e

# カバレッジレポート
npm run test:coverage
```

## 9. 開発フロー・規約

### 9.1 Git フロー

```
main ←── develop ←── feature/xxx
  │         │
  │         └── hotfix/xxx
  │
  └── release/x.x.x
```

**ブランチ命名規則**
- `feature/TASK-123-add-login-function`
- `bugfix/TASK-456-fix-calculation-error`
- `hotfix/critical-security-patch`

### 9.2 コミットメッセージ規約

```
type(scope): subject

body

footer
```

**例:**
```
feat(auth): add JWT token refresh mechanism

- Implement automatic token refresh
- Add refresh token rotation
- Handle token expiration gracefully

Closes #123
```

### 9.3 コードレビュー基準

**必須チェック項目**
- [ ] セキュリティ要件の確認
- [ ] パフォーマンスの確認
- [ ] テストコードの存在
- [ ] ドキュメント更新
- [ ] コーディング規約準拠

## 10. よくある問題・FAQ

### 10.1 開発環境の問題

**Q: Dockerコンテナが起動しない**
```bash
# ポート競合の確認
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis

# コンテナログの確認
docker-compose logs postgres
docker-compose logs redis
```

**Q: データベースマイグレーションエラー**
```bash
# マイグレーション状態確認
npx prisma migrate status

# マイグレーションリセット
npx prisma migrate reset

# 手動でマイグレーション実行
npx prisma db push
```

### 10.2 本番環境の問題

**Q: API レスポンスが遅い**
- データベースクエリの確認（EXPLAIN ANALYZE）
- インデックスの確認
- Redis キャッシュの活用状況確認

**Q: メモリ使用量が高い**
- Node.js のヒープサイズ確認
- メモリリークの調査
- 接続プール設定の見直し

## 11. 連絡先・サポート

### 11.1 技術的な質問
- **Slack**: #resonabank-dev チャンネル
- **メール**: dev-team@resonabank.com
- **Issue**: GitHub Issues を活用

### 11.2 設計・要件に関する質問
- **プロジェクトマネージャー**: pm@resonabank.com
- **アーキテクト**: architect@resonabank.com

### 11.3 リソース・リンク

**ドキュメント**
- [技術Wiki](https://wiki.resonabank.com/tech)
- [API仕様書](https://api-docs.resonabank.com)
- [設計レビュー資料](https://drive.google.com/folder/design-reviews)

**ツール・環境**
- [開発環境](https://dev.resonabank.com)
- [ステージング環境](https://staging.resonabank.com)
- [監視ダッシュボード](https://monitoring.resonabank.com)

## 12. 今後の拡張予定

### 12.1 追加機能候補
- **SNS機能**: ユーザー同士のフォロー・コメント機能
- **AIアドバイザー**: 投資アドバイスのAI機能
- **モバイルアプリ**: React Native / Flutter でのアプリ化
- **多言語対応**: 英語・中国語対応

### 12.2 技術的改善
- **マイクロサービス化**: 機能別サービス分割
- **GraphQL対応**: より柔軟なAPI設計
- **リアルタイム機能強化**: WebSocket の本格活用

---

**文書作成日**: 2025-08-26  
**最終更新日**: 2025-08-26  
**作成者**: システム設計チーム  
**承認者**: プロジェクトマネージャー

このドキュメントは開発の進捗に応じて随時更新してください。質問や不明点があれば、遠慮なく開発チームにお問い合わせください。