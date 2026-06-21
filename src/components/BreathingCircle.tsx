import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BreathingCircleProps {
  isActive: boolean;
  onComplete: () => void;
  cycles?: number;
}

type BreathPhase = 'inhale' | 'hold' | 'exhale';

const PHASE_DURATIONS = {
  inhale: 4000,
  hold: 4000,
  exhale: 6000,
};

export function BreathingCircle({ isActive, onComplete, cycles = 3 }: BreathingCircleProps) {
  const [phase, setPhase] = useState<BreathPhase>('inhale');
  const [currentCycle, setCurrentCycle] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const nextPhase = useCallback(() => {
    setPhase((prev) => {
      if (prev === 'inhale') return 'hold';
      if (prev === 'hold') return 'exhale';
      return 'inhale';
    });
  }, []);

  useEffect(() => {
    if (!isActive || !isRunning) return;

    const timer = setTimeout(() => {
      if (phase === 'exhale') {
        if (currentCycle >= cycles - 1) {
          onComplete();
          setIsRunning(false);
          return;
        }
        setCurrentCycle((c) => c + 1);
      }
      nextPhase();
    }, PHASE_DURATIONS[phase]);

    return () => clearTimeout(timer);
  }, [isActive, isRunning, phase, currentCycle, cycles, nextPhase, onComplete]);

  useEffect(() => {
    if (isActive && !isRunning) {
      setIsRunning(true);
      setCurrentCycle(0);
      setPhase('inhale');
    }
  }, [isActive]);

  const getScale = () => {
    switch (phase) {
      case 'inhale': return 1.3;
      case 'hold': return 1.3;
      case 'exhale': return 1;
    }
  };

  const getBackground = () => {
    switch (phase) {
      case 'inhale': return 'from-accent/20 to-accent/5';
      case 'hold': return 'from-primary/20 to-primary/5';
      case 'exhale': return 'from-blue-400/20 to-blue-400/5';
    }
  };

  const getPhaseText = () => {
    switch (phase) {
      case 'inhale': return '吸气...';
      case 'hold': return '屏息...';
      case 'exhale': return '呼气...';
    }
  };

  const phaseDuration = PHASE_DURATIONS[phase];

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className={`w-64 h-64 rounded-full bg-gradient-to-br ${getBackground()} p-1 breathe-circle`}>
        <motion.div
          className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center"
          animate={{
            scale: getScale(),
            transition: {
              duration: phaseDuration / 1000,
              ease: phase === 'exhale' ? 'easeOut' : 'easeInOut',
            },
          }}
        >
          <AnimatePresence mode="wait">
            {isRunning ? (
              <motion.div
                key={phase}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-center"
              >
                <span className="text-2xl font-serif text-textPrimary block mb-2">
                  {getPhaseText()}
                </span>
                <span className="text-sm text-textSecondary">
                  第 {currentCycle + 1} / {cycles} 轮
                </span>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center"
              >
                <span className="text-2xl font-serif text-textPrimary">
                  点击开始
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Progress indicator */}
      <div className="mt-8 flex gap-2">
        {Array.from({ length: cycles }).map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-colors ${
              i <= currentCycle ? 'bg-primary' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
