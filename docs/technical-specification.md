# Resonabank 投資ゲーム 技術仕様書

## 1. システム概要

### 1.1 アーキテクチャ概要
本システムは、モダンなWebアプリケーションアーキテクチャを採用し、スケーラブルで保守性の高いシステムを構築します。

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Next.js)     │◄──►│   (Express)     │◄──►│   (PostgreSQL)  │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │              ┌─────────────────┐              │
         │              │   Redis Cache   │              │
         └──────────────►│                 │◄─────────────┘
                        └─────────────────┘
```

### 1.2 技術選定理由

| 技術 | 理由 |
|------|------|
| Next.js | SSR対応、高性能、React生態系 |
| Express | 軽量、拡張性、Node.jsエコシステム |
| PostgreSQL | ACID特性、JSON対応、高性能 |
| Redis | 高速キャッシュ、セッション管理 |
| TypeScript | 型安全性、開発効率向上 |

## 2. システム構成

### 2.1 全体構成図

```
[Internet] 
    │
    ▼
[CloudFlare CDN]
    │
    ▼
[Load Balancer]
    │
    ├─── [Frontend Server] ×2
    └─── [Backend API Server] ×3
             │
             ├─── [PostgreSQL Primary]
             │         │
             │         └─── [PostgreSQL Read Replica] ×2
             │
             ├─── [Redis Cluster] ×3
             │
             └─── [External APIs]
                   ├─── Yahoo Finance
                   ├─── Alpha Vantage
                   └─── CoinGecko
```

### 2.2 サーバー仕様

#### 2.2.1 本番環境
| サーバー種別 | CPU | Memory | Storage | 台数 |
|-------------|-----|--------|---------|------|
| Frontend | 2 core | 4GB | 50GB SSD | 2 |
| Backend API | 4 core | 8GB | 100GB SSD | 3 |
| Database | 8 core | 32GB | 500GB SSD | 1+2 |
| Cache | 2 core | 8GB | 50GB SSD | 3 |

#### 2.2.2 開発環境
- Docker Compose による単一マシン構成
- 最小リソース: CPU 4core, Memory 16GB

### 2.3 ネットワーク構成

```
┌─────────────────────────────────────────────────────────────────┐
│ DMZ Zone                                                        │
│  ┌─────────────────┐    ┌─────────────────┐                    │
│  │ Load Balancer   │    │ WAF             │                    │
│  │ (nginx)         │    │ (ModSecurity)   │                    │
│  └─────────────────┘    └─────────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│ Application Zone                                                │
│  ┌─────────────────┐    ┌─────────────────┐                    │
│  │ Frontend        │    │ Backend API     │                    │
│  │ (Next.js)       │    │ (Express)       │                    │
│  └─────────────────┘    └─────────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│ Data Zone                                                       │
│  ┌─────────────────┐    ┌─────────────────┐                    │
│  │ PostgreSQL      │    │ Redis           │                    │
│  │ Cluster         │    │ Cluster         │                    │
│  └─────────────────┘    └─────────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
```

## 3. フロントエンド設計

### 3.1 技術スタック
- **フレームワーク**: Next.js 14
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS
- **UI コンポーネント**: shadcn/ui
- **状態管理**: Zustand
- **フォーム**: React Hook Form
- **バリデーション**: Zod
- **チャート**: Chart.js / Recharts
- **テスト**: Jest + React Testing Library

### 3.2 ディレクトリ構成

```
frontend/
├── src/
│   ├── app/                    # App Router
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── dashboard/
│   │   ├── portfolio/
│   │   ├── trading/
│   │   └── learning/
│   ├── components/             # 共通コンポーネント
│   │   ├── ui/                #基本UIコンポーネント
│   │   ├── forms/             # フォームコンポーネント
│   │   ├── charts/            # チャートコンポーネント
│   │   └── layout/            # レイアウトコンポーネント
│   ├── hooks/                 # カスタムフック
│   ├── stores/                # Zustand stores
│   ├── lib/                   # ユーティリティ
│   ├── types/                 # 型定義
│   └── constants/             # 定数
├── public/
└── tests/
```

### 3.3 状態管理設計

```typescript
// stores/auth.ts
interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

