import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import meditationsData from '../data/meditations.json';
import type { Meditation } from '../data/types';

// 每个场景的声音配置
const SCENE_AUDIO_CONFIG: Record<string, {
  name: string;
  baseFreqs: number[];      // 主频率
  harmonics: number[];        // 泛音
  noiseType: 'pink' | 'brown' | 'white';  // 噪音类型
  noiseGain: number;         // 噪音强度
  filterFreq: number;        // 滤波器频率
  lfoFreq: number;           // LFO频率（呼吸节奏）
  masterGain: number;        // 主音量
  character: string;         // 声音描述
}> = {
  emergency: {
    name: '安心平复',
    baseFreqs: [174, 285, 396],  // 治愈频率
    harmonics: [2, 3, 4],
    noiseType: 'pink',
    noiseGain: 0.15,
    filterFreq: 600,
    lfoFreq: 0.15,  // 缓慢呼吸
    masterGain: 0.5,
    character: '温柔的安抚',
  },
  morning: {
    name: '晨曦唤醒',
    baseFreqs: [396, 528, 639],  // 阳光频率
    harmonics: [2, 3, 4, 5],
    noiseType: 'pink',
    noiseGain: 0.2,
    filterFreq: 1200,  // 更明亮
    lfoFreq: 0.25,      // 稍快呼吸
    masterGain: 0.45,
    character: '温暖的唤醒',
  },
  lunch: {
    name: '午间休憩',
    baseFreqs: [285, 396, 528],  // 自然频率
    harmonics: [2, 3, 4],
    noiseType: 'pink',
    noiseGain: 0.25,
    filterFreq: 800,
    lfoFreq: 0.12,      // 慢呼吸
    masterGain: 0.55,
    character: '自然的流水',
  },
  meeting: {
    name: '冷静专注',
    baseFreqs: [432, 528],        // alpha 波
    harmonics: [2, 3],
    noiseType: 'brown',
    noiseGain: 0.1,
    filterFreq: 500,
    lfoFreq: 0.1,       // 平稳呼吸
    masterGain: 0.4,
    character: '清晰的大脑',
  },
  commute: {
    name: '旅途禅意',
    baseFreqs: [174, 285, 396, 528],  // 混合频率
    harmonics: [2, 3, 4],
    noiseType: 'pink',
    noiseGain: 0.35,     // 更多白噪音
    filterFreq: 1000,
    lfoFreq: 0.18,
    masterGain: 0.5,
    character: '平稳的旅途',
  },
  overtime: {
    name: '能量恢复',
    baseFreqs: [285, 396, 528],  // 恢复频率
    harmonics: [2, 3, 4, 5],
    noiseType: 'pink',
    noiseGain: 0.2,
    filterFreq: 900,
    lfoFreq: 0.2,
    masterGain: 0.5,
    character: '注入新能量',
  },
  sleep: {
    name: '轻柔入睡',
    baseFreqs: [174, 285],        // theta 波
    harmonics: [2, 3],
    noiseType: 'brown',
    noiseGain: 0.08,
    filterFreq: 400,               // 更低沉
    lfoFreq: 0.08,                // 最慢呼吸
    masterGain: 0.35,
    character: '宁静的夜晚',
  },
  calm: {
    name: '深度放松',
    baseFreqs: [285, 396, 528],   // 完美放松
    harmonics: [2, 3, 4],
    noiseType: 'pink',
    noiseGain: 0.12,
    filterFreq: 700,
    lfoFreq: 0.1,
    masterGain: 0.45,
    character: '完全平静',
  },
};

// 创建粉红噪音
function createPinkNoise(ctx: AudioContext, duration: number = 2): AudioBuffer {
  const bufferSize = duration * ctx.sampleRate;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  return buffer;
}

// 创建棕色噪音（更深沉）
function createBrownNoise(ctx: AudioContext, duration: number = 2): AudioBuffer {
  const bufferSize = duration * ctx.sampleRate;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + (0.02 * white)) / 1.02;
    lastOut = data[i];
    data[i] *= 3.5;
  }
  return buffer;
}

