import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { Meditation, Soundscape } from '../data/types';
import { formatDuration } from '../utils/recommend';

interface TherapyCardProps {
  type: 'meditation' | 'soundscape';
  item: Meditation | Soundscape;
  index?: number;
}

const sceneLabels: Record<string, string> = {
  meeting: '会议前',
  overtime: '加班后',
  lunch: '午休',
  sleep: '睡前',
  commute: '通勤',
};

export function TherapyCard({ type, item, index = 0 }: TherapyCardProps) {
  const isMeditation = type === 'meditation';
  const meditation = item as Meditation;
  const soundscape = item as Soundscape;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
    >
      <Link
        to={isMeditation ? `/meditation/${meditation.id}` : `/soundscape/${soundscape.id}`}
        className="card block overflow-hidden"
      >
        <div className={`relative h-32 -mx-5 -mt-5 mb-4 overflow-hidden bg-gradient-to-br ${
          isMeditation ? `${meditation.visualTheme.from} ${meditation.visualTheme.to}` : `${soundscape.visualTheme.from} ${soundscape.visualTheme.to}`
        }`}>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-5xl opacity-90">
              {isMeditation ? meditation.visualTheme.emoji : soundscape.icon}
            </span>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          {isMeditation && (
            <span className="absolute bottom-2 left-3 text-xs text-white bg-black/30 px-2 py-1 rounded">
              {sceneLabels[meditation.scene] || meditation.sceneLabel || meditation.scene}
            </span>
          )}
        </div>

        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h3 className="font-serif font-bold text-textPrimary mb-1">
              {isMeditation ? meditation.title : soundscape.name}
            </h3>
            <p className="text-sm text-textSecondary line-clamp-2 mb-2">
              {isMeditation ? meditation.description : soundscape.description}
            </p>
            <div className="flex items-center gap-2 text-xs text-textSecondary">
              {isMeditation ? (
                <span>{formatDuration(meditation.duration)}</span>
              ) : (
                <span>循环播放</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
