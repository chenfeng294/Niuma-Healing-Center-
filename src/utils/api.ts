const BASE_URL = import.meta.env.VITE_API_URL || "/api";

export async function fetchAPI<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(BASE_URL + url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "请求失败" }));
    throw new Error(error.error || error.message || "请求失败");
  }

  return response.json();
}

export interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface MoodRecord {
  id: number;
  user_id: number;
  mood: number;
  note?: string;
  created_at: string;
}

export interface DiaryEntry {
  id: number;
  user_id: number;
  title: string;
  content: string;
  mood?: number;
  created_at: string;
}

export interface Meditation {
  id: number;
  title: string;
  description: string;
  duration: number;
  category: string;
  audio_url: string;
  image_url: string;
}

export interface Soundscape {
  id: number;
  title: string;
  description: string;
  category: string;
  audio_url: string;
  image_url: string;
}

export interface Quote {
  id: number;
  content: string;
  author?: string;
  category: string;
}

export interface CommunityPost {
  id: number;
  user_id: number;
  content: string;
  mood?: number;
  likes: number;
  created_at: string;
}

export interface TherapyReport {
  id: number;
  user_id: number;
  period: string;
  avg_mood: number;
  mood_trend: Array<{ date: string; mood: number }>;
  insights: string;
  created_at: string;
}

export const api = {
  health: () => fetchAPI<{ status: string }>("/health"),

  users: {
    create: (data: { username: string; email: string }) =>
      fetchAPI<User>("/users", { method: "POST", body: JSON.stringify(data) }),
    get: (id: number) => fetchAPI<User>("/users/" + id),
  },

  moods: {
    record: (data: { user_id: number; mood: number; note?: string }) =>
      fetchAPI<MoodRecord>("/moods", { method: "POST", body: JSON.stringify(data) }),
    get: (user_id: number, days?: number) =>
      fetchAPI<MoodRecord[]>("/moods/" + user_id + (days ? "?days=" + days : "")),
  },

  diary: {
    create: (data: { user_id: number; title: string; content: string; mood?: number }) =>
      fetchAPI<DiaryEntry>("/diary", { method: "POST", body: JSON.stringify(data) }),
    list: (user_id: number) =>
      fetchAPI<DiaryEntry[]>("/diary/" + user_id),
    detail: (id: number) =>
      fetchAPI<DiaryEntry>("/diary/detail/" + id),
    update: (id: number, data: Partial<{ title: string; content: string; mood: number }>) =>
      fetchAPI<DiaryEntry>("/diary/" + id, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      fetchAPI<{ message: string }>("/diary/" + id, { method: "DELETE" }),
  },

  meditations: {
    list: (category?: string) =>
      fetchAPI<Meditation[]>("/meditations" + (category ? "?category=" + category : "")),
    get: (id: number) =>
      fetchAPI<Meditation>("/meditations/" + id),
  },

  soundscapes: {
    list: (category?: string) =>
      fetchAPI<Soundscape[]>("/soundscapes" + (category ? "?category=" + category : "")),
    get: (id: number) =>
      fetchAPI<Soundscape>("/soundscapes/" + id),
  },

  quotes: {
    list: (category?: string) =>
      fetchAPI<Quote[]>("/quotes" + (category ? "?category=" + category : "")),
    random: () =>
      fetchAPI<Quote>("/quotes/random"),
  },

  community: {
    posts: {
      create: (data: { user_id: number; content: string; mood?: number }) =>
        fetchAPI<CommunityPost>("/community/posts", { method: "POST", body: JSON.stringify(data) }),
      list: () =>
        fetchAPI<CommunityPost[]>("/community/posts"),
      like: (post_id: number, user_id: number) =>
        fetchAPI<{ likes: number }>("/community/posts/" + post_id + "/like", {
          method: "POST",
          body: JSON.stringify({ user_id }),
        }),
    },
  },

  report: {
    get: (user_id: number, period?: string) =>
      fetchAPI<TherapyReport>("/report/" + user_id + (period ? "?period=" + period : "")),
  },
};