// stores/portfolio.ts
interface PortfolioState {
  holdings: Holding[]
  totalValue: number
  cash: number
  isLoading: boolean
  fetchPortfolio: () => Promise<void>
}

// stores/trading.ts
interface TradingState {
  selectedAsset: Asset | null
  orderForm: OrderFormData
  orders: Order[]
  placeOrder: (order: OrderRequest) => Promise<void>
}
```

### 3.4 コンポーネント設計指針

1. **単一責任原則**: 1つのコンポーネントは1つの責任のみ
2. **Props の型安全性**: 全てのPropsにTypeScript型定義
3. **再利用性**: 汎用的なコンポーネントは `components/ui/` に配置
4. **アクセシビリティ**: WCAG 2.1 AA準拠
5. **パフォーマンス**: React.memo、useCallback、useMemo の適切な使用

### 3.5 レスポンシブデザイン

```css
/* Tailwind CSS breakpoints */
sm: '640px'   /* スマートフォン縦 */
md: '768px'   /* タブレット縦 */
lg: '1024px'  /* タブレット横・ノートPC */
xl: '1280px'  /* デスクトップ */
2xl: '1536px' /* 大型デスクトップ */
```

## 4. バックエンド設計

### 4.1 技術スタック
- **フレームワーク**: Express.js
- **言語**: TypeScript
- **ORM**: Prisma
- **認証**: JSON Web Token (JWT)
- **バリデーション**: Joi
- **ログ**: Winston
- **テスト**: Jest + Supertest
- **ドキュメント**: Swagger/OpenAPI

### 4.2 ディレクトリ構成

```
backend/
├── src/
│   ├── controllers/           # コントローラー
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── asset.controller.ts
│   │   ├── order.controller.ts
│   │   └── portfolio.controller.ts
│   ├── services/              # ビジネスロジック
│   │   ├── auth.service.ts
│   │   ├── trading.service.ts
│   │   ├── portfolio.service.ts
│   │   └── market-data.service.ts
│   ├── repositories/          # データアクセス層
│   │   ├── user.repository.ts
│   │   ├── asset.repository.ts
│   │   └── order.repository.ts
│   ├── middleware/            # ミドルウェア
│   │   ├── auth.middleware.ts
│   │   ├── validation.middleware.ts
│   │   └── rate-limit.middleware.ts
│   ├── routes/               # ルーティング
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   └── trading.routes.ts
│   ├── utils/                # ユーティリティ
│   ├── types/                # 型定義
│   └── config/               # 設定
├── prisma/
│   ├── schema.prisma
│   └── migrations/
└── tests/
```

### 4.3 API設計パターン

#### 4.3.1 レイヤー構造

```typescript
// Controller Layer
export class OrderController {
  async createOrder(req: Request, res: Response) {
    const result = await this.orderService.createOrder(req.body)
    res.json(result)
  }
}

// Service Layer (Business Logic)
export class OrderService {
  async createOrder(orderData: CreateOrderRequest): Promise<Order> {
    // バリデーション
    await this.validateOrder(orderData)
    
    // ビジネスロジック実行
    const order = await this.orderRepository.create(orderData)
    
    // 約定処理
    await this.executionService.processOrder(order)
    
    return order
  }
}

// Repository Layer (Data Access)
export class OrderRepository {
  async create(orderData: CreateOrderRequest): Promise<Order> {
    return prisma.order.create({ data: orderData })
  }
}
```

#### 4.3.2 エラーハンドリング

```typescript
// Custom Error Classes
export class AppError extends Error {
  public statusCode: number
  public isOperational: boolean

