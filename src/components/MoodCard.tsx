import { motion } from 'framer-motion';
import type { MoodType } from '../data/types';
import { MOOD_CONFIG } from '../data/types';

interface MoodCardProps {
  moodType: MoodType;
  isSelected?: boolean;
  onClick: () => void;
  index?: number;
}

export function MoodCard({ moodType, isSelected, onClick, index = 0 }: MoodCardProps) {
  const config = MOOD_CONFIG[moodType];

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      onClick={onClick}
      className={`mood-card p-5 rounded-card text-left w-full
        ${isSelected ? 'ring-2 ring-primary bg-primary/5' : 'bg-white'}
      `}
    >
      <div className="flex items-start gap-4">
        <span className="text-4xl">{config.emoji}</span>
        <div className="flex-1">
          <h3 className="font-serif font-bold text-lg text-textPrimary mb-1">
            {config.label}
          </h3>
          <p className="text-sm text-textSecondary">
            点击选择这个心情
          </p>
        </div>
        {isSelected && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-6 h-6 rounded-full bg-primary flex items-center justify-center"
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </motion.span>
        )}
      </div>
    </motion.button>
  );
}
