export type Dir = 0 | 1 | 2 | 3; // 0 utara (-z), 1 timur (+x), 2 selatan (+z), 3 barat (-x)

export type Block =
  | { id: string; kind: 'move' }
  | { id: string; kind: 'left' }
  | { id: string; kind: 'right' }
  | { id: string; kind: 'collect' }
  | { id: string; kind: 'repeat'; times: number; body: Block[] };

export type BlockKind = Block['kind'];

export interface Level {
  id: string;
  world: number;
  title: string;
  goal: string;
  hint: string;
  /** Rows of tiles: '.' floor, ' ' void, 'G' gem on floor, 'S' start on floor. */
  map: string[];
  startDir: Dir;
  /** Blocks the tray offers in this level. */
  tray: BlockKind[];
  /** Block count at or under this earns the third star. */
  par: number;
}

export interface Pos { x: number; z: number }

export interface State {
  pos: Pos;
  dir: Dir;
  gems: string[]; // keys "x,z" of gems still on the board
}

export type StepEvent = 'move' | 'turn' | 'collect' | 'bump' | 'fall' | 'nothing';

export interface Step {
  blockId: string;
  event: StepEvent;
  state: State;
}

export type Outcome = 'success' | 'fell' | 'unfinished' | 'tooLong';

export interface RunResult {
  steps: Step[];
  outcome: Outcome;
  stars: 0 | 1 | 2 | 3;
}