  constructor(message: string, statusCode: number) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400)
  }
}

// Global Error Handler
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.constructor.name,
        message: err.message
      }
    })
  }
  
  // Unexpected errors
  logger.error('Unexpected error:', err)
  return res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Something went wrong'
    }
  })
}
```

### 4.4 認証・認可システム

#### 4.4.1 JWT設計

```typescript
interface JWTPayload {
  userId: string
  email: string
  role: 'user' | 'admin'
  iat: number
  exp: number
}

// Token生成
export const generateTokens = (user: User) => {
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: '15m' }
  )
  
  const refreshToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  )
  
  return { accessToken, refreshToken }
}
```

#### 4.4.2 認証ミドルウェア

```typescript
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization)
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET) as JWTPayload
    
    req.user = await userRepository.findById(payload.userId)
    next()
  } catch (error) {
    return res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Invalid token' }
    })
  }
}
```

### 4.5 マルチプレイヤー・画面共有システム

#### 4.5.1 WebSocket設計（リアルタイム対戦用）

```typescript
// WebSocket接続管理（マルチプレイヤー対応）
export class GameWebSocketManager {
  private rooms: Map<string, GameRoom> = new Map()
  private playerConnections: Map<string, WebSocket> = new Map()
  
  // ルーム作成（ホストプレイヤー）
  createRoom(hostPlayerId: string, ws: WebSocket): string {
    const roomId = generateRoomId()
    const room = new GameRoom(roomId, hostPlayerId)
    
    this.rooms.set(roomId, room)
    this.playerConnections.set(hostPlayerId, ws)
    
    room.addPlayer(hostPlayerId)
    return roomId
  }
  
  // ルーム参加（最大4人まで）
  joinRoom(roomId: string, playerId: string, ws: WebSocket): boolean {
    const room = this.rooms.get(roomId)
    if (!room || room.players.length >= 4) return false
    
    room.addPlayer(playerId)
    this.playerConnections.set(playerId, ws)
    
    // 全プレイヤーに参加通知
    this.broadcastToRoom(roomId, {
      type: 'player_joined',
      playerId,
      playerCount: room.players.length
    })
    
    return true
  }
  
  // ゲーム状態の同期
  syncGameState(roomId: string, gameState: GameState) {
    this.broadcastToRoom(roomId, {
      type: 'game_state_update',
      state: gameState,
      timestamp: Date.now()
    })
  }
  
  // ターン管理
  processTurn(roomId: string, playerId: string, action: GameAction) {
    const room = this.rooms.get(roomId)
    if (!room || room.currentPlayer !== playerId) return
    
    // アクション処理
    room.processAction(action)
    
    // 次のプレイヤーへターン移行
    room.nextTurn()
    
    // 全プレイヤーに更新を通知
    this.syncGameState(roomId, room.getGameState())
  }
}

// ゲームルーム管理
export class GameRoom {
  public id: string
  public players: Player[] = []
  public currentPlayer: string
  public turnTimeLeft: number = 90 // 90秒制限
  public gameState: GameState
  
  constructor(id: string, hostId: string) {
    this.id = id
    this.currentPlayer = hostId
    this.gameState = new GameState()
  }
  
  addPlayer(playerId: string) {
    if (this.players.length < 4) {
      this.players.push(new Player(playerId))
    }
  }
  
  nextTurn() {
    const currentIndex = this.players.findIndex(p => p.id === this.currentPlayer)
    const nextIndex = (currentIndex + 1) % this.players.length
    this.currentPlayer = this.players[nextIndex].id
    this.turnTimeLeft = 90
  }
}
```

#### 4.5.2 画面共有システム（学校タブレット対応）

```typescript
// ポーリング&プッシュ方式による画面共有
export class ScreenSharingService {
  private screenStates: Map<string, ScreenState> = new Map()
  private updateIntervals: Map<string, NodeJS.Timeout> = new Map()
  
