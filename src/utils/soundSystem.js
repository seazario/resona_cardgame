// サウンドシステム - Web Audio APIを使用した効果音管理
class SoundSystem {
  constructor() {
    this.audioContext = null;
    this.sounds = {};
    this.initialized = false;
    this.enabled = true;
  }

  // 初期化（ユーザー操作後に呼び出す）
  async initialize() {
    if (this.initialized) return;
    
    try {
      // AudioContextの作成
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
      
      // カード引き音の生成
      this.createCardDrawSound();
      
      console.log('🔊 サウンドシステム初期化完了');
    } catch (error) {
      console.error('サウンドシステムの初期化に失敗:', error);
    }
  }

  // カード引き音の生成（シンセサイザー音）
  createCardDrawSound() {
    this.sounds.cardDraw = () => {
      if (!this.audioContext || !this.enabled) return;
      
      const startTime = this.audioContext.currentTime;
      
      // オシレーター（音源）を作成
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      // 音の設定
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, startTime);
      oscillator.frequency.exponentialRampToValueAtTime(1200, startTime + 0.1);
      oscillator.frequency.exponentialRampToValueAtTime(600, startTime + 0.2);
      
      // 音量の設定（フェードアウト効果）
      gainNode.gain.setValueAtTime(0.3, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
      
      // 接続
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      // 再生
      oscillator.start(startTime);
      oscillator.stop(startTime + 0.3);
      
      // シャッフル音を追加（ホワイトノイズ）
      this.addShuffleNoise(startTime);
    };
  }

  // シャッフル音（ホワイトノイズ）の追加
  addShuffleNoise(startTime) {
    if (!this.audioContext) return;
    
    // ノイズバッファの作成
    const bufferSize = this.audioContext.sampleRate * 0.1; // 0.1秒
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    // ホワイトノイズの生成
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    // バッファソースの作成
    const noise = this.audioContext.createBufferSource();
    const noiseGain = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();
    
    // フィルター設定（高音を強調）
    filter.type = 'highpass';
    filter.frequency.value = 3000;
    
    // 音量設定
    noiseGain.gain.setValueAtTime(0.05, startTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
    
    // 接続
    noise.buffer = buffer;
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.audioContext.destination);
    
    // 再生
    noise.start(startTime);
    noise.stop(startTime + 0.15);
  }

  // カード引き音を再生
  playCardDraw() {
    if (this.sounds.cardDraw) {
      this.sounds.cardDraw();
    }
  }

  // 購入成功音の生成と再生
  playPurchaseSuccess() {
    if (!this.audioContext || !this.enabled) return;
    
    const startTime = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(523.25, startTime); // ド
    oscillator.frequency.setValueAtTime(659.25, startTime + 0.1); // ミ
    oscillator.frequency.setValueAtTime(783.99, startTime + 0.2); // ソ
    
    gainNode.gain.setValueAtTime(0.2, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.4);
  }

  // 売却成功音の生成と再生
  playSellSuccess() {
    if (!this.audioContext || !this.enabled) return;
    
    const startTime = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, startTime); // ラ
    oscillator.frequency.setValueAtTime(1046.5, startTime + 0.15); // ド（高）
    
    gainNode.gain.setValueAtTime(0.25, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.3);
  }

  // ボタンクリック音
  playButtonClick() {
    if (!this.audioContext || !this.enabled) return;
    
    const startTime = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(200, startTime);
    oscillator.frequency.setValueAtTime(150, startTime + 0.02);
    
    gainNode.gain.setValueAtTime(0.1, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.05);
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.05);
  }

  // エラー音
  playError() {
    if (!this.audioContext || !this.enabled) return;
    
    const startTime = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(200, startTime);
    oscillator.frequency.setValueAtTime(150, startTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.15, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.2);
  }

  // サウンドのON/OFF切り替え
  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  // カード獲得成功音（ジャンジャジャーン！）
  playCardSuccess() {
    if (!this.audioContext || !this.enabled) return;
    
    const startTime = this.audioContext.currentTime;
    
    // ファンファーレ音楽の作成
    const playNote = (frequency, startTime, duration, volume = 0.3) => {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(frequency, startTime);
      
      gainNode.gain.setValueAtTime(volume, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };
    
    // ジャン！ジャ！ジャーン！のメロディ
    playNote(523.25, startTime, 0.3, 0.4);      // ド（1回目）
    playNote(659.25, startTime, 0.3, 0.3);      // ミ（1回目）
    playNote(783.99, startTime, 0.3, 0.2);      // ソ（1回目）
    
    playNote(523.25, startTime + 0.35, 0.2, 0.4); // ド（2回目）
    playNote(659.25, startTime + 0.35, 0.2, 0.3); // ミ（2回目）
    playNote(783.99, startTime + 0.35, 0.2, 0.2); // ソ（2回目）
    
    playNote(1046.5, startTime + 0.6, 0.8, 0.5);  // 高いド（長音）
    playNote(1318.5, startTime + 0.6, 0.8, 0.4);  // 高いミ（長音）
    playNote(1568.0, startTime + 0.6, 0.8, 0.3);  // 高いソ（長音）
    
    // ベース音も追加で豪華に
    playNote(261.63, startTime, 0.3, 0.2);        // 低いド
    playNote(261.63, startTime + 0.35, 0.2, 0.2); // 低いド
    playNote(523.25, startTime + 0.6, 0.8, 0.3);  // ベース長音
  }

  // レアカード獲得時の特別音（さらに豪華）
  playRareCardSuccess() {
    if (!this.audioContext || !this.enabled) return;
    
    const startTime = this.audioContext.currentTime;
    
    const playNote = (frequency, startTime, duration, volume = 0.3) => {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, startTime);
      
      gainNode.gain.setValueAtTime(volume, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };
    
    // より豪華なファンファーレ（音階上昇 + 和音）
    // ド・レ・ミ・ファ・ソ・ラ・シ・ド の上昇
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    
    // 音階上昇部分
    scale.forEach((freq, index) => {
      playNote(freq, startTime + (index * 0.08), 0.15, 0.3);
    });
    
    // 最後の豪華な和音（1秒後）
    setTimeout(() => {
      const chordStart = this.audioContext.currentTime;
      playNote(1046.5, chordStart, 1.0, 0.4); // ド
      playNote(1318.5, chordStart, 1.0, 0.3); // ミ
      playNote(1568.0, chordStart, 1.0, 0.2); // ソ
      playNote(2093.0, chordStart, 1.0, 0.1); // 超高いド
    }, 600);
  }

  // サウンドの有効状態を取得
  isEnabled() {
    return this.enabled;
  }
}

// シングルトンインスタンスをエクスポート
const soundSystem = new SoundSystem();
export default soundSystem;