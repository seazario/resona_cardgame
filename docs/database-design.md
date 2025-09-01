# Resonabank 投資ゲーム データベース設計書

## 1. 概要

### 1.1 データベース仕様
- **DBMS**: PostgreSQL 14.x
- **文字コード**: UTF-8
- **タイムゾーン**: UTC
- **接続プール**: 最大20接続、最小5接続

### 1.2 設計方針
- 第3正規形を基本とし、パフォーマンス重視箇所は部分的に非正規化
- UUIDを主キーとして使用し、スケーラビリティを確保
- 監査証跡のためcreated_at, updated_atを全テーブルに追加
- 論理削除を基本とし、重要データの物理削除は避ける

## 2. ER図（概要）

```
[users] 1----* [user_profiles]
   |
   |1
   |
   |*
[user_portfolios] *----1 [assets]
   |
   |1
   |
   |*
[portfolio_histories]

[users] 1----* [orders] *----1 [assets]
   |
   |1
   |
   |*
[transactions] *----1 [assets]

[assets] 1----* [asset_prices]
   |
   |1
   |
   |*
[market_events]

[users] 1----* [user_achievements]
   |
   |1
   |
   |*
[learning_progress]
```

## 3. テーブル詳細設計

### 3.1 ユーザー関連テーブル

#### 3.1.1 users（ユーザーマスター）
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(50) UNIQUE NOT NULL,
    age_group VARCHAR(20) NOT NULL CHECK (age_group IN ('10s', '20s', '30s', '40s', '50s_plus')),
    investment_experience VARCHAR(20) NOT NULL CHECK (investment_experience IN ('none', 'beginner', 'intermediate', 'advanced')),
    initial_balance DECIMAL(15,2) DEFAULT 1000000.00,
    current_balance DECIMAL(15,2) DEFAULT 1000000.00,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    email_verification_token VARCHAR(255),
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP WITH TIME ZONE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE UNIQUE INDEX idx_users_nickname ON users(nickname);
CREATE INDEX idx_users_email_verification_token ON users(email_verification_token);
CREATE INDEX idx_users_password_reset_token ON users(password_reset_token);
```

#### 3.1.2 user_profiles（ユーザープロフィール）
```sql
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    avatar_url VARCHAR(500),
    bio TEXT,
    level INTEGER DEFAULT 1 CHECK (level >= 1 AND level <= 100),
    experience_points INTEGER DEFAULT 0 CHECK (experience_points >= 0),
    total_trades INTEGER DEFAULT 0,
    consecutive_login_days INTEGER DEFAULT 0,
    max_consecutive_login_days INTEGER DEFAULT 0,
    preferred_language VARCHAR(10) DEFAULT 'ja',
    timezone VARCHAR(50) DEFAULT 'Asia/Tokyo',
    notification_settings JSONB DEFAULT '{"email": true, "push": true, "marketing": false}',
    privacy_settings JSONB DEFAULT '{"profile_public": true, "portfolio_public": false}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE UNIQUE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_user_profiles_level ON user_profiles(level);
```

#### 3.1.3 user_sessions（ユーザーセッション）
```sql
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) NOT NULL,
    device_info JSONB,
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_refresh_token ON user_sessions(refresh_token);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);
```

### 3.2 資産・投資商品関連テーブル

#### 3.2.1 assets（投資商品マスター）
```sql
CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    symbol VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    asset_type VARCHAR(50) NOT NULL CHECK (asset_type IN ('stock', 'bond', 'fund', 'etf', 'crypto', 'commodity')),
    exchange VARCHAR(50),
    country VARCHAR(10) DEFAULT 'JP',
    currency VARCHAR(3) DEFAULT 'JPY',
    sector VARCHAR(100),
    industry VARCHAR(100),
    market_cap_category VARCHAR(20) CHECK (market_cap_category IN ('large', 'medium', 'small', 'micro')),
    description TEXT,
    risk_level INTEGER CHECK (risk_level >= 1 AND risk_level <= 5),
    minimum_trade_unit INTEGER DEFAULT 1,
    trading_hours JSONB DEFAULT '{"start": "09:00", "end": "15:00", "timezone": "Asia/Tokyo"}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE UNIQUE INDEX idx_assets_symbol ON assets(symbol);