  // ホスト画面の状態を更新
  updateHostScreen(roomId: string, screenData: ScreenState) {
    this.screenStates.set(roomId, {
      ...screenData,
      timestamp: Date.now(),
      hostId: screenData.hostId
    })
    
    // 参加者に即座にプッシュ通知
    this.pushToParticipants(roomId, screenData)
  }
  
  // 参加者への画面データ配信（ポーリング対応）
  async getScreenState(roomId: string, lastTimestamp?: number): Promise<ScreenState | null> {
    const currentState = this.screenStates.get(roomId)
    
    if (!currentState) return null
    
    // ポーリング: 前回取得時刻より新しいデータのみ返す
    if (lastTimestamp && currentState.timestamp <= lastTimestamp) {
      return null
    }
    
    return currentState
  }
  
  // プッシュ通知（WebSocket接続中の場合）
  private pushToParticipants(roomId: string, screenData: ScreenState) {
    const room = this.gameWSManager.rooms.get(roomId)
    if (!room) return
    
    room.players.forEach(player => {
      if (player.id !== screenData.hostId) {
        const ws = this.gameWSManager.playerConnections.get(player.id)
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'screen_update',
            data: screenData
          }))
        }
      }
    })
  }
  
  // タブレット最適化: 解像度調整
  optimizeForTablet(screenData: ScreenState): ScreenState {
    return {
      ...screenData,
      resolution: {
        width: Math.min(screenData.resolution.width, 1024),
        height: Math.min(screenData.resolution.height, 768)
      },
      quality: 'medium' // バッテリー節約のため中画質
    }
  }
}

// 画面状態の型定義
interface ScreenState {
  hostId: string
  gameBoard: GameBoardData
  playerAssets: PlayerAssets[]
  currentTurn: string
  timeRemaining: number
  resolution: { width: number; height: number }
  quality: 'low' | 'medium' | 'high'
  timestamp: number
}
```

#### 4.5.3 QRコード参加システム

```typescript
// QRコード生成・管理
export class QRCodeService {
  // ルーム参加用QRコード生成
  generateRoomQR(roomId: string): string {
    const joinUrl = `${process.env.CLIENT_URL}/join/${roomId}`
    const qrCode = QRCode.toDataURL(joinUrl, {
      width: 256,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    })
    
    // QRコードの有効期限設定（10分）
    this.scheduleQRExpiration(roomId, 10 * 60 * 1000)
    
    return qrCode
  }
  
  // QRコードからルーム参加
  async joinByQR(roomId: string, playerId: string): Promise<JoinResult> {
    const room = this.gameWSManager.rooms.get(roomId)
    
    if (!room) {
      return { success: false, error: 'ROOM_NOT_FOUND' }
    }
    
    if (room.players.length >= 4) {
      return { success: false, error: 'ROOM_FULL' }
    }
    
    if (room.gameState.status === 'IN_PROGRESS') {
      return { success: false, error: 'GAME_IN_PROGRESS' }
    }
    
    return { success: true, roomId, playerCount: room.players.length + 1 }
  }
}
```

### 4.6 市場データ取得システム

#### 4.5.1 データプロバイダー統合

```typescript
// 抽象クラス
abstract class MarketDataProvider {
  abstract fetchStockPrice(symbol: string): Promise<StockPrice>
  abstract fetchHistoricalData(symbol: string, period: string): Promise<HistoricalData[]>
}

// Yahoo Finance実装
class YahooFinanceProvider extends MarketDataProvider {
  async fetchStockPrice(symbol: string): Promise<StockPrice> {
    const response = await axios.get(`https://query1.finance.yahoo.com/v8/finance/chart/${symbol}`)
    return this.parseStockPrice(response.data)
  }
}

// データ取得サービス
export class MarketDataService {
  private providers: MarketDataProvider[]
  
