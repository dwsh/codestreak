import { useEffect, useMemo, useRef, useState } from 'react';
import { parseLevel, run } from '../engine/engine';
import type { Block, BlockKind, Level, RunResult, StepEvent } from '../engine/types';
import { BLOCK_META, contains, insertInto, newBlock, removeBlock, setTimes } from '../game/blocks';
import { Stage } from '../game/Stage';

const STEP_MS = 480;

const FAIL_TEXT: Record<string, string> = {
  fell: 'Ups, Kotak jatuh! Coba hitung langkahnya lagi.',
  unfinished: 'Hampir! Masih ada permata yang belum diambil.',
  tooLong: 'Programnya berjalan terlalu lama. Cek angka di "Ulangi".',
};

interface Props {
  level: Level;
  index: number;
  total: number;
  streak: number;
  onExit: () => void;
  onWin: (r: RunResult, blocks: number) => void;
}

export function Playground({ level, index, total, streak, onExit, onWin }: Props) {
  const start = useMemo(() => parseLevel(level).start, [level]);
  const [program, setProgram] = useState<Block[]>([]);
  const [target, setTarget] = useState<string | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [cursor, setCursor] = useState(-1); // index into result.steps
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const step = result && cursor >= 0 ? result.steps[cursor] : null;
  const state = step?.state ?? start;
  const event: StepEvent | null = step?.event ?? null;
  const busy = playing || (result !== null && cursor < result.steps.length - 1 && cursor >= 0);

  const finish = (r: RunResult) => {
    setPlaying(false);
    if (r.outcome === 'success') window.setTimeout(() => onWin(r, countAll(program)), 500);
    else setMessage(FAIL_TEXT[r.outcome]);
  };

  useEffect(() => {
    if (!playing || !result) return;
    if (cursor >= result.steps.length - 1) { finish(result); return; }
    timer.current = window.setTimeout(() => setCursor((c) => c + 1), cursor < 0 ? 150 : STEP_MS);
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, cursor, result]);

  const reset = () => { setPlaying(false); setResult(null); setCursor(-1); setMessage(null); };
  const edit = (p: Block[]) => { reset(); setProgram(p); };

  const onRun = () => {
    if (program.length === 0) { setMessage('Tambahkan blok dulu, ya!'); return; }
    const r = run(level, program);
    setMessage(null); setResult(r); setCursor(-1); setPlaying(true);
  };
  const onStep = () => {
    if (program.length === 0) return;
    const r = result ?? run(level, program);
    if (!result) setResult(r);
    setPlaying(false); setMessage(null);
    const next = cursor + 1;
    if (next >= r.steps.length) { if (r.steps.length === 0) finish(r); return; }
    setCursor(next);
    if (next === r.steps.length - 1) window.setTimeout(() => finish(r), STEP_MS);
  };

  const add = (kind: BlockKind) => {
    const b = newBlock(kind);
    const t = target && contains(program, target) ? target : null;
    edit(insertInto(program, t, b));
    if (kind === 'repeat') setTarget(b.id);
  };

  return (
    <div className="play">
      <header className="play-top">
        <button className="icon-btn" onClick={onExit} aria-label="Keluar">✕</button>
        <div className="bar"><div style={{ width: `${((index + 1) / total) * 100}%` }} /></div>
        <span className="pill">🔥 {streak}</span>
      </header>

      <section className="stage-wrap">
        <div className="goal card glass">
          <small>Level {level.id} · {level.title}</small>
          <strong>{level.goal}</strong>
        </div>
        <Stage level={level} state={state} event={event} streak={streak} />
        <button className="hint-btn" onClick={() => setShowHint((s) => !s)} aria-label="Petunjuk">💡</button>
        {showHint && <div className="hint card glass">🟧 {level.hint}</div>}
        {message && <div className="toast" role="status">{message}</div>}
      </section>

      <section className="code card">
        <div className="code-head">
          <h3>Programku</h3>
          <span className="muted">{countAll(program)} blok · target {level.par}</span>
        </div>
        <div
          className={`program ${target === null ? 'is-target' : ''}`}
          onClick={() => setTarget(null)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); const k = e.dataTransfer.getData('text/kind') as BlockKind; if (k) { const b = newBlock(k); edit(insertInto(program, null, b)); } }}
        >
          {program.length === 0 && <p className="empty">Ketuk atau seret blok ke sini ⬇</p>}
          <BlockList blocks={program} activeId={step?.blockId} target={target} setTarget={setTarget}
            onRemove={(id) => edit(removeBlock(program, id))}
            onTimes={(id, n) => edit(setTimes(program, id, n))}
            onDropInto={(id, k) => edit(insertInto(program, id, newBlock(k)))} />
        </div>
      </section>

      <section className="tray">
        {level.tray.map((k) => (
          <button key={k} className="block chip" draggable
            onDragStart={(e) => e.dataTransfer.setData('text/kind', k)}
            style={{ ['--c' as string]: BLOCK_META[k].color, ['--s' as string]: BLOCK_META[k].shade }}
            onClick={() => add(k)}>
            <span>{BLOCK_META[k].icon}</span>{BLOCK_META[k].label}
          </button>
        ))}
      </section>

      <footer className="controls">
        <button className="btn ghost" onClick={() => { reset(); }} disabled={!result}>↺ Ulang</button>
        <button className="btn ghost" onClick={onStep} disabled={playing}>⏭ Langkah</button>
        <button className="btn primary" onClick={onRun} disabled={busy}>▶ Jalankan</button>
        <button className="btn ghost" onClick={() => edit([])} disabled={program.length === 0}>🗑</button>
      </footer>
    </div>
  );
}