CREATE INDEX idx_assets_asset_type ON assets(asset_type);
CREATE INDEX idx_assets_exchange ON assets(exchange);
CREATE INDEX idx_assets_country ON assets(country);
CREATE INDEX idx_assets_sector ON assets(sector);
CREATE INDEX idx_assets_is_active ON assets(is_active);
```

#### 3.2.2 asset_prices（価格データ）
```sql
CREATE TABLE asset_prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    price DECIMAL(15,4) NOT NULL,
    open_price DECIMAL(15,4),
    high_price DECIMAL(15,4),
    low_price DECIMAL(15,4),
    close_price DECIMAL(15,4),
    volume BIGINT,
    market_cap DECIMAL(20,2),
    change_amount DECIMAL(15,4),
    change_percentage DECIMAL(8,4),
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    data_source VARCHAR(50) DEFAULT 'yahoo_finance',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- パーティショニング（月別）
CREATE TABLE asset_prices_y2025m01 PARTITION OF asset_prices
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

CREATE TABLE asset_prices_y2025m02 PARTITION OF asset_prices
FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');

-- インデックス
CREATE INDEX idx_asset_prices_asset_timestamp ON asset_prices(asset_id, timestamp DESC);
CREATE INDEX idx_asset_prices_timestamp ON asset_prices(timestamp);
CREATE INDEX idx_asset_prices_asset_id ON asset_prices(asset_id);
```

#### 3.2.3 market_events（市場イベント）
```sql
CREATE TABLE market_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('earnings', 'dividend', 'split', 'merger', 'economic', 'political')),
    impact_level VARCHAR(20) CHECK (impact_level IN ('low', 'medium', 'high')),
    affected_assets UUID[] DEFAULT '{}',
    price_impact JSONB, -- {"direction": "up/down", "magnitude": 0.05}
    event_date TIMESTAMP WITH TIME ZONE NOT NULL,
    is_processed BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_market_events_event_date ON market_events(event_date);
CREATE INDEX idx_market_events_event_type ON market_events(event_type);
CREATE INDEX idx_market_events_is_processed ON market_events(is_processed);
CREATE INDEX idx_market_events_affected_assets ON market_events USING GIN(affected_assets);
```

### 3.3 取引関連テーブル

#### 3.3.1 orders（注文）
```sql
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    order_type VARCHAR(20) NOT NULL CHECK (order_type IN ('market', 'limit', 'stop', 'stop_limit')),
    side VARCHAR(4) NOT NULL CHECK (side IN ('buy', 'sell')),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price DECIMAL(15,4), -- null for market orders
    stop_price DECIMAL(15,4), -- for stop orders
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'filled', 'partial', 'cancelled', 'rejected')),
    filled_quantity INTEGER DEFAULT 0,
    average_fill_price DECIMAL(15,4),
    total_amount DECIMAL(15,2),
    commission DECIMAL(15,2) DEFAULT 0,
    reason TEXT, -- for rejected orders
    expires_at TIMESTAMP WITH TIME ZONE,
    filled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_asset_id ON orders(asset_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_user_created ON orders(user_id, created_at DESC);
CREATE INDEX idx_orders_status_created ON orders(status, created_at);
```

#### 3.3.2 transactions（約定・取引履歴）
```sql
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('buy', 'sell', 'dividend', 'bonus', 'fee')),
    quantity INTEGER NOT NULL,
    price DECIMAL(15,4) NOT NULL,
    total_amount DECIMAL(15,2) NOT NULL,
    commission DECIMAL(15,2) DEFAULT 0,
    tax DECIMAL(15,2) DEFAULT 0,
    net_amount DECIMAL(15,2) NOT NULL, -- total_amount - commission - tax
    balance_before DECIMAL(15,2) NOT NULL,
    balance_after DECIMAL(15,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_asset_id ON transactions(asset_id);
CREATE INDEX idx_transactions_order_id ON transactions(order_id);
CREATE INDEX idx_transactions_user_created ON transactions(user_id, created_at DESC);
CREATE INDEX idx_transactions_type_created ON transactions(transaction_type, created_at);
```

### 3.4 ポートフォリオ関連テーブル

#### 3.4.1 user_portfolios（保有資産）
```sql
CREATE TABLE user_portfolios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity >= 0),
    average_cost DECIMAL(15,4) NOT NULL,
    total_cost DECIMAL(15,2) NOT NULL,
    unrealized_gain_loss DECIMAL(15,2) DEFAULT 0,
    unrealized_gain_loss_percentage DECIMAL(8,4) DEFAULT 0,
    last_updated_price DECIMAL(15,4),
    last_price_update TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, asset_id)
);

