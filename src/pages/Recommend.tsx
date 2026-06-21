import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { MOOD_CONFIG } from '../data/types';
import meditationsData from '../data/meditations.json';
import soundscapesData from '../data/soundscapes.json';
import type { Meditation, Soundscape } from '../data/types';

export function Recommend() {
  const navigate = useNavigate();
  const { currentMood } = useStore();
  const [meditations, setMeditations] = useState<Meditation[]>([]);
  const [sounds, setSounds] = useState<Soundscape[]>([]);

  useEffect(() => {
    if (!currentMood) {
      navigate('/');
      return;
    }
    // Simple "recommendation" - shuffle based on mood
    const shuffled = [...(meditationsData as Meditation[])].sort(
      () => Math.random() - 0.5
    );
    // Put sleep/relax meditations for sad/exhausted/anxiety first
    const priority =
      currentMood === 'sad' ? ['sleep', 'calm', 'overtime'] :
      currentMood === 'exhausted' ? ['overtime', 'sleep', 'lunch'] :
      currentMood === 'angry' ? ['calm', 'sleep', 'emergency'] :
      currentMood === 'anxiety' ? ['emergency', 'sleep', 'calm'] :
      currentMood === 'numb' ? ['morning', 'commute', 'meeting'] :
      ['meeting', 'lunch', 'calm'];

    shuffled.sort((a, b) => {
      const aScore = priority.indexOf(a.scene) === -1 ? 100 : priority.indexOf(a.scene);
      const bScore = priority.indexOf(b.scene) === -1 ? 100 : priority.indexOf(b.scene);
      return aScore - bScore;
    });
    setMeditations(shuffled.slice(0, 4));

    // Soundscapes: shuffle and pick 3
    const shuffledSounds = [...(soundscapesData as Soundscape[])].sort(
      () => Math.random() - 0.5
    );
    setSounds(shuffledSounds.slice(0, 4));
  }, [currentMood, navigate]);

  if (!currentMood) return null;

  const moodConfig = MOOD_CONFIG[currentMood];

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}分${s > 0 ? s + '秒' : ''}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-background pb-28">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm">
        <div className="flex items-center gap-4 px-6 py-4">
          <button
            onClick={() => { navigate('/'); }}
            className="p-2 -ml-2 text-textPrimary hover:bg-black/5 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-textSecondary">
              当前情绪 · <span>{moodConfig.label}</span>
            </p>
            <h1 className="font-serif text-lg font-bold text-textPrimary">
              为你定制的疗愈方案
            </h1>
          </div>
          <span className="text-3xl">{moodConfig.emoji}</span>
        </div>
      </header>

      {/* Context Banner */}
      <section className="px-6 mt-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-3xl p-5 bg-gradient-to-br ${moodConfig.gradient}`}
        >
          <p className="text-textPrimary font-serif text-lg leading-relaxed">
            「{moodConfig.label}」这样的感受，像一阵云飘过一样，
            <span className="font-bold">会来，也会走。</span>
          </p>
          <p className="text-sm text-textSecondary mt-2 leading-relaxed">
            以下是为你挑选的疗愈内容。不必全部做完，挑一个最吸引你的试试看。
          </p>
        </motion.div>
      </section>

      {/* Meditations Section */}
      <section className="px-6 mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-base font-bold text-textPrimary">
            🧘 冥想引导
          </h2>
          <span className="text-xs text-textSecondary">{meditations.length}个</span>
        </div>

        <div className="space-y-3">
          {meditations.map((med, index) => (
            <motion.button
              key={med.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * index, duration: 0.4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/meditation/${med.id}`)}
              className="w-full text-left bg-white rounded-3xl p-4 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 overflow-hidden relative"
            >
              {/* Visual Theme Background */}
              <div className={`absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br ${med.visualTheme.from} ${med.visualTheme.to} opacity-20 -mr-12 -mt-12`} />

              <div className="relative flex items-start gap-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${med.visualTheme.from} ${med.visualTheme.to} flex items-center justify-center text-2xl shadow-sm flex-shrink-0`}>
                  {med.visualTheme.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif font-bold text-textPrimary text-base mb-1">
                    {med.title}
                  </h3>
                  <p className="text-xs text-textSecondary leading-relaxed line-clamp-2 mb-2">
                    {med.description}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                      {formatDuration(med.duration)}
                    </span>
                    <span className="text-xs bg-secondary/50 text-textSecondary px-2 py-1 rounded-full">
                      {med.sceneLabel}
                    </span>
                  </div>
                </div>
                <svg className="w-5 h-5 text-textSecondary flex-shrink-0 self-center" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Soundscapes Section */}
      <section className="px-6 mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-base font-bold text-textPrimary">
            🎵 环境音 · 适合边听边做
          </h2>
          <span className="text-xs text-textSecondary">{sounds.length}个</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {sounds.map((sound, index) => (
            <motion.button
              key={sound.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * index, duration: 0.4 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate(`/soundscape/${sound.id}`)}
              className={`relative overflow-hidden rounded-3xl p-4 text-left aspect-square bg-gradient-to-br ${sound.visualTheme.from} ${sound.visualTheme.to} shadow-sm hover:shadow-md transition-all`}
            >
              {/* Decorative */}
              <div className="absolute top-0 right-0 w-20 h-20 rounded-full bg-white/30 -mr-8 -mt-8" />

              <div className="relative">
                <span className="text-4xl block mb-3">{sound.visualTheme.emoji}</span>
                <h3 className="font-serif font-bold text-textPrimary text-sm mb-1">
                  {sound.name}
                </h3>
                <p className="text-xs text-textSecondary/80 line-clamp-2 leading-snug">
                  {sound.description}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-6 mt-8">
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/breathing')}
          className="w-full bg-gradient-to-r from-primary to-teal-500 text-white rounded-3xl p-5 shadow-lg shadow-primary/20 flex items-center justify-center gap-3"
        >
          <span className="text-2xl">🌬️</span>
          <div className="text-left">
            <p className="font-serif font-bold">3 分钟呼吸练习</p>
            <p className="text-xs opacity-80">试试这个快速平复情绪的方法</p>
          </div>
        </motion.button>
      </section>

      {/* Disclaimer */}
      <section className="px-6 mt-6">
        <p className="text-xs text-textSecondary text-center leading-relaxed">
          ※ 本产品不可替代专业心理咨询。如持续感到情绪困扰，请寻求专业帮助。
        </p>
      </section>
    </div>
  );
}
