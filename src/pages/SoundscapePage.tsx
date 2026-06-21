import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import soundscapesData from '../data/soundscapes.json';
import type { Soundscape, SoundType } from '../data/types';
import { AmbientAudioEngine } from '../utils/audioSynth';

export function SoundscapePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const engineRef = useRef<AmbientAudioEngine | null>(null);

  const [activeSounds, setActiveSounds] = useState<Set<SoundType>>(new Set());
  const [volumes, setVolumes] = useState<Record<SoundType, number>>({} as any);
  const [elapsed, setElapsed] = useState(0);
  const [timerMinutes, setTimerMinutes] = useState<number | null>(null);

  const { incrementTherapyCount, unlockAchievement } = useStore();

  const soundscape = (soundscapesData as Soundscape[]).find(s => s.id === id);

  // Available sounds to mix
  const availableSounds = useMemo(() => {
    const list: { type: SoundType; name: string; icon: string }[] = [
      { type: 'rain', name: '雨声', icon: '🌧️' },
      { type: 'waves', name: '海浪', icon: '🌊' },
      { type: 'forest', name: '森林', icon: '🌲' },
      { type: 'cafe', name: '咖啡馆', icon: '☕' },
      { type: 'fire', name: '篝火', icon: '🔥' },
      { type: 'wind', name: '微风', icon: '🌬️' },
      { type: 'thunder', name: '雷雨', icon: '⛈️' },
      { type: 'stream', name: '溪流', icon: '💧' },
      { type: 'bowl', name: '颂钵', icon: '🔔' },
      { type: 'bells', name: '风铃', icon: '🎐' },
      { type: 'birds', name: '鸟鸣', icon: '🐦' },
      { type: 'piano', name: '钢琴', icon: '🎹' },
    ];
    return list;
  }, []);

  // Auto toggle default sound
  useEffect(() => {
    if (soundscape && !activeSounds.has(soundscape.type)) {
      // Initialize with this soundscape type
      if (!engineRef.current) {
        engineRef.current = new AmbientAudioEngine();
      }
      engineRef.current.toggle(soundscape.type, 0.5);
      const newSet = new Set<SoundType>(activeSounds);
      newSet.add(soundscape.type);
      setActiveSounds(newSet);
      setVolumes(prev => ({ ...prev, [soundscape.type]: 0.5 }));
    }
  }, [soundscape?.type]); // eslint-disable-line

  useEffect(() => {
    if (!soundscape) navigate('/');
  }, [soundscape, navigate]);

  // Timer
  useEffect(() => {
    let interval: number;
    if (activeSounds.size > 0) {
      interval = window.setInterval(() => {
        setElapsed(e => {
          const next = e + 1;
          if (timerMinutes && next >= timerMinutes * 60) {
            stopAll();
            incrementTherapyCount();
            unlockAchievement('relaxed-sleeper');
            return 0;
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeSounds.size, timerMinutes, incrementTherapyCount, unlockAchievement]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (engineRef.current) {
        engineRef.current.stopAll();
        engineRef.current = null;
      }
    };
  }, []);

  const toggleSound = (type: SoundType) => {
    if (!engineRef.current) engineRef.current = new AmbientAudioEngine();
    if (activeSounds.has(type)) {
      engineRef.current.toggle(type, 0);
      const newSet = new Set<SoundType>(activeSounds);
      newSet.delete(type);
      setActiveSounds(newSet);
    } else {
      const defaultVolume = volumes[type] || 0.5;
      engineRef.current.toggle(type, defaultVolume);
      const newSet = new Set<SoundType>(activeSounds);
      newSet.add(type);
      setActiveSounds(newSet);
      setVolumes(prev => ({ ...prev, [type]: defaultVolume }));
    }
  };

  const adjustVolume = (type: SoundType, vol: number) => {
    if (engineRef.current) {
      engineRef.current.setVolume(type, vol);
    }
    setVolumes(prev => ({ ...prev, [type]: vol }));
  };

  const stopAll = () => {
    if (engineRef.current) {
      engineRef.current.stopAll();
    }
    setActiveSounds(new Set());
  };

  if (!soundscape) return null;

  const totalDuration = timerMinutes ? timerMinutes * 60 : 60 * 30;
  const remaining = Math.max(0, totalDuration - elapsed);
  const remainingMin = Math.floor(remaining / 60);
  const remainingSec = remaining % 60;
  const isPlaying = activeSounds.size > 0;

  return (
    <div className={`min-h-screen bg-gradient-to-br ${soundscape.visualTheme.from} ${soundscape.visualTheme.to} flex flex-col relative overflow-hidden`}>
      {/* Decorative */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-white/15 rounded-full -translate-x-1/3 -translate-y-1/3 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 pt-12 pb-4">
        <button
          onClick={() => { stopAll(); navigate(-1); }}
          className="p-2 text-white/90 hover:bg-white/20 rounded-full transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-xs text-white/70 font-medium">{activeSounds.size} 个声音</span>
        <div className="w-10" />
      </header>

      {/* Main Visual */}
      <main className="relative z-10 flex-1 overflow-y-auto px-6 pb-24 hide-scrollbar">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <span className="text-6xl mb-3 block">{soundscape.visualTheme.emoji}</span>
          <h1 className="font-serif text-2xl font-bold text-white mb-2">
            {soundscape.name}
          </h1>
          <p className="text-white/75 text-sm max-w-xs mx-auto leading-relaxed">
            {soundscape.description}
          </p>
        </motion.div>

        {/* Time display */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-6"
        >
          <p className="text-4xl font-serif font-bold text-white tabular-nums">
            {remainingMin}:{remainingSec.toString().padStart(2, '0')}
          </p>
          <p className="text-white/60 text-xs mt-2">
            {isPlaying ? '呼吸，让思绪随着声音流动' : '选择下方声音开始收听'}
          </p>
        </motion.div>

        {/* Audio Visualizer - animated bars */}
        {isPlaying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-end justify-center gap-1 h-16 mb-6"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  scaleY: [0.3, 1, 0.6, 0.9, 0.4],
                }}
                transition={{
                  duration: 2 + (i % 3) * 0.3,
                  repeat: Infinity,
                  delay: i * 0.1,
                  ease: 'easeInOut',
                }}
                className="w-2 bg-white/60 rounded-full origin-bottom"
                style={{ height: '100%' }}
              />
            ))}
          </motion.div>
        )}

        {/* Timer options */}
        <div className="flex gap-2 items-center flex-wrap justify-center mb-6">
          {[5, 15, 30, 60].map((min) => (
            <button
              key={min}
              onClick={() => setTimerMinutes(prev => prev === min ? null : min)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                timerMinutes === min
                  ? 'bg-white text-textPrimary shadow-md'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              {min}分钟
            </button>
          ))}
          {timerMinutes && (
            <button
              onClick={() => setTimerMinutes(null)}
              className="px-4 py-2 rounded-full text-sm text-white/60 hover:text-white"
            >
              清除
            </button>
          )}
        </div>

        {/* Mix sounds */}
        <div className="mb-6">
          <h3 className="text-white font-medium text-sm mb-3 text-center">
            🎚️ 混合声音（可多选）
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {availableSounds.map((s, index) => {
              const isActive = activeSounds.has(s.type);
              return (
                <motion.button
                  key={s.type}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index, duration: 0.4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleSound(s.type)}
                  className={`aspect-square rounded-2xl p-3 flex flex-col items-center justify-center transition-all ${
                    isActive
                      ? 'bg-white text-textPrimary shadow-lg scale-100'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  <span className="text-3xl mb-1">{s.icon}</span>
                  <span className="text-xs font-medium">{s.name}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Volume controls for active */}
        {activeSounds.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-sm rounded-3xl p-4 mb-6"
          >
            <h3 className="text-white font-medium text-xs mb-3">音量调节</h3>
            {Array.from(activeSounds).map((type) => {
              const info = availableSounds.find(a => a.type === type);
              const vol = volumes[type] ?? 0.5;
              return (
                <div key={type} className="flex items-center gap-3 mb-3 last:mb-0">
                  <span className="text-2xl">{info?.icon}</span>
                  <span className="text-white text-sm w-14 flex-shrink-0">{info?.name}</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={vol}
                    onChange={(e) => adjustVolume(type, parseFloat(e.target.value))}
                    className="flex-1 accent-white h-1"
                  />
                  <span className="text-white/70 text-xs w-6 text-right">{Math.round(vol * 100)}</span>
                </div>
              );
            })}
          </motion.div>
        )}

        {/* Stop button */}
        {isPlaying && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileTap={{ scale: 0.95 }}
            onClick={stopAll}
            className="w-full bg-white text-textPrimary font-medium rounded-3xl py-3 shadow-lg mb-4"
          >
            停止所有声音
          </motion.button>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 px-6 pb-6 pt-4 text-center">
        <p className="text-xs text-white/50">
          让自然的声音，陪伴你每一次呼吸
        </p>
      </footer>
    </div>
  );
}