-- インデックス
CREATE UNIQUE INDEX idx_user_portfolios_user_asset ON user_portfolios(user_id, asset_id);
CREATE INDEX idx_user_portfolios_user_id ON user_portfolios(user_id);
CREATE INDEX idx_user_portfolios_asset_id ON user_portfolios(asset_id);
```

#### 3.4.2 portfolio_histories（ポートフォリオ履歴）
```sql
CREATE TABLE portfolio_histories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_value DECIMAL(15,2) NOT NULL,
    cash_balance DECIMAL(15,2) NOT NULL,
    invested_amount DECIMAL(15,2) NOT NULL,
    total_gain_loss DECIMAL(15,2) NOT NULL,
    total_gain_loss_percentage DECIMAL(8,4) NOT NULL,
    asset_allocation JSONB, -- {"stocks": 0.6, "bonds": 0.3, "cash": 0.1}
    top_holdings JSONB, -- [{"symbol": "7203", "value": 100000, "percentage": 0.1}]
    risk_metrics JSONB, -- {"volatility": 0.15, "sharpe_ratio": 1.2, "max_drawdown": 0.05}
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- パーティショニング（月別）
CREATE TABLE portfolio_histories_y2025m01 PARTITION OF portfolio_histories
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

-- インデックス
CREATE INDEX idx_portfolio_histories_user_recorded ON portfolio_histories(user_id, recorded_at DESC);
CREATE INDEX idx_portfolio_histories_recorded_at ON portfolio_histories(recorded_at);
```

### 3.5 ゲーミフィケーション関連テーブル

#### 3.5.1 achievements（アチーブメントマスター）
```sql
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL CHECK (category IN ('trading', 'learning', 'social', 'milestone')),
    difficulty VARCHAR(20) CHECK (difficulty IN ('bronze', 'silver', 'gold', 'platinum')),
    conditions JSONB NOT NULL, -- {"type": "total_trades", "value": 100}
    rewards JSONB, -- {"exp": 500, "badge": "trader_bronze"}
    icon_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE UNIQUE INDEX idx_achievements_code ON achievements(code);
CREATE INDEX idx_achievements_category ON achievements(category);
CREATE INDEX idx_achievements_is_active ON achievements(is_active);
```

#### 3.5.2 user_achievements（ユーザーアチーブメント）
```sql
CREATE TABLE user_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    achieved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    progress JSONB, -- current progress towards achievement
    is_claimed BOOLEAN DEFAULT false,
    claimed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, achievement_id)
);