  constructor() {
    this.providers = [
      new YahooFinanceProvider(),
      new AlphaVantageProvider(),
      new CoinGeckoProvider()
    ]
  }
  
  async getStockPrice(symbol: string): Promise<StockPrice> {
    for (const provider of this.providers) {
      try {
        return await provider.fetchStockPrice(symbol)
      } catch (error) {
        logger.warn(`Provider ${provider.constructor.name} failed for ${symbol}`)
        continue
      }
    }
    throw new Error('All providers failed')
  }
}
```

#### 4.5.2 リアルタイム価格更新

```typescript
// WebSocket接続管理
export class PriceWebSocketManager {
  private clients: Map<string, WebSocket[]> = new Map()
  
  subscribe(symbol: string, ws: WebSocket) {
    if (!this.clients.has(symbol)) {
      this.clients.set(symbol, [])
    }
    this.clients.get(symbol)!.push(ws)
  }
  
  broadcast(symbol: string, priceData: StockPrice) {
    const clients = this.clients.get(symbol) || []
    clients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'price_update',
          symbol,
          data: priceData
        }))
      }
    })
  }
}

// 価格更新バッチジョブ
export class PriceUpdateJob {
  async execute() {
    const symbols = await this.assetRepository.getActiveSymbols()
    
    for (const symbol of symbols) {
      try {
        const price = await this.marketDataService.getStockPrice(symbol)
        
        // データベース更新
        await this.priceRepository.updatePrice(symbol, price)
        
        // WebSocket配信
        this.wsManager.broadcast(symbol, price)
        
        // Redis キャッシュ更新
        await this.redisClient.setex(`price:${symbol}`, 60, JSON.stringify(price))
        
      } catch (error) {
        logger.error(`Failed to update price for ${symbol}:`, error)
      }
    }
  }
}
```

## 5. データベース設計

### 5.1 論理設計概要
リレーショナルデータベース（PostgreSQL）を使用し、正規化を基本としつつ、パフォーマンスを考慮した非正規化も部分的に適用します。

### 5.2 主要テーブル設計

#### 5.2.1 ユーザー関連
```sql
-- users テーブル
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nickname VARCHAR(50) UNIQUE NOT NULL,
  age_group VARCHAR(20) NOT NULL,
  investment_experience VARCHAR(20) NOT NULL,
  initial_balance DECIMAL(15,2) DEFAULT 1000000.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- user_profiles テーブル
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  avatar_url VARCHAR(500),
  bio TEXT,
  level INTEGER DEFAULT 1,
  experience_points INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 5.2.2 資産・市場データ関連
```sql
-- assets テーブル
CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  asset_type VARCHAR(50) NOT NULL, -- 'stock', 'bond', 'fund', 'crypto'
  exchange VARCHAR(50),
  country VARCHAR(10) DEFAULT 'JP',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- asset_prices テーブル
CREATE TABLE asset_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
  price DECIMAL(15,4) NOT NULL,
  volume BIGINT,
  market_cap DECIMAL(20,2),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  INDEX idx_asset_timestamp (asset_id, timestamp DESC)
);
```

### 5.3 インデックス設計

```sql
-- パフォーマンス最適化用インデックス
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);
CREATE INDEX CONCURRENTLY idx_user_portfolios_user_id ON user_portfolios(user_id);
CREATE INDEX CONCURRENTLY idx_orders_user_id_created_at ON orders(user_id, created_at DESC);
CREATE INDEX CONCURRENTLY idx_transactions_user_id_created_at ON transactions(user_id, created_at DESC);
CREATE INDEX CONCURRENTLY idx_asset_prices_asset_timestamp ON asset_prices(asset_id, timestamp DESC);

-- 複合インデックス
CREATE INDEX CONCURRENTLY idx_orders_status_created_at ON orders(status, created_at);
CREATE INDEX CONCURRENTLY idx_portfolios_user_asset ON user_portfolios(user_id, asset_id);
```

### 4.7 リアルタイム資産追跡システム

