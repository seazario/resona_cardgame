import React, { useState } from 'react';

function GameSetup({ onGameStart }) {
  const [playerNames, setPlayerNames] = useState(['', '', '', '']);
  const [playerCount, setPlayerCount] = useState(4);
  const [playerAvatars, setPlayerAvatars] = useState([0, 1, 2, 3]);

  const availableAvatars = [
    '👨‍💼', '👩‍💼', '👨‍🎓', '👩‍🎓', 
    '🧑‍💻', '👩‍💻', '👨‍🏫', '👩‍🏫',
    '🧒', '👧', '👦', '🧑',
    '👨‍🎨', '👩‍🎨', '👨‍🔬', '👩‍🔬'
  ];

  const handlePlayerNameChange = (index, name) => {
    const newNames = [...playerNames];
    newNames[index] = name;
    setPlayerNames(newNames);
  };

  const handleAvatarChange = (playerIndex, avatarIndex) => {
    const newAvatars = [...playerAvatars];
    newAvatars[playerIndex] = avatarIndex;
    setPlayerAvatars(newAvatars);
  };

  const handleStartGame = () => {
    // 空の名前にデフォルト名を設定
    const finalPlayers = playerNames.slice(0, playerCount).map((name, index) => ({
      name: name.trim() || `プレイヤー${index + 1}`,
      avatar: availableAvatars[playerAvatars[index]]
    }));
    
    if (finalPlayers.length >= 2) {
      onGameStart(finalPlayers);
    }
  };

  const canStartGame = playerNames.slice(0, playerCount).filter(name => name.trim()).length >= 2;

  return (
    <div className="game-setup">
      <h1>🎮 レゾナバンク 投資ゲーム</h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        みんなで楽しく投資を学ぼう！<br/>
        タブレットを順番に回してプレイしてね 📱
      </p>

      <div className="player-count-selector" style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
          👥 参加人数を選んでね
        </label>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px' }}>
          {[2, 3, 4].map(count => (
            <button
              key={count}
              onClick={() => setPlayerCount(count)}
              className={`count-btn ${playerCount === count ? 'active' : ''}`}
              style={{
                padding: '10px 20px',
                border: playerCount === count ? '2px solid #4299e1' : '2px solid #e2e8f0',
                borderRadius: '10px',
                background: playerCount === count ? '#ebf8ff' : 'white',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              {count}人
            </button>
          ))}
        </div>
      </div>

      <div className="player-setup">
        <h3 style={{ marginBottom: '15px' }}>📝 プレイヤー情報を設定してね</h3>
        {Array.from({ length: playerCount }, (_, index) => (
          <div key={index} style={{ 
            marginBottom: '20px',
            padding: '15px',
            background: '#f7fafc',
            borderRadius: '10px',
            border: '2px solid #e2e8f0'
          }}>
            <div style={{ marginBottom: '10px', fontWeight: 'bold' }}>
              {availableAvatars[playerAvatars[index]]} プレイヤー{index + 1}
            </div>
            
            <input
              type="text"
              placeholder={`プレイヤー${index + 1}の名前 (例: たなか)`}
              value={playerNames[index]}
              onChange={(e) => handlePlayerNameChange(index, e.target.value)}
              className="player-input"
              maxLength="10"
              style={{ marginBottom: '10px' }}
            />
            
            <div style={{ marginBottom: '5px', fontSize: '14px', color: '#666' }}>
              アバターを選んでね:
            </div>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(8, 1fr)', 
              gap: '5px'
            }}>
              {availableAvatars.map((avatar, avatarIndex) => (
                <button
                  key={avatarIndex}
                  onClick={() => handleAvatarChange(index, avatarIndex)}
                  style={{
                    padding: '8px',
                    fontSize: '20px',
                    border: playerAvatars[index] === avatarIndex ? '2px solid #4299e1' : '1px solid #e2e8f0',
                    borderRadius: '8px',
                    background: playerAvatars[index] === avatarIndex ? '#ebf8ff' : 'white',
                    cursor: 'pointer'
                  }}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div style={{ fontSize: '14px', color: '#666', marginTop: '10px' }}>
          💡 名前が空の場合は「プレイヤー1」などの名前になります
        </div>
      </div>

      <div style={{ marginTop: '30px' }}>
        <div style={{ 
          background: '#f0f8f0', 
          padding: '15px', 
          borderRadius: '10px', 
          marginBottom: '20px',
          fontSize: '14px',
          color: '#2d5016'
        }}>
          <h4 style={{ marginBottom: '8px' }}>🎯 ゲームの流れ</h4>
          <ul style={{ textAlign: 'left', paddingLeft: '20px' }}>
            <li>タブレットを順番に回していきます</li>
            <li>自分のターンで投資の判断をします</li>
            <li>全員のターンが終わると、世界の出来事が起こります</li>
            <li>10ラウンド後に一番お金を増やした人の勝ち！</li>
          </ul>
        </div>
        
        <button
          onClick={handleStartGame}
          disabled={!canStartGame}
          className="start-game-btn"
          style={{
            opacity: canStartGame ? 1 : 0.6,
            cursor: canStartGame ? 'pointer' : 'not-allowed'
          }}
        >
          🚀 ゲーム開始！
        </button>
        
        {!canStartGame && (
          <p style={{ color: '#e53e3e', marginTop: '10px', fontSize: '14px' }}>
            最低2人のプレイヤーが必要です
          </p>
        )}
      </div>
    </div>
  );
}

export default GameSetup;