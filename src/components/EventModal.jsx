import React, { useState, useEffect } from 'react';

function EventModal({ event, onClose, onApply }) {
  const [showDetails, setShowDetails] = useState(false);
  
  useEffect(() => {
    // モーダル表示時にアニメーション効果
    setTimeout(() => setShowDetails(true), 100);
  }, []);

  const getEventTypeColor = (type) => {
    switch (type) {
      case 'market': return { bg: '#ebf8ff', border: '#4299e1' };
      case 'sdg': return { bg: '#f0fff4', border: '#48bb78' };
      case 'disaster': return { bg: '#fed7d7', border: '#e53e3e' };
      case 'bonus': return { bg: '#fffbeb', border: '#f6ad55' };
      case 'insight': return { bg: '#faf5ff', border: '#9f7aea' };
      case 'loss': return { bg: '#fed7d7', border: '#e53e3e' };
      default: return { bg: '#f7fafc', border: '#cbd5e0' };
    }
  };

  const getEffectDescription = (effect) => {
    switch (effect) {
      case 'all_stocks_up_10':
        return '📈 すべての株価が10%上昇します！';
      case 'green_stocks_up_25':
        return '🌱 環境関連企業の株価が25%上昇します！';
      case 'random_stocks_down_15':
        return '📉 一部企業の株価が15%下落します...';
      case 'gain_cash_50000':
        return '💰 5万円の臨時収入をゲット！';
      case 'next_trade_bonus_10':
        return '📊 次の取引で10%のボーナス効果！';
      case 'lose_cash_20000':
        return '💸 2万円の出費が発生...';
      default:
        return '何かが起こりました！';
    }
  };

  const getLearningContent = (event) => {
    const learningTips = {
      market: {
        title: '📚 学習ポイント：市場の動き',
        content: '世界経済のニュースは株価に大きな影響を与えます。アメリカや中国などの大きな国の経済状況をチェックしてみよう！'
      },
      sdg: {
        title: '📚 学習ポイント：SDGs投資',
        content: 'SDGs（持続可能な開発目標）に取り組む企業は、長期的に成長が期待されています。環境や社会に良いことをする企業を応援する投資も増えているよ！'
      },
      disaster: {
        title: '📚 学習ポイント：リスク管理',
        content: '予想できない出来事が起こることもあります。だからこそ「分散投資」が大切。いろんな会社に投資してリスクを分けることが重要だね。'
      },
      bonus: {
        title: '📚 学習ポイント：臨時収入',
        content: '予期しない収入があった時、すぐに使うか、投資に回すか考えてみよう。計画的にお金を管理することが大切だよ。'
      },
      insight: {
        title: '📚 学習ポイント：情報収集',
        content: '投資で成功するには情報収集が重要です。ニュースや企業の業績をチェックして、賢い投資判断をしよう！'
      },
      loss: {
        title: '📚 学習ポイント：予期しない出費',
        content: '生活していると予期しない出費があります。投資をする時は、いざという時のための貯金も大切にしよう。'
      }
    };
    
    return learningTips[event.type] || learningTips.market;
  };

  const colors = getEventTypeColor(event.type);
  const learning = getLearningContent(event);

  return (
    <div className="event-modal-overlay" onClick={onClose}>
      <div 
        className="event-modal" 
        onClick={(e) => e.stopPropagation()}
        style={{
          background: colors.bg,
          border: `3px solid ${colors.border}`
        }}
      >
        <div className="event-icon" style={{
          animation: 'bounce 0.5s ease infinite alternate'
        }}>
          {event.icon}
        </div>
        
        <div className="event-title">
          {event.title}
        </div>
        
        <div className="event-description">
          {event.description}
        </div>

        <div style={{
          background: 'rgba(255, 255, 255, 0.8)',
          padding: '15px',
          borderRadius: '10px',
          margin: '15px 0',
          fontSize: '1.1rem',
          fontWeight: 'bold',
          color: colors.border
        }}>
          {getEffectDescription(event.effect)}
        </div>

        {/* 個人イベントの場合、対象プレイヤーを表示 */}
        {event.playerId && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.9)',
            padding: '10px',
            borderRadius: '8px',
            marginBottom: '15px',
            fontSize: '0.9rem'
          }}>
            🎯 対象: プレイヤー{event.playerId}
          </div>
        )}

        {/* 学習コンテンツ */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.9)',
          padding: '15px',
          borderRadius: '10px',
          marginBottom: '20px',
          textAlign: 'left',
          fontSize: '0.9rem'
        }}>
          <h4 style={{ 
            color: colors.border, 
            marginBottom: '8px',
            fontSize: '1rem'
          }}>
            {learning.title}
          </h4>
          <p style={{ lineHeight: '1.4' }}>
            {learning.content}
          </p>
        </div>

        <div className="event-actions">
          <button
            onClick={() => {
              onApply();
              onClose();
            }}
            className="event-btn apply-btn"
            style={{
              background: `linear-gradient(45deg, ${colors.border}, ${colors.border}dd)`,
              color: 'white'
            }}
          >
            ✅ 効果を適用
          </button>
          
          <button
            onClick={onClose}
            className="event-btn close-btn"
          >
            👀 確認しました
          </button>
        </div>

        <div style={{
          marginTop: '15px',
          fontSize: '0.8rem',
          color: '#666'
        }}>
          💡 イベントから学んで、より良い投資判断をしよう！
        </div>
      </div>

      <style jsx>{`
        @keyframes bounce {
          from {
            transform: translateY(0px);
          }
          to {
            transform: translateY(-10px);
          }
        }
      `}</style>
    </div>
  );
}

export default EventModal;