-- インデックス
CREATE UNIQUE INDEX idx_user_achievements_user_achievement ON user_achievements(user_id, achievement_id);
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_user_achievements_achieved_at ON user_achievements(achieved_at);
```

### 3.6 学習機能関連テーブル

#### 3.6.1 learning_contents（学習コンテンツ）
```sql
CREATE TABLE learning_contents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    content_type VARCHAR(50) NOT NULL CHECK (content_type IN ('tutorial', 'article', 'video', 'quiz', 'simulation')),
    category VARCHAR(50) NOT NULL,
    difficulty_level INTEGER CHECK (difficulty_level >= 1 AND difficulty_level <= 5),
    estimated_time INTEGER, -- minutes
    content JSONB NOT NULL,
    prerequisites UUID[], -- array of content IDs
    learning_objectives TEXT[],
    tags VARCHAR(50)[],
    is_published BOOLEAN DEFAULT false,
    publish_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_learning_contents_content_type ON learning_contents(content_type);
CREATE INDEX idx_learning_contents_category ON learning_contents(category);
CREATE INDEX idx_learning_contents_difficulty ON learning_contents(difficulty_level);
CREATE INDEX idx_learning_contents_is_published ON learning_contents(is_published);
CREATE INDEX idx_learning_contents_tags ON learning_contents USING GIN(tags);
```

#### 3.6.2 user_learning_progress（学習進捗）
```sql
CREATE TABLE user_learning_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content_id UUID NOT NULL REFERENCES learning_contents(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'skipped')),
    progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    time_spent INTEGER DEFAULT 0, -- minutes
    score INTEGER CHECK (score >= 0 AND score <= 100),
    attempts INTEGER DEFAULT 0,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, content_id)
);

-- インデックス
CREATE UNIQUE INDEX idx_user_learning_progress_user_content ON user_learning_progress(user_id, content_id);
CREATE INDEX idx_user_learning_progress_user_id ON user_learning_progress(user_id);
CREATE INDEX idx_user_learning_progress_status ON user_learning_progress(status);
```

### 3.7 システム管理テーブル

#### 3.7.1 system_settings（システム設定）
```sql
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE UNIQUE INDEX idx_system_settings_key ON system_settings(key);
CREATE INDEX idx_system_settings_is_public ON system_settings(is_public);
```

#### 3.7.2 audit_logs（監査ログ）
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- パーティショニング（月別）
CREATE TABLE audit_logs_y2025m01 PARTITION OF audit_logs
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

-- インデックス
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
```

## 4. ビュー定義

### 4.1 user_portfolio_summary（ユーザーポートフォリオサマリー）
```sql
CREATE VIEW user_portfolio_summary AS
SELECT 
    up.user_id,
    u.nickname,
    COUNT(up.asset_id) as total_assets,
    COALESCE(u.current_balance, 0) as cash_balance,
    COALESCE(SUM(up.quantity * ap.price), 0) as invested_value,
    COALESCE(u.current_balance + SUM(up.quantity * ap.price), u.initial_balance) as total_value,
    COALESCE(SUM(up.unrealized_gain_loss), 0) as total_unrealized_gain_loss,
    CASE 
        WHEN u.initial_balance > 0 THEN 
            ROUND(((COALESCE(u.current_balance + SUM(up.quantity * ap.price), u.initial_balance) - u.initial_balance) / u.initial_balance * 100)::numeric, 2)
        ELSE 0 
    END as total_return_percentage
FROM user_portfolios up
JOIN users u ON up.user_id = u.id
LEFT JOIN LATERAL (
    SELECT price 
    FROM asset_prices 
    WHERE asset_id = up.asset_id 
    ORDER BY timestamp DESC 
    LIMIT 1
) ap ON true
WHERE up.quantity > 0
GROUP BY up.user_id, u.nickname, u.current_balance, u.initial_balance;
```