export function MeditationPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const audioRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const gainRef = useRef<GainNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [timerMinutes, setTimerMinutes] = useState<number | null>(null);
  const { incrementTherapyCount, unlockAchievement } = useStore();

  const meditation = (meditationsData as Meditation[]).find(m => m.id === id);
  const audioConfig = meditation ? (SCENE_AUDIO_CONFIG[meditation.scene] || SCENE_AUDIO_CONFIG.calm) : SCENE_AUDIO_CONFIG.calm;

  useEffect(() => {
    if (!meditation) {
      navigate('/');
    }
  }, [meditation, navigate]);

  useEffect(() => {
    let interval: number;
    if (isPlaying) {
      interval = window.setInterval(() => {
        setElapsed(e => {
          const next = e + 1;
          if (timerMinutes && next >= timerMinutes * 60) {
            setIsPlaying(false);
            stopAudio();
            incrementTherapyCount();
            unlockAchievement('zen-member');
            return 0;
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, timerMinutes, incrementTherapyCount, unlockAchievement]);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const startAudio = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioRef.current = ctx;

      // 主增益节点
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(ctx.destination);
      gainRef.current = masterGain;

      // LFO - 呼吸调制
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = audioConfig.lfoFreq;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.15;  // 调制深度
      lfo.connect(lfoGain);
      lfoGain.connect(masterGain.gain);
      lfo.start();
      lfoRef.current = lfo;

      // 创建泛音（和声）
      audioConfig.harmonics.forEach((ratio, idx) => {
        audioConfig.baseFreqs.forEach((baseFreq) => {
          const freq = baseFreq * ratio;
          if (freq > 2000) return;  // 限制最高频率

          const osc = ctx.createOscillator();
          osc.type = idx === 0 ? 'sine' : 'sine';
          osc.frequency.value = freq;

          // 添加微小的频率调制
          const vibrato = ctx.createOscillator();
          vibrato.frequency.value = 0.5 + Math.random() * 0.5;
          const vibratoGain = ctx.createGain();
          vibratoGain.gain.value = freq * 0.002;  // 很小的调制
          vibrato.connect(vibratoGain);
          vibratoGain.connect(osc.frequency);
          vibrato.start();

          const oscGain = ctx.createGain();
          // 泛音越往高频音量越小
          oscGain.gain.value = (0.4 / audioConfig.baseFreqs.length) / (ratio * 1.2);
          osc.connect(oscGain);
          oscGain.connect(masterGain);
          osc.start();
          oscillatorsRef.current.push(osc, vibrato);
        });
      });

      // 添加低频脉动（心跳般的节奏）
      const pulse = ctx.createOscillator();
      pulse.type = 'sine';
      pulse.frequency.value = audioConfig.baseFreqs[0] / 4;  // 四分之一基频
      const pulseGain = ctx.createGain();
      pulseGain.gain.value = 0.1;
      pulse.connect(pulseGain);
      pulseGain.connect(masterGain);
      pulse.start();
      oscillatorsRef.current.push(pulse);

      // 环境噪音
      const noiseBuffer = audioConfig.noiseType === 'brown'
        ? createBrownNoise(ctx)
        : createPinkNoise(ctx);

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.value = audioConfig.filterFreq;
      noiseFilter.Q.value = 1;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = audioConfig.noiseGain;

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);
      noise.start();
      (noise as any).isNoise = true;
      oscillatorsRef.current.push(noise as unknown as OscillatorNode);

      // 渐入
      const now = ctx.currentTime;
      masterGain.gain.setValueAtTime(0, now);
      masterGain.gain.linearRampToValueAtTime(audioConfig.masterGain, now + 3);

    } catch (e) {
      console.warn('Audio context error', e);
    }
  };

  const stopAudio = () => {
    if (audioRef.current && gainRef.current) {
      const now = audioRef.current.currentTime;
      try {
        gainRef.current.gain.cancelScheduledValues(now);
        gainRef.current.gain.setValueAtTime(gainRef.current.gain.value, now);
        gainRef.current.gain.linearRampToValueAtTime(0, now + 2);
      } catch {}
      const ctx = audioRef.current;
      setTimeout(() => {
        oscillatorsRef.current.forEach(o => { try { o.stop(); } catch {} });
        oscillatorsRef.current = [];
        try { ctx.close(); } catch {}
      }, 2100);
      audioRef.current = null;
      gainRef.current = null;
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopAudio();
    } else {
      setIsPlaying(true);
      startAudio();
    }
  };

  const handleManualStop = () => {
    setIsPlaying(false);
    stopAudio();
    incrementTherapyCount();
  };

  if (!meditation) return null;

  const totalDuration = timerMinutes ? timerMinutes * 60 : meditation.duration;
  const progress = Math.min(elapsed / totalDuration, 1);
  const remaining = Math.max(0, totalDuration - elapsed);
  const remainingMin = Math.floor(remaining / 60);
  const remainingSec = remaining % 60;

  return (
    <div className={`min-h-screen bg-gradient-to-br ${meditation.visualTheme.from} ${meditation.visualTheme.to} flex flex-col relative overflow-hidden`}>
      <div className="absolute top-0 left-0 w-80 h-80 bg-gray-800/5 rounded-full -translate-x-1/3 -translate-y-1/3 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gray-800/5 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

      <header className="sticky top-0 z-20 flex items-center justify-between px-6 pt-12 pb-4 bg-white shadow-sm">
        <button
          onClick={() => { setIsPlaying(false); stopAudio(); navigate(-1); }}
          className="p-2 text-gray-700 hover:bg-gray-800/10 rounded-full transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-xs text-gray-500 font-medium">{meditation.sceneLabel}</span>
        <div className="w-10" />
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <span className="text-6xl mb-4 block">{meditation.visualTheme.emoji}</span>
          <h1 className="font-serif text-2xl font-bold text-gray-800 mb-2">
            {meditation.title}
          </h1>
          <p className="text-gray-600 text-sm max-w-xs mx-auto leading-relaxed">
            {meditation.description}
          </p>
          {isPlaying && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-gray-500 mt-2"
            >
              {audioConfig.character}
            </motion.p>
          )}
        </motion.div>

        <motion.div
          animate={{
            scale: isPlaying ? [1, 1.15, 1] : 1,
          }}
          transition={{
            duration: 1 / audioConfig.lfoFreq,  // 与呼吸节奏同步
            ease: 'easeInOut',
            repeat: Infinity,
          }}
          className="relative mb-10"
        >
          <div className={`w-64 h-64 rounded-full border border-gray-400/30 flex items-center justify-center ${isPlaying ? '' : 'animate-pulse'}`}>
            <div className="w-52 h-52 rounded-full border border-gray-400/40 flex items-center justify-center">
              <div className="w-40 h-40 rounded-full bg-gray-800/5 flex items-center justify-center">
                <span className="text-6xl">{meditation.visualTheme.emoji}</span>
              </div>
            </div>
          </div>

          {isPlaying && (
            <>
              <motion.div
                animate={{ scale: [1, 1.3], opacity: [0.3, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border border-gray-400/40"
              />
            </>
          )}
        </motion.div>

        <div className="text-center mb-6">
          <motion.p
            key={remainingMin + ':' + remainingSec}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            className="text-5xl font-serif font-bold text-gray-800 tabular-nums"
          >
            {remainingMin}:{remainingSec.toString().padStart(2, '0')}
          </motion.p>
          <p className="text-gray-500 text-xs mt-2">
            {isPlaying ? '跟随声音，感受呼吸' : '点击下方按钮开始'}
          </p>
        </div>

        <div className="w-full max-w-sm mb-8">
          <div className="h-1 bg-gray-300/40 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gray-600 rounded-full"
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={togglePlay}
          className="w-20 h-20 rounded-full bg-white shadow-2xl flex items-center justify-center mb-8"
        >
          {isPlaying ? (
            <svg className="w-10 h-10 text-textPrimary" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg className="w-10 h-10 text-textPrimary ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </motion.button>

        <div className="flex gap-2 items-center flex-wrap justify-center">
          {[3, 5, 10, 15].map((min) => (
            <button
              key={min}
              onClick={() => setTimerMinutes(prev => prev === min ? null : min)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                timerMinutes === min
                  ? 'bg-gray-800 text-white shadow-md'
                  : 'bg-gray-800/10 text-gray-600 hover:bg-gray-800/20'
              }`}
            >
              {min}分钟
            </button>
          ))}
          {timerMinutes && (
            <button
              onClick={() => setTimerMinutes(null)}
              className="px-4 py-2 rounded-full text-sm text-gray-500 hover:text-gray-700"
            >
              清除
            </button>
          )}
        </div>

        {isPlaying && (
          <button
            onClick={handleManualStop}
            className="mt-6 text-xs text-gray-500 underline underline-offset-2"
          >
            结束本次冥想
          </button>
        )}
      </main>

      <footer className="relative z-10 px-6 pb-6 pt-4 text-center">
        <p className="text-xs text-gray-400">
          深呼吸，放松身心
        </p>
      </footer>
    </div>
  );
}
