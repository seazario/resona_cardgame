import React, { useState, useEffect } from 'react';
import './App.css';
import GameSetup from './components/GameSetup';
import GameBoard from './components/GameBoard';
import PlayerTurn from './components/PlayerTurn';
import EventModal from './components/EventModal';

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
      )}

      {gameState === 'finished' && (
        <div className="game-finished">
          <h1>🏆 ゲーム終了！</h1>
          <div className="final-rankings">
            {players
              .sort((a, b) => b.totalAssets - a.totalAssets)
              .map((player, index) => (
                <div key={player.id} className={`rank-${index + 1}`}>
                  <span className="rank-badge">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'}
                  </span>
                  <span className="player-name">{player.name}</span>
                  <span className="final-assets">
                    {player.totalAssets.toLocaleString()}円
                  </span>
                </div>
              ))}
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
    </div>
  );
}

export default App;