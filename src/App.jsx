import React, { useState } from 'react';
import './App.css';
import GameSetup from './components/GameSetup';
import GameBoard from './components/GameBoard';
import PlayerTurn from './components/PlayerTurn';
import EventModal from './components/EventModal';
import PlayerRanking from './components/PlayerRanking';
import GameHeader from './components/GameHeader';

function App() {
  const [gameState, setGameState] = useState('setup'); // 'setup', 'playing', 'finished'
  const [players, setPlayers] = useState([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [roundNumber, setRoundNumber] = useState(1);
  const [gameData, setGameData] = useState({
    totalRounds: 10,
    currentRound: 1,
    globalEvents: [],
    marketCondition: 'normal' // 'bull', 'bear', 'normal'
  });
  const [showEvent, setShowEvent] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(null);
  const [showRanking, setShowRanking] = useState(false);

  // プレイヤー初期設定
  const initializePlayers = (playersData) => {
    const initialPlayers = playersData.map((playerData, index) => ({
      id: index + 1,
      name: typeof playerData === 'string' ? playerData : playerData.name,
      cash: 1000000, // 100万円
      stocks: {},
      totalAssets: 1000000,
      rank: 1,
      cards: [],
      badges: [],
      turnComplete: false,
      avatar: typeof playerData === 'string' ? '👤' : playerData.avatar
    }));
    setPlayers(initialPlayers);
    setGameState('playing');
  };

  // 次のプレイヤーのターンへ
  const nextTurn = () => {
    const nextIndex = (currentPlayerIndex + 1) % players.length;
    
    if (nextIndex === 0) {
      // 全員のターンが終了 - 全体イベント発生
      triggerGlobalEvent();
      setRoundNumber(prev => prev + 1);
      
      if (roundNumber >= gameData.totalRounds) {
        setGameState('finished');
        return;
      }
    }
    
    setCurrentPlayerIndex(nextIndex);
  };

  // 全体イベント発生
  const triggerGlobalEvent = () => {
    // プラス80%、マイナス20%の重み付きイベント
    const positiveEvents = [
      {
        type: 'market',
        title: '🌍 世界経済好調',
        description: 'アメリカの経済が好調！全体的に株価が上昇しています。',
        effect: 'all_stocks_up_10',
        icon: '📈'
      },
      {
        type: 'sdg',
        title: '🌱 環境技術革新',
        description: '新しい環境技術が注目！環境関連企業の株価が急上昇！',
        effect: 'green_stocks_up_25',
        icon: '🌱'
      },
      {
        type: 'tech',
        title: '🚀 技術発表会',
        description: '大手IT企業が画期的な新技術を発表！テック系株価が上昇！',
        effect: 'tech_stocks_up_20',
        icon: '💻'
      },
      {
        type: 'olympics',
        title: '🏅 スポーツイベント',
        description: '国際大会の開催決定！観光・エンタメ企業に追い風！',
        effect: 'entertainment_up_15',
        icon: '🏟️'
      },
      {
        type: 'education',
        title: '🎓 教育支援政策',
        description: '政府の教育支援策発表！関連企業の成長期待が高まっています！',
        effect: 'random_stocks_up_12',
        icon: '📚'
      },
      {
        type: 'health',
        title: '⚕️ 医療技術進歩',
        description: '新薬の開発成功！ヘルスケア関連銘柄が大幅上昇！',
        effect: 'random_stocks_up_18',
        icon: '🏥'
      },
      {
        type: 'energy',
        title: '⚡ エネルギー革新',
        description: '再生可能エネルギーの効率が大幅向上！関連株が好調！',
        effect: 'green_stocks_up_22',
        icon: '🔋'
      },
      {
        type: 'space',
        title: '🚀 宇宙開発',
        description: '民間宇宙開発が成功！未来技術への期待が高まっています！',
        effect: 'tech_stocks_up_25',
        icon: '🌌'
      }
    ];

    const negativeEvents = [
      {
        type: 'disaster',
        title: '⚡ 突発事件',
        description: '大型台風の影響で一部企業の業績に影響が出ています。',
        effect: 'random_stocks_down_15',
        icon: '🌪️'
      },
      {
        type: 'supply',
        title: '📦 物流遅延',
        description: '国際物流の遅延により、一部企業で影響が出ています。',
        effect: 'random_stocks_down_10',
        icon: '🚛'
      }
    ];

    // 80%の確率でプラスイベント、20%でマイナスイベント
    const isPositive = Math.random() < 0.8;
    const eventPool = isPositive ? positiveEvents : negativeEvents;
    const randomEvent = eventPool[Math.floor(Math.random() * eventPool.length)];
    
    setCurrentEvent(randomEvent);
    setShowEvent(true);
  };

  // 個人イベント発生
  const triggerPersonalEvent = (playerId) => {
    // プラス80%、マイナス20%の重み付き個人イベント
    const positivePersonalEvents = [
      {
        type: 'bonus',
        title: '💰 お年玉ゲット！',
        description: 'おばあちゃんからお年玉をもらいました！',
        effect: 'gain_cash_50000',
        icon: '🎁'
      },
      {
        type: 'insight',
        title: '📊 投資の勉強',
        description: 'テレビで経済番組を見て勉強しました。次の投資判断にボーナス！',
        effect: 'next_trade_bonus_10',
        icon: '📺'
      },
      {
        type: 'gift',
        title: '🎂 誕生日プレゼント',
        description: 'お誕生日にお小遣いをもらいました！',
        effect: 'gain_cash_30000',
        icon: '🎂'
      },
      {
        type: 'achievement',
        title: '🏆 テスト高得点',
        description: 'テストで良い点を取ってご褒美をもらいました！',
        effect: 'gain_cash_25000',
        icon: '📝'
      },
      {
        type: 'help',
        title: '👥 お手伝い報酬',
        description: '家のお手伝いを頑張ったお小遣いをもらいました！',
        effect: 'gain_cash_15000',
        icon: '🏠'
      },
      {
        type: 'lucky',
        title: '🍀 ラッキーな出来事',
        description: '道で小銭を拾いました！ちょっとしたお小遣いに♪',
        effect: 'gain_cash_10000',
        icon: '🪙'
      },
      {
        type: 'wisdom',
        title: '💡 投資のコツ発見',
        description: '友達から投資のコツを教えてもらいました！',
        effect: 'next_trade_bonus_15',
        icon: '🧠'
      },
      {
        type: 'news',
        title: '📰 情報入手',
        description: 'ニュースで有益な経済情報をゲット！投資判断力アップ！',
        effect: 'insight_bonus',
        icon: '📺'
      }
    ];

    const negativePersonalEvents = [
      {
        type: 'loss',
        title: '💸 出費発生',
        description: '自転車の修理でお金がかかりました...',
        effect: 'lose_cash_20000',
        icon: '🔧'
      },
      {
        type: 'accident',
        title: '📱 スマホ修理',
        description: 'スマホを落として画面が割れちゃった...',
        effect: 'lose_cash_15000',
        icon: '📱'
      }
    ];

    // 80%の確率でプラスイベント、20%でマイナスイベント
    const isPositive = Math.random() < 0.8;
    const eventPool = isPositive ? positivePersonalEvents : negativePersonalEvents;
    const randomEvent = eventPool[Math.floor(Math.random() * eventPool.length)];
    
    setCurrentEvent({ ...randomEvent, playerId });
    setShowEvent(true);
  };

  // イベント効果適用
  const applyEventEffect = (event) => {
    // イベント効果をプレイヤーや市場に適用するロジック
    console.log('イベント効果適用:', event);
    setShowEvent(false);
  };

  return (
    <div className="app">
      {gameState === 'setup' && (
        <GameSetup onGameStart={initializePlayers} />
      )}
      
      {gameState === 'playing' && (
        <div className="game-container">
          {/* ヘッダー */}
          <GameHeader 
            players={players}
            roundNumber={roundNumber}
            gameData={gameData}
            onShowRanking={() => setShowRanking(true)}
            onShowSettings={() => console.log('Settings clicked')}
          />
          
          <div style={{ padding: '20px' }}>
            <GameBoard 
              players={players}
              currentPlayerIndex={currentPlayerIndex}
              roundNumber={roundNumber}
              gameData={gameData}
            />
            
            <PlayerTurn
              player={players[currentPlayerIndex]}
              onNextTurn={nextTurn}
              onTriggerEvent={() => triggerPersonalEvent(players[currentPlayerIndex].id)}
              setPlayers={setPlayers}
              players={players}
              currentPlayerIndex={currentPlayerIndex}
            />
          </div>
        </div>
      )}

      {gameState === 'finished' && (
        <div className="game-finished" style={{
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          minHeight: '100vh',
          padding: '20px',
          color: 'white'
        }}>
          <div style={{
            textAlign: 'center',
            marginBottom: '30px'
          }}>
            <h1 style={{
              fontSize: '2.5rem',
              marginBottom: '10px',
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
            }}>
              🎉 ゲーム終了！ 🎉
            </h1>
            <p style={{
              fontSize: '1.2rem',
              opacity: 0.9
            }}>
              {roundNumber}ラウンドお疲れさまでした！
            </p>
          </div>
          
          {/* 詳細ランキング表示 */}
          <PlayerRanking players={players} showDetailed={true} />
          
          {/* 勝者表彰 */}
          <div style={{
            textAlign: 'center',
            marginTop: '30px',
            background: 'rgba(255, 255, 255, 0.1)',
            padding: '20px',
            borderRadius: '15px'
          }}>
            <h2 style={{ marginBottom: '15px' }}>
              🏆 優勝おめでとう！ 🏆
            </h2>
            <div style={{
              fontSize: '1.5rem',
              fontWeight: 'bold'
            }}>
              {players.sort((a, b) => b.totalAssets - a.totalAssets)[0]?.avatar} {' '}
              {players.sort((a, b) => b.totalAssets - a.totalAssets)[0]?.name}
            </div>
            <div style={{
              fontSize: '1.2rem',
              marginTop: '10px',
              color: '#ffd700'
            }}>
              最終資産: {players.sort((a, b) => b.totalAssets - a.totalAssets)[0]?.totalAssets.toLocaleString()}円
            </div>
          </div>
          
          {/* リスタートボタン */}
          <div style={{
            textAlign: 'center',
            marginTop: '30px'
          }}>
            <button
              onClick={() => {
                setGameState('setup');
                setPlayers([]);
                setCurrentPlayerIndex(0);
                setRoundNumber(1);
                setGameData({
                  totalRounds: 10,
                  currentRound: 1,
                  globalEvents: [],
                  marketCondition: 'normal'
                });
              }}
              style={{
                background: 'linear-gradient(135deg, #48bb78, #38a169)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                padding: '15px 30px',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 12px 25px rgba(0, 0, 0, 0.3)';
              }}
              onMouseOut={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.2)';
              }}
            >
              🔄 もう一度プレイする
            </button>
          </div>
        </div>
      )}

      {showEvent && currentEvent && (
        <EventModal
          event={currentEvent}
          onClose={() => setShowEvent(false)}
          onApply={() => applyEventEffect(currentEvent)}
        />
      )}

      {/* ランキングモーダル */}
      {showRanking && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 2000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            position: 'relative',
            animation: 'modalSlideIn 0.3s ease-out'
          }}>
            <style jsx>{`
              @keyframes modalSlideIn {
                0% {
                  opacity: 0;
                  transform: scale(0.9) translateY(20px);
                }
                100% {
                  opacity: 1;
                  transform: scale(1) translateY(0);
                }
              }
            `}</style>
            
            {/* 閉じるボタン */}
            <button
              onClick={() => setShowRanking(false)}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: 'rgba(0, 0, 0, 0.1)',
                border: 'none',
                borderRadius: '50%',
                width: '35px',
                height: '35px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '1.2rem',
                color: '#666',
                zIndex: 2001,
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => {
                e.target.style.background = 'rgba(0, 0, 0, 0.2)';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'rgba(0, 0, 0, 0.1)';
              }}
            >
              ✕
            </button>
            
            <PlayerRanking players={players} showDetailed={true} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;