```typescript
// プレイヤー資産のリアルタイム同期
export class AssetTrackingService {
  private playerAssets: Map<string, Map<string, PlayerAsset>> = new Map()
  
  // プレイヤーの資産更新
  updatePlayerAsset(roomId: string, playerId: string, assetUpdate: AssetUpdate) {
    let roomAssets = this.playerAssets.get(roomId)
    if (!roomAssets) {
      roomAssets = new Map()
      this.playerAssets.set(roomId, roomAssets)
    }
    
    const currentAsset = roomAssets.get(playerId) || new PlayerAsset(playerId)
    const updatedAsset = this.calculateAssetChange(currentAsset, assetUpdate)
    
    roomAssets.set(playerId, updatedAsset)
    
    // 全プレイヤーに資産状況を同期
    this.broadcastAssetUpdate(roomId, playerId, updatedAsset)
  }
  
  // 資産変動計算
  private calculateAssetChange(current: PlayerAsset, update: AssetUpdate): PlayerAsset {
    const newAsset = { ...current }
    
    switch (update.type) {
      case 'BUY_STOCK':
        newAsset.cash -= update.price * update.quantity
        newAsset.stocks.set(update.symbol, 
          (newAsset.stocks.get(update.symbol) || 0) + update.quantity)
        break
        
      case 'SELL_STOCK':
        newAsset.cash += update.price * update.quantity
        newAsset.stocks.set(update.symbol,
          (newAsset.stocks.get(update.symbol) || 0) - update.quantity)
        break
        
      case 'EVENT_EFFECT':
        // SDGsイベントカードによる影響
        newAsset.eventEffects.push({
          cardId: update.cardId,
          effect: update.effect,
          duration: update.duration
        })
        break
    }
    
    // 総資産価値を再計算
    newAsset.totalValue = this.calculateTotalValue(newAsset)
    
    return newAsset
  }
  
  // 全プレイヤーの資産状況を取得
  getRoomAssetSummary(roomId: string): RoomAssetSummary {
    const roomAssets = this.playerAssets.get(roomId) || new Map()
    const summary = new Map<string, AssetSummary>()
    
    roomAssets.forEach((asset, playerId) => {
      summary.set(playerId, {
        playerId,
        totalValue: asset.totalValue,
        cash: asset.cash,
        stockValue: this.calculateStockValue(asset.stocks),
        rank: 0 // 後で計算
      })
    })
    
    // ランキング計算
    const ranked = Array.from(summary.values())
      .sort((a, b) => b.totalValue - a.totalValue)
      .map((player, index) => ({ ...player, rank: index + 1 }))
    
    return { roomId, players: ranked, timestamp: Date.now() }
  }
}

// 型定義
interface PlayerAsset {
  playerId: string
  cash: number
  stocks: Map<string, number> // symbol -> quantity
  totalValue: number
  eventEffects: EventEffect[]
}

interface AssetUpdate {
  type: 'BUY_STOCK' | 'SELL_STOCK' | 'EVENT_EFFECT'
  symbol?: string
  quantity?: number
  price?: number
  cardId?: string
  effect?: any
  duration?: number
}
```

## 6. セキュリティ設計

### 6.1 認証セキュリティ
- **パスワード**: bcrypt（saltラウンド12）でハッシュ化
- **JWT**: Access Token（15分）+ Refresh Token（7日）
- **ログイン試行制限**: 5回失敗で10分間ロックアウト
- **セッション管理**: Redis でセッション状態管理

### 6.2 API セキュリティ
- **HTTPS強制**: 全通信TLS 1.2以上
- **CORS設定**: 学校ドメインのホワイトリスト化
- **レート制限**: 1分間に60リクエスト（学校環境考慮）
- **SQL インジェクション対策**: Prisma ORM使用
- **XSS対策**: CSP ヘッダー設定、入力値サニタイズ
- **WebSocket セキュリティ**: ルーム参加時の認証、不正接続の検出
- **QRコード セキュリティ**: 時間制限付きトークン、使い回し防止

