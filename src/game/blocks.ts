import type { Block, BlockKind } from '../engine/types';

export const BLOCK_META: Record<BlockKind, { label: string; icon: string; color: string; shade: string }> = {
  move: { label: 'Maju', icon: '⬆', color: '#FF8A3D', shade: '#D9691F' },
  left: { label: 'Belok kiri', icon: '↺', color: '#FF8A3D', shade: '#D9691F' },
  right: { label: 'Belok kanan', icon: '↻', color: '#FF8A3D', shade: '#D9691F' },
  collect: { label: 'Ambil', icon: '💎', color: '#22B8A6', shade: '#178A7C' },
  repeat: { label: 'Ulangi', icon: '🔁', color: '#8B5CF6', shade: '#6D3FD6' },
};

let seq = 0;
export function newBlock(kind: BlockKind): Block {
  const id = `blk-${Date.now().toString(36)}-${seq++}`;
  return kind === 'repeat' ? { id, kind, times: 2, body: [] } : { id, kind };
}

/** Immutable helpers over the program tree. `target` null means the root. */
export function insertInto(program: Block[], target: string | null, block: Block): Block[] {
  if (target === null) return [...program, block];
  return program.map((b) =>
    b.kind !== 'repeat' ? b : b.id === target ? { ...b, body: [...b.body, block] } : { ...b, body: insertInto(b.body, target, block) },
  );
}

export function removeBlock(program: Block[], id: string): Block[] {
  return program
    .filter((b) => b.id !== id)
    .map((b) => (b.kind === 'repeat' ? { ...b, body: removeBlock(b.body, id) } : b));
}

export function setTimes(program: Block[], id: string, times: number): Block[] {
  return program.map((b) =>
    b.kind !== 'repeat' ? b : b.id === id ? { ...b, times } : { ...b, body: setTimes(b.body, id, times) },
  );
}

export function contains(program: Block[], id: string): boolean {
  return program.some((b) => b.id === id || (b.kind === 'repeat' && contains(b.body, id)));
}
