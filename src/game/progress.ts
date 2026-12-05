import { useCallback, useEffect, useState } from 'react';

export interface Progress {
  stars: Record<string, number>;
  xp: number;
  streak: number;
  lastPlayed: string | null; // YYYY-MM-DD local
  todayXp: number;
  week: string[]; // days played, last 7
}

export const DAILY_GOAL = 30;
const KEY = 'codestreak.progress.v1';
const empty: Progress = { stars: {}, xp: 0, streak: 0, lastPlayed: null, todayXp: 0, week: [] };

export function today(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

export function load(): Progress {
  try {
    const p = { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } as Progress;
    return normalize(p, today());
  } catch {
    return empty;
  }
}

/** Drop a broken streak and reset today's XP when the day changes. */
export function normalize(p: Progress, day: string): Progress {
  if (!p.lastPlayed || p.lastPlayed === day) return p;
  const gap = dayDiff(p.lastPlayed, day);
  return { ...p, todayXp: 0, streak: gap > 1 ? 0 : p.streak };
}

/** Record a finished level. Pure so it can be tested. */
export function recordWin(p: Progress, levelId: string, stars: number, day: string): { next: Progress; xpGained: number } {
  const prev = p.stars[levelId] ?? 0;
  const xpGained = 10 + Math.max(0, stars - prev) * 5;
  const n = normalize(p, day);
  const streak = n.lastPlayed === day ? n.streak : n.streak + 1;
  const week = [...new Set([...n.week, day])].sort().slice(-7);
  return {
    xpGained,
    next: {
      ...n,
      stars: { ...n.stars, [levelId]: Math.max(prev, stars) },
      xp: n.xp + xpGained,
      todayXp: n.todayXp + xpGained,
      streak,
      lastPlayed: day,
      week,
    },
  };
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* storage unavailable */ } }, [progress]);
  const win = useCallback((levelId: string, stars: number) => {
    const r = recordWin(progress, levelId, stars, today());
    setProgress(r.next);
    return r.xpGained;
  }, [progress]);
  return { progress, win };
}
