import React from 'react';

function PlayerRanking({ players, showDetailed = false }) {
  // プレイヤーを総資産順にソートしてランキング作成
  const rankedPlayers = players
    .map(player => ({ ...player }))
    .sort((a, b) => b.totalAssets - a.totalAssets)
    .map((player, index) => ({ 
      ...player, 
      rank: index + 1,
      gainLoss: player.totalAssets - 1000000,
      gainLossPercentage: (((player.totalAssets - 1000000) / 1000000) * 100)
    }));

  const getRankStyle = (rank) => {
    switch (rank) {
      case 1:
        return {
          background: 'linear-gradient(135deg, #ffd700, #ffed4a)',
          border: '3px solid #d69e2e',
          boxShadow: '0 10px 25px rgba(255, 215, 0, 0.4)',
          animation: 'goldGlow 2s ease-in-out infinite alternate'
        };
      case 2:
        return {
          background: 'linear-gradient(135deg, #e2e8f0, #cbd5e0)',
          border: '2px solid #a0aec0',
          boxShadow: '0 8px 20px rgba(160, 174, 192, 0.3)'
        };
      case 3:
        return {
          background: 'linear-gradient(135deg, #fed7aa, #fbbf24)',
          border: '2px solid #d97706',
          boxShadow: '0 8px 20px rgba(217, 119, 6, 0.3)'
        };
      default:
        return {
          background: 'linear-gradient(135deg, #f7fafc, #edf2f7)',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)'
        };
    }
  };

  const getRankEmoji = (rank) => {
    switch (rank) {
      case 1: return '👑';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `${rank}位`;
    }
  };

  const getRankTitle = (rank) => {
    switch (rank) {
      case 1: return '投資王';
      case 2: return '投資の達人';
      case 3: return '投資上手';
      default: return '投資家';
    }
  };

  return (
    <div className="player-ranking">
      <style jsx>{`
        @keyframes goldGlow {
          0% {
            box-shadow: 0 10px 25px rgba(255, 215, 0, 0.4), 0 0 15px rgba(255, 215, 0, 0.2);
          }
          100% {
            box-shadow: 0 15px 35px rgba(255, 215, 0, 0.6), 0 0 25px rgba(255, 215, 0, 0.4);
          }
        }
        
        @keyframes rankPulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        
        .rank-crown {
          animation: rankPulse 3s ease-in-out infinite;
        }
      `}</style>

      <div style={{
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        padding: '15px',
        borderRadius: '15px 15px 0 0',
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: '1.3rem'
      }}>
        🏆 投資家ランキング 🏆
      </div>

      <div style={{
        background: 'white',
        borderRadius: '0 0 15px 15px',
        overflow: 'hidden',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)'
      }}>
        {rankedPlayers.map((player, index) => (
          <div
            key={player.id}
            style={{
              ...getRankStyle(player.rank),
              padding: showDetailed ? '20px' : '15px',
              margin: player.rank === 1 ? '15px 15px 10px 15px' : '10px 15px',
              borderRadius: '12px',
              position: 'relative',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
            className={player.rank === 1 ? 'rank-crown' : ''}
          >
            {/* ランク表示 */}
            <div style={{
              position: 'absolute',
              top: '-5px',
              left: '-5px',
              background: player.rank === 1 ? '#d69e2e' : player.rank === 2 ? '#718096' : '#d97706',
              color: 'white',
              borderRadius: '50%',
              width: '35px',
              height: '35px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              border: '2px solid white'
            }}>
              {player.rank}
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: showDetailed ? '15px' : '10px'
            }}>
              {/* プレイヤー情報 */}
              <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <div style={{ 
                  fontSize: player.rank === 1 ? '2.5rem' : '2rem',
                  marginRight: '10px'
                }}>
                  {player.avatar}
                </div>
                <div>
                  <div style={{
                    fontSize: player.rank === 1 ? '1.3rem' : '1.1rem',
                    fontWeight: 'bold',
                    color: player.rank === 1 ? '#744210' : '#2d3748'
                  }}>
                    {player.name}
                  </div>
                  {showDetailed && (
                    <div style={{
                      fontSize: '0.9rem',
                      color: player.rank === 1 ? '#d69e2e' : '#718096',
                      fontWeight: 'bold'
                    }}>
                      {getRankTitle(player.rank)}
                    </div>
                  )}
                </div>
              </div>

              {/* ランクアイコン */}
              <div style={{
                fontSize: player.rank === 1 ? '2rem' : '1.5rem',
                marginRight: '10px'
              }}>
                {getRankEmoji(player.rank)}
              </div>
            </div>

            {/* 資産情報 */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.8)',
              padding: '10px',
              borderRadius: '8px',
              marginBottom: showDetailed ? '10px' : '5px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '5px'
              }}>
                <span style={{
                  fontWeight: 'bold',
                  fontSize: player.rank === 1 ? '1.2rem' : '1rem',
                  color: '#2d3748'
                }}>
                  💰 総資産
                </span>
                <span style={{
                  fontWeight: 'bold',
                  fontSize: player.rank === 1 ? '1.3rem' : '1.1rem',
                  color: player.rank === 1 ? '#d69e2e' : '#2d3748'
                }}>
                  {player.totalAssets.toLocaleString()}円
                </span>
              </div>

              {/* 損益表示 */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.9rem'
              }}>
                <span>損益:</span>
                <span style={{
                  color: player.gainLoss >= 0 ? '#22543d' : '#742a2a',
                  fontWeight: 'bold'
                }}>
                  {player.gainLoss >= 0 ? '+' : ''}{player.gainLoss.toLocaleString()}円
                  ({player.gainLoss >= 0 ? '+' : ''}{player.gainLossPercentage.toFixed(1)}%)
                </span>
              </div>
            </div>

            {/* 詳細表示 */}
            {showDetailed && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                fontSize: '0.85rem',
                background: 'rgba(255, 255, 255, 0.6)',
                padding: '8px',
                borderRadius: '6px'
              }}>
                <div>
                  <div style={{ color: '#4a5568' }}>💵 現金</div>
                  <div style={{ fontWeight: 'bold' }}>{player.cash.toLocaleString()}円</div>
                </div>
                <div>
                  <div style={{ color: '#4a5568' }}>📈 株式</div>
                  <div style={{ fontWeight: 'bold' }}>
                    {(player.totalAssets - player.cash).toLocaleString()}円
                  </div>
                </div>
              </div>
            )}

            {/* 1位の特別エフェクト */}
            {player.rank === 1 && (
              <div style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                fontSize: '1rem',
                animation: 'rankPulse 2s ease-in-out infinite'
              }}>
                ✨
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default PlayerRanking;