### 6.3 データ保護
```typescript
// 個人情報暗号化
export class EncryptionService {
  private readonly algorithm = 'aes-256-gcm'
  private readonly secretKey = process.env.ENCRYPTION_KEY
  
  encrypt(text: string): string {
    const iv = crypto.randomBytes(16)
    const cipher = crypto.createCipher(this.algorithm, this.secretKey)
    cipher.setAAD(Buffer.from('additional-data'))
    
    let encrypted = cipher.update(text, 'utf8', 'hex')
    encrypted += cipher.final('hex')
    
    const authTag = cipher.getAuthTag()
    return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted
  }
}
```

## 7. パフォーマンス最適化

### 7.1 キャッシュ戦略

```typescript
// Redis キャッシュサービス
export class CacheService {
  private redis: Redis
  
  // 価格データキャッシュ（TTL: 1分）
  async cachePrice(symbol: string, price: StockPrice) {
    await this.redis.setex(`price:${symbol}`, 60, JSON.stringify(price))
  }
  
  // ユーザーポートフォリオキャッシュ（TTL: 5分）
  async cachePortfolio(userId: string, portfolio: Portfolio) {
    await this.redis.setex(`portfolio:${userId}`, 300, JSON.stringify(portfolio))
  }
  
  // ランキングデータキャッシュ（TTL: 1時間）
  async cacheRanking(type: string, data: RankingData[]) {
    await this.redis.setex(`ranking:${type}`, 3600, JSON.stringify(data))
  }
}
```

### 7.2 データベース最適化

```sql
-- 接続プール設定
-- 最大接続数: 20
-- 最小接続数: 5
-- 接続タイムアウト: 10秒

-- パーティショニング（大容量テーブル）
CREATE TABLE asset_prices_2025_01 PARTITION OF asset_prices
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

-- 定期メンテナンス
-- VACUUM ANALYZE の自動実行
-- 古いデータのアーカイブ（6ヶ月以上）
```

### 7.3 フロントエンド最適化

```typescript
// コード分割
const TradingPage = lazy(() => import('./pages/TradingPage'))
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'))

// 画像最適化
import Image from 'next/image'

// メモ化
const ExpensiveComponent = memo(({ data }) => {
  const processedData = useMemo(() => processData(data), [data])
  return <div>{processedData}</div>
})
```

## 8. 監視・ログ設計

### 8.1 アプリケーション監視

```typescript
// メトリクス収集
export class MetricsService {
  private prometheus = require('prom-client')
  
  private httpRequestDuration = new this.prometheus.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status']
  })
  
  recordHttpRequest(method: string, route: string, status: number, duration: number) {
    this.httpRequestDuration
      .labels(method, route, status.toString())
      .observe(duration)
  }
}

// ヘルスチェック
app.get('/health', async (req, res) => {
  const health = {
    timestamp: new Date().toISOString(),
    status: 'healthy',
    services: {
      database: await checkDatabaseHealth(),
      redis: await checkRedisHealth(),
      externalAPIs: await checkExternalAPIsHealth()
    }
  }
  
  res.json(health)
})
```

### 8.2 ログ設計

```typescript
// 構造化ログ
export const logger = winston.createLogger({
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'resonabank-api' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console()
  ]
})

// 取引ログ
logger.info('Order executed', {
  userId,
  orderId,
  symbol,
  quantity,
  price,
  side: 'buy',
  executionTime: Date.now()
})
```

## 9. 学校環境対応設計

### 9.1 ネットワーク制限対応

