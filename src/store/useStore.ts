import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MoodType, MoodRecord, DiaryEntry, CheckInRecord, Achievement } from '../data/types';
import { ACHIEVEMENTS } from '../data/types';

interface AppState {
  // Mood
  currentMood: MoodType | null;
  moodHistory: MoodRecord[];

  // Diary
  diaries: DiaryEntry[];

  // Check-in
  checkIns: CheckInRecord[];

  // Achievements
  achievements: Achievement[];

  // Today's therapy count
  todayTherapyCount: number;
  lastTherapyDate: string;
  totalMinutes: number;

  // Sounds played tracking
  playedSounds: string[];
  breathingCount: number;
  meditationCount: number;

  // Computed
  streak: number;
  todayMinutes: number;

  // Actions
  setCurrentMood: (mood: MoodType | null) => void;
  addMoodRecord: (record: Omit<MoodRecord, 'id' | 'timestamp'>) => void;
  addDiary: (diary: Omit<DiaryEntry, 'id' | 'createdAt'>) => void;
  deleteDiary: (id: string) => void;
  checkIn: (date: string, moodType: string) => void;
  unlockAchievement: (id: string) => void;
  incrementTherapyCount: (minutes?: number) => void;
  resetTherapyCountIfNewDay: () => void;
  markSoundPlayed: (soundId: string) => void;
  incrementBreathing: () => void;
  incrementMeditation: () => void;
  computeStreak: () => number;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentMood: null,
      moodHistory: [],

      diaries: [],

      checkIns: [],

      achievements: ACHIEVEMENTS.map(a => ({ ...a, unlockedAt: undefined } as any)),

      todayTherapyCount: 0,
      lastTherapyDate: '',
      totalMinutes: 0,

      playedSounds: [],
      breathingCount: 0,
      meditationCount: 0,

      streak: 0,
      todayMinutes: 0,

      setCurrentMood: (mood) => {
        set({ currentMood: mood });
        // Mark check-in for today
        const today = new Date().toISOString().split('T')[0];
        get().checkIn(today, mood || 'calm');
      },

      addMoodRecord: (record) => set((state) => ({
        moodHistory: [
          ...state.moodHistory,
          {
            ...record,
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
          },
        ],
      })),

      addDiary: (diary) => set((state) => ({
        diaries: [
          {
            ...diary,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
          },
          ...state.diaries,
        ],
      })),

      deleteDiary: (id) => set((state) => ({
        diaries: state.diaries.filter(d => d.id !== id),
      })),

      checkIn: (date, moodType) => set((state) => {
        const existing = state.checkIns.find(c => c.date === date);
        if (existing) {
          return {
            checkIns: state.checkIns.map(c =>
              c.date === date
                ? { ...c, completed: true, moodTypes: Array.from(new Set([...c.moodTypes, moodType])) }
                : c
            ),
          };
        }
        return {
          checkIns: [
            ...state.checkIns,
            { date, completed: true, moodTypes: [moodType] },
          ],
        };
      }),

      unlockAchievement: (id) => set((state) => ({
        achievements: state.achievements.map(a =>
          a.id === id && !a.unlockedAt
            ? { ...a, unlockedAt: new Date().toISOString() }
            : a
        ),
      })),

      incrementTherapyCount: (minutes = 3) => {
        const today = new Date().toDateString();
        const state = get();
        const newTotal = state.totalMinutes + minutes;

        if (state.lastTherapyDate !== today) {
          set({
            todayTherapyCount: 1,
            lastTherapyDate: today,
            todayMinutes: minutes,
            totalMinutes: newTotal,
          });
        } else {
          set({
            todayTherapyCount: state.todayTherapyCount + 1,
            todayMinutes: state.todayMinutes + minutes,
            totalMinutes: newTotal,
          });
        }

        // Check achievements
        if (newTotal >= 600) get().unlockAchievement('zen-master');
      },

      resetTherapyCountIfNewDay: () => {
        const today = new Date().toDateString();
        const state = get();
        if (state.lastTherapyDate !== today) {
          set({ todayTherapyCount: 0, todayMinutes: 0, lastTherapyDate: today });
        }
      },

      markSoundPlayed: (soundId) => {
        const state = get();
        if (!state.playedSounds.includes(soundId)) {
          set({ playedSounds: [...state.playedSounds, soundId] });
          if (state.playedSounds.length + 1 >= 6) {
            get().unlockAchievement('sound-enthusiast');
          }
        }
      },

      incrementBreathing: () => {
        const state = get();
        set({ breathingCount: state.breathingCount + 1 });
        if (state.breathingCount + 1 >= 5) {
          get().unlockAchievement('calm-breath');
        }
      },

      incrementMeditation: () => {
        const state = get();
        set({ meditationCount: state.meditationCount + 1 });
        if (state.meditationCount + 1 >= 5) {
          get().unlockAchievement('zen-member');
        }
        if (state.meditationCount + 1 === 1) {
          get().unlockAchievement('first-step');
        }
      },

      computeStreak: () => {
        const state = get();
        const today = new Date();
        let streak = 0;

        for (let i = 0; i < 365; i++) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          const checkIn = state.checkIns.find(c => c.date === dateStr);

          if (checkIn?.completed) {
            streak++;
          } else if (i > 0) {
            break;
          }
        }

        return streak;
      },
    }),
    {
      name: 'niuma-healing-storage',
      partialize: (state) => ({
        currentMood: state.currentMood,
        moodHistory: state.moodHistory,
        diaries: state.diaries,
        checkIns: state.checkIns,
        achievements: state.achievements,
        todayTherapyCount: state.todayTherapyCount,
        lastTherapyDate: state.lastTherapyDate,
        totalMinutes: state.totalMinutes,
        todayMinutes: state.todayMinutes,
        playedSounds: state.playedSounds,
        breathingCount: state.breathingCount,
        meditationCount: state.meditationCount,
      }),
    }
  )
);
