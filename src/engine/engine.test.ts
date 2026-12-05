import { describe, expect, it } from 'vitest';
import { countBlocks, run } from './engine';
import { LEVELS } from './levels';
import type { Block } from './types';

let n = 0;
const b = (kind: 'move' | 'left' | 'right' | 'collect'): Block => ({ id: `b${n++}`, kind });
const rep = (times: number, body: Block[]): Block => ({ id: `b${n++}`, kind: 'repeat', times, body });
const lv = (id: string) => LEVELS.find((l) => l.id === id)!;
const M = () => b('move'), C = () => b('collect'), R = () => b('right'), L = () => b('left');

const solutions: Record<string, () => Block[]> = {
  '1-1': () => [M(), M(), C()],
  '1-2': () => [M(), M(), M(), C()],
  '1-3': () => [M(), M(), R(), M(), M(), C()],
  '1-4': () => [M(), M(), C(), M(), M(), C()],
  '1-5': () => [rep(6, [M()]), C()],
  '1-6': () => [rep(4, [M(), C()])],
  '1-7': () => [rep(3, [M(), R(), M(), L()]), M(), C()],
  '1-8': () => [rep(3, [rep(3, [M()]), C(), R()])],
};

describe('levels', () => {
  for (const level of LEVELS) {
    it(`${level.id} is solvable at par for 3 stars`, () => {
      const prog = solutions[level.id]();
      expect(countBlocks(prog)).toBe(level.par);
      const r = run(level, prog);
      expect(r.outcome).toBe('success');
      expect(r.stars).toBe(3);
    });
  }
});

describe('engine', () => {
  it('falls off the edge', () => {
    const r = run(lv('1-1'), [M(), M(), M()]);
    expect(r.outcome).toBe('fell');
    expect(r.steps.at(-1)!.event).toBe('fall');
  });
  it('reports unfinished when gems remain', () => {
    expect(run(lv('1-1'), [M(), M()]).outcome).toBe('unfinished');
  });
  it('collect on empty tile does nothing', () => {
    expect(run(lv('1-1'), [C()]).steps[0].event).toBe('nothing');
  });
  it('fewer stars for longer programs', () => {
    const r = run(lv('1-5'), [M(), M(), M(), M(), M(), M(), C()]);
    expect(r.outcome).toBe('success');
    expect(r.stars).toBe(1);
  });
  it('stops runaway loops', () => {
    const r = run(lv('1-8'), [rep(1000, [R()])]);
    expect(r.outcome).toBe('tooLong');
  });
  it('records the block id for each step, including inside loops', () => {
    const inner = M();
    const r = run(lv('1-5'), [rep(2, [inner])]);
    expect(r.steps.map((s) => s.blockId)).toEqual([inner.id, inner.id]);
    expect(r.steps[1].state.pos).toEqual({ x: 2, z: 0 });
  });
});