function countAll(p: Block[]): number {
  return p.reduce((n, b) => n + 1 + (b.kind === 'repeat' ? countAll(b.body) : 0), 0);
}

interface ListProps {
  blocks: Block[];
  activeId?: string;
  target: string | null;
  setTarget: (id: string | null) => void;
  onRemove: (id: string) => void;
  onTimes: (id: string, n: number) => void;
  onDropInto: (id: string, k: BlockKind) => void;
}

function BlockList({ blocks, ...p }: ListProps) {
  return (
    <ol className="blocks">
      {blocks.map((b) => {
        const m = BLOCK_META[b.kind];
        const style = { ['--c' as string]: m.color, ['--s' as string]: m.shade };
        const active = p.activeId === b.id ? ' active' : '';
        if (b.kind !== 'repeat') {
          return (
            <li key={b.id} className={`block${active}`} style={style}>
              <span>{m.icon}</span>{m.label}
              <button className="x" onClick={(e) => { e.stopPropagation(); p.onRemove(b.id); }} aria-label="Hapus">✕</button>
            </li>
          );
        }
        return (
          <li key={b.id} className={`loop${p.target === b.id ? ' is-target' : ''}`} style={style}
            onClick={(e) => { e.stopPropagation(); p.setTarget(b.id); }}
            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onDrop={(e) => { e.preventDefault(); e.stopPropagation(); const k = e.dataTransfer.getData('text/kind') as BlockKind; if (k) p.onDropInto(b.id, k); }}>
            <div className="loop-head">
              <span>{m.icon}</span>{m.label}
              <button className="stepper" onClick={(e) => { e.stopPropagation(); p.onTimes(b.id, Math.max(1, b.times - 1)); }} aria-label="Kurangi">−</button>
              <b>{b.times}×</b>
              <button className="stepper" onClick={(e) => { e.stopPropagation(); p.onTimes(b.id, Math.min(9, b.times + 1)); }} aria-label="Tambah">+</button>
              <button className="x" onClick={(e) => { e.stopPropagation(); p.onRemove(b.id); }} aria-label="Hapus">✕</button>
            </div>
            <div className="loop-body">
              {b.body.length === 0 && <p className="empty small">{p.target === b.id ? 'Blok baru masuk ke sini' : 'Ketuk untuk mengisi'}</p>}
              <BlockList blocks={b.body} {...p} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