### 4.2 asset_performance（資産パフォーマンス）
```sql
CREATE VIEW asset_performance AS
SELECT 
    a.id,
    a.symbol,
    a.name,
    current_price.price as current_price,
    prev_price.price as previous_price,
    ROUND(((current_price.price - prev_price.price) / prev_price.price * 100)::numeric, 2) as daily_change_percentage,
    current_price.volume,
    current_price.timestamp as last_updated
FROM assets a
LEFT JOIN LATERAL (
    SELECT price, volume, timestamp
    FROM asset_prices 
    WHERE asset_id = a.id 
    ORDER BY timestamp DESC 
    LIMIT 1
) current_price ON true
LEFT JOIN LATERAL (
    SELECT price
    FROM asset_prices 
    WHERE asset_id = a.id 
      AND timestamp < CURRENT_DATE
    ORDER BY timestamp DESC 
    LIMIT 1
) prev_price ON true
WHERE a.is_active = true;
```

## 5. 関数・ストアドプロシージャ

### 5.1 calculate_portfolio_metrics（ポートフォリオメトリクス計算）
```sql
CREATE OR REPLACE FUNCTION calculate_portfolio_metrics(p_user_id UUID)
RETURNS TABLE (
    total_value DECIMAL(15,2),
    cash_balance DECIMAL(15,2),
    invested_amount DECIMAL(15,2),
    total_gain_loss DECIMAL(15,2),
    total_return_percentage DECIMAL(8,4)
) AS $$
BEGIN
    RETURN QUERY
    WITH portfolio_data AS (
        SELECT 
            COALESCE(u.current_balance, 0) as cash,
            COALESCE(SUM(up.quantity * ap.price), 0) as invested,
            COALESCE(SUM(up.unrealized_gain_loss), 0) as unrealized_gl
        FROM users u
        LEFT JOIN user_portfolios up ON u.id = up.user_id AND up.quantity > 0
        LEFT JOIN LATERAL (
            SELECT price 
            FROM asset_prices 
            WHERE asset_id = up.asset_id 
            ORDER BY timestamp DESC 
            LIMIT 1
        ) ap ON true
        WHERE u.id = p_user_id
        GROUP BY u.id, u.current_balance, u.initial_balance
    )
    SELECT 
        pd.cash + pd.invested,
        pd.cash,
        pd.invested,
        pd.unrealized_gl,
        CASE 
            WHEN u.initial_balance > 0 THEN 
                ROUND(((pd.cash + pd.invested - u.initial_balance) / u.initial_balance * 100)::numeric, 4)
            ELSE 0 
        END
    FROM portfolio_data pd
    JOIN users u ON u.id = p_user_id;
END;
$$ LANGUAGE plpgsql;
```

### 5.2 update_user_portfolio（ポートフォリオ更新）
```sql
CREATE OR REPLACE FUNCTION update_user_portfolio(
    p_user_id UUID,
    p_asset_id UUID,
    p_quantity INTEGER,
    p_price DECIMAL(15,4),
    p_transaction_type VARCHAR(20)
)
RETURNS void AS $$
DECLARE
    v_current_quantity INTEGER := 0;
    v_current_avg_cost DECIMAL(15,4) := 0;
    v_new_quantity INTEGER;
    v_new_avg_cost DECIMAL(15,4);
    v_total_cost DECIMAL(15,2);
BEGIN
    -- Get current portfolio position
    SELECT quantity, average_cost 
    INTO v_current_quantity, v_current_avg_cost
    FROM user_portfolios 
    WHERE user_id = p_user_id AND asset_id = p_asset_id;
    
    IF NOT FOUND THEN
        v_current_quantity := 0;
        v_current_avg_cost := 0;
    END IF;
    
    -- Calculate new position
    IF p_transaction_type = 'buy' THEN
        v_new_quantity := v_current_quantity + p_quantity;
        IF v_new_quantity > 0 THEN
            v_new_avg_cost := ((v_current_quantity * v_current_avg_cost) + (p_quantity * p_price)) / v_new_quantity;
        END IF;
    ELSIF p_transaction_type = 'sell' THEN
        v_new_quantity := v_current_quantity - p_quantity;
        v_new_avg_cost := v_current_avg_cost; -- Keep same average cost
    END IF;
    
    v_total_cost := v_new_quantity * v_new_avg_cost;
    
    -- Update or insert portfolio record
    INSERT INTO user_portfolios (user_id, asset_id, quantity, average_cost, total_cost)
    VALUES (p_user_id, p_asset_id, v_new_quantity, v_new_avg_cost, v_total_cost)
    ON CONFLICT (user_id, asset_id)
    DO UPDATE SET
        quantity = v_new_quantity,
        average_cost = v_new_avg_cost,
        total_cost = v_total_cost,
        updated_at = NOW();
        
    -- Remove zero positions
    DELETE FROM user_portfolios 
    WHERE user_id = p_user_id AND asset_id = p_asset_id AND quantity = 0;
    
END;
$$ LANGUAGE plpgsql;
```

