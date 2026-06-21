import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { MOOD_CONFIG, type MoodType } from '../data/types';

export function Diary() {
  const navigate = useNavigate();
  const { diaries, addDiary, deleteDiary } = useStore();
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [showComposer, setShowComposer] = useState(false);

  // 进入时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const moods: MoodType[] = ['happy', 'calm', 'sad', 'angry', 'anxiety', 'tired', 'numb', 'exhausted'];

  const handleSave = () => {
    if (content.trim().length === 0) return;
    addDiary({ content, mood: selectedMood || undefined });
    setContent('');
    setSelectedMood(null);
    setShowComposer(false);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    if (isToday) return `今天 ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
    return `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 via-background to-pink-50 pb-8">
      {/* Header */}
      <header className="sticky top-0 z-20 px-6 pt-10 pb-4 bg-white shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => navigate('/')}
            className="p-2 -ml-2 text-textSecondary hover:bg-white/60 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="w-10" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-textPrimary leading-tight">情绪日记</h1>
        <p className="text-sm text-textSecondary mt-1">写下你今天的感受</p>
      </header>

      {/* Composer or Add Button */}
      <section className="px-6 mb-6">
        {showComposer ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-5 shadow-sm"
          >
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="今天发生了什么？你感觉如何？"
              className="w-full h-32 text-textPrimary text-base bg-transparent outline-none resize-none font-serif leading-relaxed"
              autoFocus
            />

            <div className="mt-4 mb-4">
              <p className="text-xs text-textSecondary mb-2">今天的心情</p>
              <div className="grid grid-cols-4 gap-2">
                {moods.map((mood) => {
                  const config = MOOD_CONFIG[mood];
                  return (
                    <button
                      key={mood}
                      onClick={() => setSelectedMood(selectedMood === mood ? null : mood)}
                      className={`p-2 rounded-2xl flex flex-col items-center transition-all ${
                        selectedMood === mood
                          ? `bg-gradient-to-br ${config.gradient} ring-2 ring-primary/30 shadow-sm`
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <span className="text-xl">{config.emoji}</span>
                      <span className={`text-xs mt-1 ${selectedMood === mood ? 'text-textPrimary font-bold' : 'text-textSecondary'}`}>
                        {config.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowComposer(false)}
                className="flex-1 py-3 rounded-full bg-gray-100 text-textSecondary text-sm font-medium"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={content.trim().length === 0}
                className="flex-1 py-3 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 text-white text-sm font-medium shadow-lg shadow-pink-300/30 disabled:opacity-50"
              >
                保存
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowComposer(true)}
            className="w-full bg-white rounded-3xl p-5 shadow-sm border border-white text-left flex items-center gap-3"
          >
            <span className="text-3xl">📝</span>
            <div className="flex-1">
              <p className="font-serif font-bold text-textPrimary mb-0.5">写下今天的感受</p>
              <p className="text-xs text-textSecondary">记录是为了更好的理解自己</p>
            </div>
            <svg className="w-5 h-5 text-textSecondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </motion.button>
        )}
      </section>

      {/* Entries */}
      <section className="px-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-lg font-bold text-textPrimary">我的记录</h2>
          <span className="text-xs text-textSecondary">{diaries.length} 篇</span>
        </div>

        {diaries.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-white/50 rounded-3xl"
          >
            <span className="text-5xl block mb-3">🗒️</span>
            <p className="text-sm text-textSecondary font-serif">还没有日记</p>
            <p className="text-xs text-textSecondary mt-1">写下第一篇开始记录你的情绪之旅</p>
          </motion.div>
        )}

        <div className="space-y-3">
          {diaries.map((entry, index) => {
            const config = entry.mood ? MOOD_CONFIG[entry.mood] : null;
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                className={`bg-white rounded-3xl p-5 shadow-sm relative group ${
                  config ? 'border-l-4' : ''
                }`}
                style={config ? { borderLeftColor: 'currentColor' } : {}}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {config && <span className="text-xl">{config.emoji}</span>}
                    <span className="text-xs text-textSecondary">{formatDate(entry.createdAt)}</span>
                    {config && (
                      <span className="text-xs text-textSecondary/70">· {config.label}</span>
                    )}
                  </div>
                  <button
                    onClick={() => deleteDiary(entry.id)}
                    className="text-textSecondary opacity-0 group-hover:opacity-100 hover:text-rose-500 transition-opacity"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22" />
                    </svg>
                  </button>
                </div>
                <p className="font-serif text-textPrimary leading-relaxed whitespace-pre-wrap">
                  {entry.content}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
