import React, { useState, useEffect } from 'react';
import soundSystem from '../utils/soundSystem';

function PlayerTurn({ player, onNextTurn, onTriggerEvent, setPlayers, players, currentPlayerIndex }) {
  const [selectedAction, setSelectedAction] = useState(null);
  const [tradeAmount, setTradeAmount] = useState(100000);
  const [isDrawingCard, setIsDrawingCard] = useState(false);
  const [drawnCard, setDrawnCard] = useState(null);

  // プレイヤーが変わったときに状態をリセット
  useEffect(() => {
    setSelectedAction(null);
    setIsDrawingCard(false);
    setDrawnCard(null);
  }, [player.id]);

  // サウンドシステムの初期化（初回レンダリング時）
  useEffect(() => {
    soundSystem.initialize();
  }, []);

  // 利用可能な株式リスト
  const availableStocks = [
    { symbol: 'NINTENDO', name: '任天堂', price: 50000, icon: '🎮', category: 'ゲーム' },
    { symbol: 'SONY', name: 'ソニー', price: 12000, icon: '📺', category: 'エンタメ' },
    { symbol: 'TOYOTA', name: 'トヨタ', price: 2500, icon: '🚗', category: '自動車' },
    { symbol: 'SEVEN', name: 'セブンイレブン', price: 2800, icon: '🏪', category: '小売' },
    { symbol: 'PANASONIC', name: 'パナソニック', price: 1200, icon: '🔋', category: '家電' },
    { symbol: 'MCDONALD', name: 'マクドナルド', price: 5500, icon: '🍟', category: '外食' }
  ];

  const handleBuyStock = (stock) => {
    const maxShares = Math.floor(player.cash / stock.price);
    const sharesToBuy = Math.min(Math.floor(tradeAmount / stock.price), maxShares);
    const totalCost = sharesToBuy * stock.price;

    if (sharesToBuy > 0 && player.cash >= totalCost) {
      // 購入成功音を再生
      soundSystem.playPurchaseSuccess();
      
      const updatedPlayers = [...players];
      const playerIndex = updatedPlayers.findIndex(p => p.id === player.id);
      
      updatedPlayers[playerIndex] = {
        ...updatedPlayers[playerIndex],
        cash: updatedPlayers[playerIndex].cash - totalCost,
        stocks: {
          ...updatedPlayers[playerIndex].stocks,
          [stock.symbol]: (updatedPlayers[playerIndex].stocks[stock.symbol] || 0) + sharesToBuy
        },
        totalAssets: updatedPlayers[playerIndex].totalAssets - totalCost + totalCost // 即座に反映
      };

      setPlayers(updatedPlayers);
      setSelectedAction(null);
      
      // 個人イベントの可能性
      if (Math.random() < 0.3) {
        setTimeout(() => onTriggerEvent(), 1000);
      }
    } else {
      // エラー音を再生（購入不可の場合）
      soundSystem.playError();
    }
  };

  const handleSellStock = (stock) => {
    const ownedShares = player.stocks[stock.symbol] || 0;
    const sharesToSell = Math.min(Math.floor(tradeAmount / stock.price), ownedShares);
    const totalRevenue = sharesToSell * stock.price;

    if (sharesToSell > 0) {
      // 売却成功音を再生
      soundSystem.playSellSuccess();
      
      const updatedPlayers = [...players];
      const playerIndex = updatedPlayers.findIndex(p => p.id === player.id);
      
      updatedPlayers[playerIndex] = {
        ...updatedPlayers[playerIndex],
        cash: updatedPlayers[playerIndex].cash + totalRevenue,
        stocks: {
          ...updatedPlayers[playerIndex].stocks,
          [stock.symbol]: Math.max(0, (updatedPlayers[playerIndex].stocks[stock.symbol] || 0) - sharesToSell)
        },
        totalAssets: updatedPlayers[playerIndex].totalAssets + totalRevenue - totalRevenue // 即座に反映
      };

      setPlayers(updatedPlayers);
      setSelectedAction(null);
    } else {
      // エラー音を再生（売却不可の場合）
      soundSystem.playError();
    }
  };

  const handleDrawCard = () => {
    // カード引き音を再生
    soundSystem.playCardDraw();
    
    setIsDrawingCard(true);
    
    const cards = [
      { type: 'boost', name: '市場分析', icon: '📈', effect: 'next_trade_bonus', description: '次の取引でボーナス効果！' },
      { type: 'info', name: '業界情報', icon: '📊', effect: 'reveal_trend', description: '業界の動向が見えました！' },
      { type: 'event', name: '特別イベント', icon: '🌟', effect: 'trigger_event', description: '何か特別なことが起こりそう！' },
      { type: 'luck', name: 'ラッキーカード', icon: '🍀', effect: 'bonus_cash', description: 'ちょっとした臨時収入♪' },
      { type: 'study', name: '勉強カード', icon: '📚', effect: 'learning_bonus', description: '投資の知識が増えました！' }
    ];
    
    // カード引くアニメーション
    setTimeout(() => {
      const randomCard = cards[Math.floor(Math.random() * cards.length)];
      setDrawnCard(randomCard);
      
      // カードの種類に応じて効果音を再生
      if (randomCard.type === 'event' || randomCard.type === 'boost') {
        // 特別カード（イベント・ブースト）にはレア音
        soundSystem.playRareCardSuccess();
      } else {
        // 通常カードには標準のファンファーレ
        soundSystem.playCardSuccess();
      }
      
      // カード効果をプレイヤーに追加
      const updatedPlayers = [...players];
      const playerIndex = updatedPlayers.findIndex(p => p.id === player.id);
      updatedPlayers[playerIndex].cards = [...(updatedPlayers[playerIndex].cards || []), randomCard];
      setPlayers(updatedPlayers);
      
      setTimeout(() => {
        setIsDrawingCard(false);
        setDrawnCard(null);
        setSelectedAction(null);
        
        // カード引いた時のイベント発生（確率アップ）
        if (Math.random() < 0.7) {
          setTimeout(() => onTriggerEvent(), 1000);
        }
      }, 2500);
      
    }, 1500);
  };

  const calculateStockValue = () => {
    return availableStocks.reduce((total, stock) => {
      const owned = player.stocks[stock.symbol] || 0;
      return total + (owned * stock.price);
    }, 0);
  };

  const getOwnedStocks = () => {
    return availableStocks.filter(stock => (player.stocks[stock.symbol] || 0) > 0);
  };

  return (
    <div className="player-turn">
      <div className="current-player-header">
        <h2>{player.avatar} {player.name} のターン</h2>
        <div style={{ fontSize: '0.9rem', opacity: 0.9, marginTop: '5px' }}>
          タブレットを {player.name} に渡してください 📱
        </div>
      </div>

      {/* プレイヤーの現在の資産状況 */}
      <div style={{
        background: '#f7fafc',
        padding: '15px',
        borderRadius: '10px',
        marginBottom: '20px'
      }}>
        <h4 style={{ marginBottom: '10px' }}>💰 あなたの資産</h4>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span>現金:</span>
          <span style={{ fontWeight: 'bold' }}>{player.cash.toLocaleString()}円</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span>株式:</span>
          <span style={{ fontWeight: 'bold' }}>{calculateStockValue().toLocaleString()}円</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
          <span style={{ fontWeight: 'bold' }}>総資産:</span>
          <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
            {(player.cash + calculateStockValue()).toLocaleString()}円
          </span>
        </div>
      </div>

      {/* 保有株式表示 */}
      {getOwnedStocks().length > 0 && (
        <div style={{
          background: '#f0fff4',
          padding: '15px',
          borderRadius: '10px',
          marginBottom: '20px'
        }}>
          <h4 style={{ marginBottom: '10px' }}>📈 保有株式</h4>
          {getOwnedStocks().map(stock => (
            <div key={stock.symbol} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '5px'
            }}>
              <span>{stock.icon} {stock.name}</span>
              <span>
                {player.stocks[stock.symbol]}株 
                ({(player.stocks[stock.symbol] * stock.price).toLocaleString()}円)
              </span>
            </div>
          ))}
        </div>
      )}

      {!selectedAction && !isDrawingCard && !drawnCard && (
        <div className="turn-actions">
          <h4 style={{ marginBottom: '20px', textAlign: 'center' }}>🎯 何をしますか？</h4>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(2, 1fr)', 
            gap: '15px',
            marginBottom: '20px'
          }}>
            <button 
              className="action-icon-btn buy-btn" 
              onClick={() => {
                soundSystem.playButtonClick();
                setSelectedAction('buy');
              }}
              style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                minHeight: '80px',
                boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '5px' }}>💰</div>
              <div>株を買う</div>
            </button>
            
            <button 
              className="action-icon-btn sell-btn"
              onClick={() => {
                soundSystem.playButtonClick();
                setSelectedAction('sell');
              }}
              disabled={getOwnedStocks().length === 0}
              style={{
                background: getOwnedStocks().length === 0 ? 'linear-gradient(135deg, #e2e8f0, #cbd5e0)' : 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                color: getOwnedStocks().length === 0 ? '#a0aec0' : 'white',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: getOwnedStocks().length === 0 ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                minHeight: '80px',
                boxShadow: getOwnedStocks().length === 0 ? 'none' : '0 8px 20px rgba(59, 130, 246, 0.3)'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '5px' }}>📈</div>
              <div>株を売る</div>
            </button>
            
            <button 
              className="action-icon-btn card-btn"
              onClick={handleDrawCard}
              style={{
                background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
                color: 'white',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                minHeight: '80px',
                boxShadow: '0 8px 20px rgba(255, 107, 53, 0.3)'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '5px' }}>🎴</div>
              <div>カードを引く</div>
            </button>
            
            <button 
              className="action-icon-btn pass-btn"
              onClick={() => {
                soundSystem.playButtonClick();
                setSelectedAction('pass');
              }}
              style={{
                background: 'linear-gradient(135deg, #6b7280, #4b5563)',
                color: 'white',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                minHeight: '80px',
                boxShadow: '0 8px 20px rgba(107, 114, 128, 0.3)'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '5px' }}>⏭️</div>
              <div>様子を見る</div>
            </button>
          </div>
        </div>
      )}

      {/* カード引くアニメーション */}
      {isDrawingCard && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          color: 'white'
        }}>
          <div 
            className="card-drawing-glow"
            style={{
              width: '120px',
              height: '180px',
              background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
              borderRadius: '16px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: '4rem',
              marginBottom: '20px',
              animation: 'cardFlip 1.5s ease-in-out infinite',
              border: '2px solid rgba(255, 255, 255, 0.1)'
            }}>
            🎴
          </div>
          <h2 style={{ margin: 0, fontSize: '1.5rem' }}>カードを引いています...</h2>
          <p style={{ margin: '10px 0', opacity: 0.8 }}>どんなカードが出るかな？</p>
        </div>
      )}

      {/* 引いたカード表示 */}
      {drawnCard && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          color: 'white'
        }}>
          <div style={{
            width: '200px',
            height: '280px',
            background: 'white',
            borderRadius: '20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            boxShadow: '0 15px 35px rgba(0, 0, 0, 0.3)',
            color: '#333',
            animation: 'cardReveal 0.5s ease-out',
            border: '3px solid #ffd700'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '15px' }}>{drawnCard.icon}</div>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>{drawnCard.name}</h3>
            <p style={{ 
              margin: 0, 
              fontSize: '0.9rem', 
              textAlign: 'center',
              padding: '0 20px',
              color: '#666',
              lineHeight: '1.4'
            }}>
              {drawnCard.description}
            </p>
          </div>
          <h2 style={{ margin: '20px 0 0 0', fontSize: '1.5rem' }}>✨ カードをゲット！ ✨</h2>
        </div>
      )}

      {selectedAction === 'buy' && (
        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ marginBottom: '15px' }}>💰 どの会社の株を買いますか？</h4>
          <div style={{ marginBottom: '15px' }}>
            <label>投資金額: </label>
            <select 
              value={tradeAmount} 
              onChange={(e) => setTradeAmount(Number(e.target.value))}
              style={{ padding: '5px', marginLeft: '10px' }}
            >
              <option value={50000}>5万円</option>
              <option value={100000}>10万円</option>
              <option value={200000}>20万円</option>
              <option value={500000}>50万円</option>
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
            {availableStocks.map(stock => {
              const maxShares = Math.floor(player.cash / stock.price);
              const sharesToBuy = Math.floor(tradeAmount / stock.price);
              const canBuy = maxShares > 0 && player.cash >= stock.price;
              
              return (
                <button
                  key={stock.symbol}
                  onClick={() => handleBuyStock(stock)}
                  disabled={!canBuy}
                  style={{
                    padding: '10px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    background: canBuy ? 'white' : '#f5f5f5',
                    cursor: canBuy ? 'pointer' : 'not-allowed',
                    opacity: canBuy ? 1 : 0.6
                  }}
                >
                  <div>{stock.icon} {stock.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>
                    {stock.price.toLocaleString()}円/株
                  </div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>
                    {sharesToBuy}株購入可能
                  </div>
                </button>
              );
            })}
          </div>
          <button onClick={() => {
            soundSystem.playButtonClick();
            setSelectedAction(null);
          }} style={{
            marginTop: '15px',
            padding: '10px',
            background: '#e2e8f0',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}>
            戻る
          </button>
        </div>
      )}

      {selectedAction === 'sell' && (
        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ marginBottom: '15px' }}>📈 どの株を売りますか？</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
            {getOwnedStocks().map(stock => {
              const ownedShares = player.stocks[stock.symbol] || 0;
              const totalValue = ownedShares * stock.price;
              
              return (
                <button
                  key={stock.symbol}
                  onClick={() => handleSellStock(stock)}
                  style={{
                    padding: '10px',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    background: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <div>{stock.icon} {stock.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>
                    {ownedShares}株保有
                  </div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>
                    {totalValue.toLocaleString()}円
                  </div>
                </button>
              );
            })}
          </div>
          <button onClick={() => {
            soundSystem.playButtonClick();
            setSelectedAction(null);
          }} style={{
            marginTop: '15px',
            padding: '10px',
            background: '#e2e8f0',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}>
            戻る
          </button>
        </div>
      )}

      {selectedAction === 'pass' && (
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <p>今回は何もせず様子を見ます</p>
          <button onClick={() => {
            soundSystem.playButtonClick();
            setSelectedAction(null);
          }} style={{
            marginTop: '15px',
            padding: '10px',
            background: '#e2e8f0',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}>
            戻る
          </button>
        </div>
      )}

      <button
        onClick={() => {
          soundSystem.playButtonClick();
          onNextTurn();
        }}
        className="next-turn-btn"
      >
        ✅ ターン終了 - 次の人へ
      </button>

      <div style={{
        textAlign: 'center',
        fontSize: '0.8rem',
        color: '#666',
        marginTop: '10px'
      }}>
        💡 ターン終了後、次のプレイヤーにタブレットを渡してください
      </div>
    </div>
  );
}

export default PlayerTurn;