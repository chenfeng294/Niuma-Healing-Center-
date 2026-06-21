import type { MoodType, Meditation, Soundscape } from '../data/types';

interface RecommendParams {
  moodType: MoodType;
  timeSlot: string;
  history: string[];
  meditations: Meditation[];
  soundscapes: Soundscape[];
}

export function recommend({ moodType, timeSlot, history, meditations, soundscapes }: RecommendParams) {
  const results: Array<{ type: 'meditation' | 'soundscape'; item: Meditation | Soundscape; score: number }> = [];

  // Score meditations
  meditations.forEach(med => {
    let score = 0;

    // Mood type match (40%)
    const moodSceneMap: Partial<Record<MoodType, string[]>> = {
      anxiety: ['overtime', 'meeting', 'sleep'],
      exhausted: ['overtime', 'sleep', 'lunch'],
      angry: ['sleep', 'overtime', 'commute'],
      sad: ['sleep', 'overtime', 'lunch'],
      numb: ['commute', 'lunch', 'overtime'],
      tired: ['lunch', 'sleep', 'overtime'],
      calm: ['commute', 'lunch', 'meeting'],
      happy: ['lunch', 'commute', 'meeting'],
    };

    if (moodSceneMap[moodType]?.includes(med.scene)) {
      score += 40;
    }

    // Duration match (20%)
    if (timeSlot === 'work' && med.duration <= 300) {
      score += 20;
    } else if (timeSlot === 'night' && med.duration >= 420) {
      score += 20;
    } else if (timeSlot === 'break' && med.duration <= 240) {
      score += 20;
    }

    // History preference (25%)
    if (!history.includes(med.id)) {
      score += 25;
    }

    // Time scene match (15%)
    if (
      (timeSlot === 'night' && med.scene === 'sleep') ||
      (timeSlot === 'work' && med.scene !== 'sleep') ||
      (timeSlot === 'break' && med.scene === 'lunch')
    ) {
      score += 15;
    }

    results.push({ type: 'meditation', item: med, score });
  });

  // Score soundscapes
  soundscapes.forEach(sound => {
    let score = 0;

    // Time scene match
    if (timeSlot === 'night' || timeSlot === 'sleep') {
      if (['sound-1', 'sound-2', 'sound-6'].includes(sound.id)) {
        score += 40;
      }
    } else if (timeSlot === 'work') {
      if (sound.id === 'sound-4') {
        score += 40;
      }
    } else {
      score += 20;
    }

    // History preference (25%)
    if (!history.includes(sound.id)) {
      score += 25;
    }

    // Duration consideration (35%)
    score += 35;

    results.push({ type: 'soundscape', item: sound, score });
  });

  // Sort by score and return top 5
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getTimeSlotLabel(slot: string): string {
  switch (slot) {
    case 'night': return '夜深了';
    case 'work': return '工作中';
    case 'break': return '休息时';
    default: return '';
  }
}
