export type SoundType =
  | 'rain' | 'waves' | 'forest' | 'cafe' | 'fire' | 'wind'
  | 'thunder' | 'stream' | 'bowl' | 'bells' | 'birds' | 'piano';

export interface VisualTheme {
  from: string;
  to: string;
  emoji: string;
}

export interface Soundscape {
  id: string;
  type: SoundType;
  name: string;
  icon: string;
  description: string;
  visualTheme: VisualTheme;
}

export interface Meditation {
  id: string;
  title: string;
  description: string;
  duration: number;
  scene: string;
  sceneLabel: string;
  visualTheme: VisualTheme;
}

export interface Quote {
  id: string;
  content: string;
  author?: string;
  mood?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  condition?: string;
  unlockedAt?: string;
}

export interface MoodOption {
  id: MoodType;
  label: string;
  emoji: string;
  gradient: string;
  bg: string;
  textColor: string;
}

export type MoodType = 'happy' | 'calm' | 'sad' | 'angry' | 'anxiety' | 'tired' | 'numb' | 'exhausted';

export interface MoodRecord {
  id: string;
  mood: MoodType;
  note?: string;
  timestamp: string;
}

export interface DiaryEntry {
  id: string;
  content: string;
  mood?: MoodType;
  createdAt: string;
}

export interface CheckInRecord {
  date: string;
  completed: boolean;
  moodTypes: string[];
}

export const MOOD_CONFIG: Record<MoodType, MoodOption> = {
  happy: {
    id: 'happy',
    label: '开心',
    emoji: '😊',
    gradient: 'from-yellow-200 to-orange-200',
    bg: 'bg-yellow-50',
    textColor: 'text-amber-700'
  },
  calm: {
    id: 'calm',
    label: '平静',
    emoji: '🌿',
    gradient: 'from-emerald-200 to-teal-200',
    bg: 'bg-emerald-50',
    textColor: 'text-emerald-700'
  },
  sad: {
    id: 'sad',
    label: '低落',
    emoji: '😔',
    gradient: 'from-blue-300 to-indigo-300',
    bg: 'bg-blue-50',
    textColor: 'text-blue-700'
  },
  angry: {
    id: 'angry',
    label: '烦躁',
    emoji: '😤',
    gradient: 'from-red-300 to-orange-300',
    bg: 'bg-red-50',
    textColor: 'text-red-700'
  },
  anxiety: {
    id: 'anxiety',
    label: '焦虑',
    emoji: '😰',
    gradient: 'from-orange-300 to-rose-300',
    bg: 'bg-orange-50',
    textColor: 'text-orange-700'
  },
  tired: {
    id: 'tired',
    label: '疲惫',
    emoji: '😫',
    gradient: 'from-purple-300 to-pink-300',
    bg: 'bg-purple-50',
    textColor: 'text-purple-700'
  },
  numb: {
    id: 'numb',
    label: '麻木',
    emoji: '😶',
    gradient: 'from-slate-300 to-gray-400',
    bg: 'bg-slate-50',
    textColor: 'text-slate-700'
  },
  exhausted: {
    id: 'exhausted',
    label: '崩溃',
    emoji: '💔',
    gradient: 'from-rose-300 to-pink-400',
    bg: 'bg-rose-50',
    textColor: 'text-rose-700'
  }
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-step',
    title: '第一步',
    description: '开始你的第一次疗愈',
    icon: '🌱',
    condition: '完成第一次冥想或呼吸练习'
  },
  {
    id: 'week-warrior',
    title: '一周勇士',
    description: '连续7天都有使用',
    icon: '🏅',
    condition: '连续使用7天'
  },
  {
    id: 'zen-member',
    title: '禅意十足',
    description: '完成5次冥想',
    icon: '🧘',
    condition: '使用冥想功能5次'
  },
  {
    id: 'calm-breath',
    title: '呼吸大师',
    description: '完成5次呼吸练习',
    icon: '🌬️',
    condition: '使用呼吸练习5次'
  },
  {
    id: 'sound-enthusiast',
    title: '环境音爱好者',
    description: '尝试不同类型的环境音',
    icon: '🎵',
    condition: '播放6种不同的环境音'
  },
  {
    id: 'early-bird',
    title: '早起的鸟',
    description: '在清晨完成练习',
    icon: '🌅',
    condition: '早上6点到9点间使用'
  },
  {
    id: 'night-owl',
    title: '夜猫子',
    description: '在夜晚使用助眠',
    icon: '🌙',
    condition: '晚上10点后使用环境音'
  },
  {
    id: 'relaxed-sleeper',
    title: '放松的睡眠',
    description: '使用睡眠辅助功能',
    icon: '😴',
    condition: '定时播放环境音超过20分钟'
  },
  {
    id: 'diary-beginner',
    title: '日记本新手',
    description: '写下第一篇日记',
    icon: '📔',
    condition: '完成第一篇日记'
  },
  {
    id: 'zen-master',
    title: '禅意大师',
    description: '累计使用超过10小时',
    icon: '☯️',
    condition: '累计使用600分钟'
  }
];
