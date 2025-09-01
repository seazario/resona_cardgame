import React, { useState } from 'react';
import soundSystem from '../utils/soundSystem';

function GameHeader({ players, roundNumber, gameData, onShowRanking, onShowSettings }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleMenuClick = () => {
    soundSystem.playButtonClick();
    setMenuOpen(!menuOpen);
  };

  const handleMenuItemClick = (action) => {
    soundSystem.playButtonClick();
    setMenuOpen(false);
    action();
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
      color: 'white',
      padding: '15px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'relative',
      borderRadius: '0 0 15px 15px',
      boxShadow: '0 4px 10px rgba(0, 0, 0, 0.2)',
      zIndex: 1000
    }}>
      {/* ゲームタイトル */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        flex: 1
      }}>
        <div style={{
          fontSize: '1.3rem',
          fontWeight: 'bold',
          marginRight: '15px'
        }}>
          🎮 レゾナバンク
        </div>
        <div style={{
          fontSize: '0.9rem',
          opacity: 0.8
        }}>
          ラウンド {roundNumber} / {gameData.totalRounds}
        </div>
      </div>

      {/* 現在のトップ表示 */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        fontSize: '0.9rem',
        marginRight: '20px'
      }}>
        {players.length > 0 && (
          <>
            <span style={{ marginRight: '5px' }}>👑</span>
            <span>
              {players.sort((a, b) => b.totalAssets - a.totalAssets)[0]?.name}
            </span>
            <span style={{ marginLeft: '5px', opacity: 0.7 }}>
              {players.sort((a, b) => b.totalAssets - a.totalAssets)[0]?.totalAssets.toLocaleString()}円
            </span>
          </>
        )}
      </div>

      {/* ハンバーガーメニュー */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={handleMenuClick}
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '8px',
            color: 'white',
            width: '44px',
            height: '44px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            backdropFilter: 'blur(10px)'
          }}
          onMouseOver={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.2)';
          }}
          onMouseOut={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.1)';
          }}
        >
          <div style={{
            width: '20px',
            height: '2px',
            background: 'white',
            marginBottom: '3px',
            borderRadius: '1px',
            transition: 'all 0.3s ease',
            transform: menuOpen ? 'rotate(45deg) translateY(5px)' : 'none'
          }}></div>
          <div style={{
            width: '20px',
            height: '2px',
            background: 'white',
            marginBottom: '3px',
            borderRadius: '1px',
            transition: 'all 0.3s ease',
            opacity: menuOpen ? 0 : 1
          }}></div>
          <div style={{
            width: '20px',
            height: '2px',
            background: 'white',
            borderRadius: '1px',
            transition: 'all 0.3s ease',
            transform: menuOpen ? 'rotate(-45deg) translateY(-5px)' : 'none'
          }}></div>
        </button>

        {/* ドロップダウンメニュー */}
        {menuOpen && (
          <div style={{
            position: 'absolute',
            top: '50px',
            right: '0',
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.25)',
            minWidth: '200px',
            overflow: 'hidden',
            zIndex: 1001,
            animation: 'menuSlideIn 0.3s ease-out'
          }}>
            <style jsx>{`
              @keyframes menuSlideIn {
                0% {
                  opacity: 0;
                  transform: translateY(-10px) scale(0.95);
                }
                100% {
                  opacity: 1;
                  transform: translateY(0) scale(1);
                }
              }
            `}</style>

            <div
              onClick={() => handleMenuItemClick(onShowRanking)}
              style={{
                padding: '15px 20px',
                color: '#2d3748',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                transition: 'background 0.2s ease',
                borderBottom: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#f7fafc';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'transparent';
              }}
            >
              <span style={{ fontSize: '1.2rem', marginRight: '10px' }}>🏆</span>
              <span style={{ fontWeight: '500' }}>ランキング表示</span>
            </div>

            <div
              onClick={() => handleMenuItemClick(() => {
                const enabled = soundSystem.toggle();
                alert(enabled ? '🔊 効果音ON' : '🔇 効果音OFF');
              })}
              style={{
                padding: '15px 20px',
                color: '#2d3748',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                transition: 'background 0.2s ease',
                borderBottom: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#f7fafc';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'transparent';
              }}
            >
              <span style={{ fontSize: '1.2rem', marginRight: '10px' }}>🔊</span>
              <span style={{ fontWeight: '500' }}>効果音切り替え</span>
            </div>

            <div
              onClick={() => handleMenuItemClick(() => {
                if (window.confirm('ゲームを最初からやり直しますか？')) {
                  window.location.reload();
                }
              })}
              style={{
                padding: '15px 20px',
                color: '#2d3748',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                transition: 'background 0.2s ease',
                borderBottom: '1px solid #e2e8f0'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#f7fafc';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'transparent';
              }}
            >
              <span style={{ fontSize: '1.2rem', marginRight: '10px' }}>🔄</span>
              <span style={{ fontWeight: '500' }}>ゲーム再起動</span>
            </div>

            <div
              onClick={() => handleMenuItemClick(() => {
                const gameUrl = window.location.href;
                if (navigator.share) {
                  navigator.share({
                    title: 'レゾナバンク投資ゲーム',
                    text: '一緒に投資ゲームをやりませんか？',
                    url: gameUrl
                  });
                } else {
                  navigator.clipboard.writeText(gameUrl).then(() => {
                    alert('URLをコピーしました！');
                  });
                }
              })}
              style={{
                padding: '15px 20px',
                color: '#2d3748',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                transition: 'background 0.2s ease'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#f7fafc';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'transparent';
              }}
            >
              <span style={{ fontSize: '1.2rem', marginRight: '10px' }}>📤</span>
              <span style={{ fontWeight: '500' }}>ゲーム共有</span>
            </div>
          </div>
        )}
      </div>

      {/* メニューが開いている時の背景オーバーレイ */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.1)',
            zIndex: 999
          }}
        />
      )}
    </div>
  );
}

export default GameHeader;