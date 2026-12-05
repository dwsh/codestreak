import type { Block, Dir, Level, Pos, RunResult, State, Step, StepEvent } from './types';

export const MAX_STEPS = 500;
const DX = [0, 1, 0, -1];
const DZ = [-1, 0, 1, 0];
const key = (p: Pos) => `${p.x},${p.z}`;

export function parseLevel(level: Level): { start: State; floor: Set<string> } {
  const floor = new Set<string>();
  const gems: string[] = [];
  let start: Pos | null = null;
  level.map.forEach((row, z) =>
    [...row].forEach((ch, x) => {
      if (ch === ' ') return;
      floor.add(key({ x, z }));
      if (ch === 'G') gems.push(key({ x, z }));
      if (ch === 'S') start = { x, z };
    }),
  );
  if (!start) throw new Error(`Level ${level.id} has no start tile`);
  return { start: { pos: start, dir: level.startDir, gems }, floor };
}

export function countBlocks(program: Block[]): number {
  return program.reduce((n, b) => n + 1 + (b.kind === 'repeat' ? countBlocks(b.body) : 0), 0);
}

export { key };

export function run(level: Level, program: Block[]): RunResult {
  const { start, floor } = parseLevel(level);
  const steps: Step[] = [];
  let s: State = start;
  let fell = false;

  const exec = (blocks: Block[]): boolean => {
    for (const b of blocks) {
      if (fell) return false;
      if (steps.length >= MAX_STEPS) return false;
      if (b.kind === 'repeat') {
        for (let i = 0; i < b.times; i++) if (!exec(b.body)) return false;
        continue;
      }
      const r = apply(s, b, floor);
      s = r.state;
      steps.push({ blockId: b.id, event: r.event, state: s });
      if (r.event === 'fall') { fell = true; return false; }
    }
    return true;
  };
  exec(program);

  let outcome: RunResult['outcome'];
  if (fell) outcome = 'fell';
  else if (steps.length >= MAX_STEPS) outcome = 'tooLong';
  else outcome = s.gems.length === 0 ? 'success' : 'unfinished';

  let stars: RunResult['stars'] = 0;
  if (outcome === 'success') {
    stars = 1;
    if (countBlocks(program) <= level.par + 2) stars = 2;
    if (countBlocks(program) <= level.par) stars = 3;
  }
  return { steps, outcome, stars };
}

function apply(s: State, b: Block, floor: Set<string>): { state: State; event: StepEvent } {
  switch (b.kind) {
    case 'left':
    case 'right':
      return { state: { ...s, dir: ((s.dir + (b.kind === 'right' ? 1 : 3)) % 4) as Dir }, event: 'turn' };
    case 'move': {
      const pos = { x: s.pos.x + DX[s.dir], z: s.pos.z + DZ[s.dir] };
      return { state: { ...s, pos }, event: floor.has(key(pos)) ? 'move' : 'fall' };
    }
    case 'collect': {
      const k = key(s.pos);
      return s.gems.includes(k)
        ? { state: { ...s, gems: s.gems.filter((g) => g !== k) }, event: 'collect' }
        : { state: s, event: 'nothing' };
    }
    default:
      return { state: s, event: 'nothing' };
  }
}