```typescript
// 学校のファイアウォール対応
export class NetworkOptimizer {
  // 接続確認とフォールバック
  async checkConnectivity(): Promise<ConnectionStatus> {
    try {
      // WebSocket接続を試行
      const wsResult = await this.testWebSocket()
      if (wsResult.success) {
        return { type: 'websocket', quality: 'high' }
      }
    } catch (error) {
      console.log('WebSocket blocked, trying polling')
    }
    
    try {
      // ポーリング接続を試行
      const pollingResult = await this.testPolling()
      if (pollingResult.success) {
        return { type: 'polling', quality: 'medium' }
      }
    } catch (error) {
      console.log('Polling failed, using basic mode')
    }
    
    return { type: 'basic', quality: 'low' }
  }
  
  // 学校プロキシ経由での接続最適化
  configureForSchoolNetwork() {
    // 低帯域幅対応
    this.enableDataCompression()
    this.reducePollFrequency(5000) // 5秒間隔
    this.limitImageQuality('medium')
    
    // タイムアウト設定を緩く
    this.setRequestTimeout(30000) // 30秒
  }
}
```

### 9.2 タブレット最適化

```typescript
// タブレット向けUI調整
export class TabletOptimizer {
  // タッチ操作最適化
  optimizeTouchInteraction() {
    // ボタンサイズを指に適したサイズに調整（最小44px）
    const buttons = document.querySelectorAll('.game-button')
    buttons.forEach(button => {
      button.style.minHeight = '44px'
      button.style.minWidth = '44px'
      button.style.margin = '8px'
    })
    
    // スワイプジェスチャー対応
    this.enableSwipeGestures()
  }
  
  // バッテリー節約モード
  enableBatterySaving() {
    // アニメーション軽量化
    this.reduceAnimations()
    
    // 画面更新頻度を下げる
    this.setRefreshRate(30) // 30fps
    
    // バックグラウンド処理を制限
    this.limitBackgroundTasks()
  }
  
  // 複数タブレット間の調整
  synchronizeMultipleTablets(roomId: string) {
    // 解像度統一
    const commonResolution = this.findCommonResolution()
    this.setDisplayResolution(commonResolution)
    
    // 表示速度調整（最も遅い端末に合わせる）
    const slowestDevice = this.detectSlowestDevice(roomId)
    this.adjustPerformanceLevel(slowestDevice)
  }
}
```

### 9.3 学校システム連携

```typescript
// 学校のLMS（学習管理システム）連携
export class SchoolSystemIntegration {
  // 学習記録の学校システム送信
  async sendLearningRecord(studentId: string, record: LearningRecord) {
    const schoolAPI = new SchoolLMSAPI()
    
    const standardizedRecord = {
      studentId,
      subject: '社会科・金融教育',
      activity: 'resonabank-investment-game',
      score: record.finalScore,
      timeSpent: record.totalTimeMinutes,
      completionRate: record.completionRate,
      skillsAcquired: record.skillsLearned,
      timestamp: new Date().toISOString()
    }
    
    return await schoolAPI.submitLearningRecord(standardizedRecord)
  }
  
  // クラス管理機能
  async createClassRoom(teacherId: string, studentIds: string[]): Promise<ClassRoom> {
    const classRoom = {
      id: generateClassRoomId(),
      teacherId,
      students: studentIds.map(id => ({ id, progress: 0 })),
      settings: {
        maxGameTime: 45, // 1コマ授業時間
        difficulty: 'beginner',
        allowedFeatures: ['basic_trading', 'learning_mode']
      },
      createdAt: new Date()
    }
    
    return await this.classRoomRepository.create(classRoom)
  }
}
```

## 10. デプロイ・CI/CD

### 10.1 Docker構成

```dockerfile
# Dockerfile (Backend)
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS runtime  
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

### 9.2 CI/CDパイプライン

```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]
    
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test
      - run: npm run build
      
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to production
        run: |
          docker build -t resonabank-api .
          docker push ${{ secrets.DOCKER_REGISTRY }}/resonabank-api:latest
```

---

文書バージョン: 1.0  
作成日: 2025-08-26  
承認者: シニアアーキテクト