## 6. トリガー設定

### 6.1 updated_at自動更新トリガー
```sql
-- トリガー関数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 各テーブルにトリガー設定
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 6.2 監査ログトリガー
```sql
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (action, resource_type, resource_id, new_values)
        VALUES ('INSERT', TG_TABLE_NAME, NEW.id, to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (action, resource_type, resource_id, old_values, new_values)
        VALUES ('UPDATE', TG_TABLE_NAME, NEW.id, to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (action, resource_type, resource_id, old_values)
        VALUES ('DELETE', TG_TABLE_NAME, OLD.id, to_jsonb(OLD));
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 重要テーブルに監査トリガー設定
CREATE TRIGGER audit_users_trigger
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_orders_trigger
    AFTER INSERT OR UPDATE OR DELETE ON orders
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();
```

## 7. パフォーマンス最適化

### 7.1 パーティショニング戦略
- `asset_prices`: 月別パーティション
- `portfolio_histories`: 月別パーティション  
- `audit_logs`: 月別パーティション
- `transactions`: 年別パーティション（将来的）

### 7.2 インデックス最適化
- 複合インデックスを効果的に活用
- 部分インデックス（WHERE条件付き）の使用
- GINインデックス（JSONB、配列用）の活用

### 7.3 クエリ最適化
- EXPLAINを使用したクエリプラン確認
- 適切なJOIN順序の選択
- LIMITとOFFSETの効率的な使用

## 8. バックアップ・復旧戦略

### 8.1 バックアップ設定
```sql
-- 日次フルバックアップ
pg_dump -h localhost -U resonabank_user -d resonabank_game > backup_$(date +%Y%m%d).sql

-- 継続的アーカイブログ
archive_mode = on
archive_command = 'cp %p /path/to/archive/%f'
```

### 8.2 復旧手順
1. 最新のフルバックアップからリストア
2. アーカイブログを適用してポイントインタイム復旧
3. アプリケーションの接続確認

## 9. セキュリティ設定

### 9.1 ユーザー権限管理
```sql
-- 読み取り専用ユーザー
CREATE ROLE resonabank_readonly;
GRANT CONNECT ON DATABASE resonabank_game TO resonabank_readonly;
GRANT USAGE ON SCHEMA public TO resonabank_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO resonabank_readonly;

-- アプリケーションユーザー
CREATE ROLE resonabank_app;
GRANT CONNECT ON DATABASE resonabank_game TO resonabank_app;
GRANT USAGE ON SCHEMA public TO resonabank_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO resonabank_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO resonabank_app;
```

### 9.2 行レベルセキュリティ
```sql
-- ユーザーデータの分離
ALTER TABLE user_portfolios ENABLE ROW LEVEL SECURITY;
CREATE POLICY user_portfolio_policy ON user_portfolios
    FOR ALL TO resonabank_app
    USING (user_id = current_setting('app.current_user_id')::UUID);
```

---

文書バージョン: 1.0  
作成日: 2025-08-26  
承認者: データベース管理者