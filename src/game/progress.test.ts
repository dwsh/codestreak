import { describe, expect, it } from 'vitest';
import { recordWin, normalize, type Progress } from './progress';

const base: Progress = { stars: {}, xp: 0, streak: 0, lastPlayed: null, todayXp: 0, week: [] };

describe('progress', () => {
  it('starts a streak on first win', () => {
    const { next } = recordWin(base, '1-1', 3, '2026-12-06');
    expect(next.streak).toBe(1);
    expect(next.xp).toBe(25);
  });
  it('extends streak on the next day, not twice in one day', () => {
    let p = recordWin(base, '1-1', 1, '2026-12-06').next;
    p = recordWin(p, '1-2', 1, '2026-12-06').next;
    expect(p.streak).toBe(1);
    p = recordWin(p, '1-3', 1, '2026-12-07').next;
    expect(p.streak).toBe(2);
    expect(p.todayXp).toBe(15);
  });
  it('breaks the streak after a missed day', () => {
    const p = recordWin(base, '1-1', 1, '2026-12-01').next;
    expect(normalize(p, '2026-12-03').streak).toBe(0);
    expect(recordWin(p, '1-2', 1, '2026-12-03').next.streak).toBe(1);
  });
  it('only gives star XP for improvement', () => {
    const p = recordWin(base, '1-1', 3, '2026-12-06').next;
    expect(recordWin(p, '1-1', 3, '2026-12-06').xpGained).toBe(10);
  });
});
