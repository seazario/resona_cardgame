import React from 'react';

function GameBoard({ players, currentPlayerIndex, roundNumber, gameData }) {
  const getRankEmoji = (rank) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '🏅';
    }
  };

  const getMarketStatusText = (status) => {
    switch (status) {
      case 'bull': return '📈 好景気';
      case 'bear': return '📉 不景気';
      default: return '😐 普通';
    }
  };

  // プレイヤーを資産順にソートしてランクを付ける
  const rankedPlayers = players
    .map(player => ({ ...player }))
    .sort((a, b) => b.totalAssets - a.totalAssets)
    .map((player, index) => ({ ...player, rank: index + 1 }));

  return (
    <div className="game-board">
      <div className="game-header">
        <div className="game-title">
          🎮 レゾナバンク投資ゲーム
        </div>
        <div className="round-info">
          <div className="round-counter">
            📊 ラウンド {roundNumber} / {gameData.totalRounds}
          </div>
          <div className={`market-status market-${gameData.marketCondition}`}>
            {getMarketStatusText(gameData.marketCondition)}
          </div>
        </div>
      </div>

      <div className="current-turn-indicator" style={{
        textAlign: 'center',
        background: 'linear-gradient(45deg, #4299e1, #3182ce)',
        color: 'white',
        padding: '15px',
        borderRadius: '15px',
        marginBottom: '20px',
        fontSize: '1.2rem',
        fontWeight: 'bold'
      }}>
        🎯 現在のターン: {players[currentPlayerIndex]?.name} さん
      </div>

      <div className="players-display">
        {rankedPlayers.map((player, index) => {
          const isCurrentPlayer = player.id === players[currentPlayerIndex]?.id;
          const gainLoss = player.totalAssets - 1000000;
          const gainLossPercentage = ((gainLoss / 1000000) * 100).toFixed(1);
          
          return (
            <div
              key={player.id}
              className={`player-card ${isCurrentPlayer ? 'current-player' : ''}`}
            >
              <div className="player-info">
                <div className="player-name">
                  <span>{player.avatar}</span>
                  <span>{player.name}</span>
                  {isCurrentPlayer && <span>👈</span>}
                </div>
                <div className="player-rank">
                  {getRankEmoji(player.rank)}
                </div>
              </div>
              
              <div className="player-assets">
                <div className="asset-item">
                  <span>💵</span>
                  <span>{(player.cash).toLocaleString()}円</span>
                </div>
                <div className="asset-item">
                  <span>📈</span>
                  <span>{(player.totalAssets - player.cash).toLocaleString()}円</span>
                </div>
              </div>
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '8px',
                fontSize: '0.9rem'
              }}>
                <div style={{ fontWeight: 'bold' }}>
                  💰 {player.totalAssets.toLocaleString()}円
                </div>
                <div style={{
                  color: gainLoss >= 0 ? '#22543d' : '#742a2a',
                  fontWeight: 'bold'
                }}>
                  {gainLoss >= 0 ? '+' : ''}{gainLoss.toLocaleString()}円
                  ({gainLoss >= 0 ? '+' : ''}{gainLossPercentage}%)
                </div>
              </div>

              {player.badges && player.badges.length > 0 && (
                <div style={{ marginTop: '8px', fontSize: '0.8rem' }}>
                  🏆 {player.badges.join(' ')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 最近の世界イベント表示 */}
      {gameData.globalEvents && gameData.globalEvents.length > 0 && (
        <div style={{
          background: '#fef5e7',
          border: '2px solid #f6ad55',
          borderRadius: '10px',
          padding: '15px',
          marginTop: '20px'
        }}>
          <h4 style={{ marginBottom: '10px', color: '#744210' }}>
            📰 最近の出来事
          </h4>
          {gameData.globalEvents.slice(-3).map((event, index) => (
            <div key={index} style={{
              padding: '8px',
              marginBottom: '5px',
              background: 'white',
              borderRadius: '5px',
              fontSize: '0.9rem'
            }}>
              <span>{event.icon}</span> {event.title}
            </div>
          ))}
        </div>
      )}

      {/* ゲーム進行状況 */}
      <div style={{
        marginTop: '20px',
        background: '#f7fafc',
        padding: '15px',
        borderRadius: '10px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px'
        }}>
          <span style={{ fontWeight: 'bold' }}>進行状況</span>
          <span>{Math.round((roundNumber / gameData.totalRounds) * 100)}%</span>
        </div>
        <div style={{
          width: '100%',
          height: '8px',
          background: '#e2e8f0',
          borderRadius: '4px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${(roundNumber / gameData.totalRounds) * 100}%`,
            height: '100%',
            background: 'linear-gradient(45deg, #48bb78, #38a169)',
            transition: 'width 0.3s ease'
          }} />
        </div>
      </div>
    </div>
  );
}

export default GameBoard;