# 🔧 実装メモ・技術詳細

## 📋 実装完了項目の詳細

### 🎨 テーブルゲーム風UI実装

#### カラーパレット
```css
/* 背景 */
background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);

/* カード・パネル */
background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3), 0 0 40px rgba(255, 255, 255, 0.1) inset;

/* アクションボタン */
- 株購入: linear-gradient(135deg, #10b981, #059669) // エメラルドグリーン
- 株売却: linear-gradient(135deg, #3b82f6, #1d4ed8) // ロイヤルブルー  
- カード: linear-gradient(135deg, #ff6b35, #f7931e) // オレンジ
- パス: linear-gradient(135deg, #6b7280, #4b5563) // グレー
```

### 🎭 アバターシステム

#### 実装構造
```javascript
// GameSetup.jsx
const availableAvatars = [
  '👨‍💼', '👩‍💼', '👨‍🎓', '👩‍🎓', 
  '🧑‍💻', '👩‍💻', '👨‍🏫', '👩‍🏫',
  '🧒', '👧', '👦', '🧑',
  '👨‍🎨', '👩‍🎨', '👨‍🔬', '👩‍🔬'
];

// 選択状態管理
const [playerAvatars, setPlayerAvatars] = useState([0, 1, 2, 3]);
```

### 🎴 カードアニメーション

#### キーフレーム定義
```css
@keyframes cardFlip {
  0%, 100% { transform: rotateY(0deg) scale(1); }
  50% { transform: rotateY(180deg) scale(1.1); }
}

@keyframes cardReveal {
  0% {
    opacity: 0;
    transform: scale(0.3) rotateY(90deg);
  }
  50% {
    transform: scale(1.1) rotateY(0deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotateY(0deg);
  }
}
```

#### 実装フロー
1. `setIsDrawingCard(true)` - フルスクリーン表示開始
2. 1.5秒後 - ランダムカード選択 + `setDrawnCard(card)`
3. 2.5秒後 - アニメーション終了 + 状態リセット

### 🎲 イベントシステム

#### 重み付き選択の実装
```javascript
const triggerGlobalEvent = () => {
  // 80%の確率でプラスイベント、20%でマイナスイベント
  const isPositive = Math.random() < 0.8;
  const eventPool = isPositive ? positiveEvents : negativeEvents;
  const randomEvent = eventPool[Math.floor(Math.random() * eventPool.length)];
};
```

## 🐛 重要なバグ修正履歴

### プレイヤー切り替え時の状態リセット
**問題**: 2ターン目でカードが引けなくなる
```javascript
// 修正前: 状態がリセットされない
// 修正後: useEffectで状態クリア
useEffect(() => {
  setSelectedAction(null);
  setIsDrawingCard(false);
  setDrawnCard(null);
}, [player.id]);
```

## 🛠️ 次回実装時の技術的注意点

### イベント効果実装のポイント
```javascript
const applyEventEffect = (event) => {
  const updatedPlayers = [...players];
  
  switch(event.effect) {
    case 'gain_cash_50000':
      const playerIndex = updatedPlayers.findIndex(p => p.id === event.playerId);
      updatedPlayers[playerIndex].cash += 50000;
      updatedPlayers[playerIndex].totalAssets += 50000;
      break;
      
    case 'all_stocks_up_10':
      // 全株価10%上昇の処理
      break;
  }
  
  setPlayers(updatedPlayers);
};
```

### 株価変動システムの設計案
```javascript
const [stockPrices, setStockPrices] = useState({
  NINTENDO: 50000,
  SONY: 12000,
  // ... 他銘柄
});

// イベント発生時の株価更新
const updateStockPrices = (effect) => {
  const newPrices = { ...stockPrices };
  
  switch(effect) {
    case 'all_stocks_up_10':
      Object.keys(newPrices).forEach(symbol => {
        newPrices[symbol] = Math.floor(newPrices[symbol] * 1.1);
      });
      break;
  }
  
  setStockPrices(newPrices);
};
```

## 🎯 性能・UX考慮事項

### タブレット最適化
- 最小タッチターゲット: 44px以上
- フォントサイズ: 最小16px
- アニメーション: 60fps維持のためtransform/opacity使用

### 状態管理の最適化
- 不必要な再レンダリング防止
- useCallback/useMemo活用検討
- 大きな状態変更時のバッチ処理

## 📱 ネットワーク対応メモ

### 現在の制限
- 開発サーバーのため本格的マルチプレイは未対応
- 各デバイスで独立してゲーム実行

### 将来的拡張案
- WebSocket使用のリアルタイム同期
- QRコード参加システム  
- 進行役(GM)モードの実装

---

*このファイルは技術的詳細を記録し、将来的な機能拡張の指針とする*