import { useMemo } from 'react';

interface Props {
  stars: number;
  xp: number;
  streak: number;
  blocks: number;
  par: number;
  hasNext: boolean;
  onNext: () => void;
  onRetry: () => void;
  onHome: () => void;
}

const COLORS = ['#FF8A3D', '#8B5CF6', '#FFC83D', '#22B8A6', '#4FD1FF'];

export function Complete({ stars, xp, streak, blocks, par, hasNext, onNext, onRetry, onHome }: Props) {
  const confetti = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 0.8, color: COLORS[i % COLORS.length], rot: Math.random() * 360,
  })), []);
  const reasons = ['Selesai!', 'Program rapi', `Pas target (${par} blok)`];
  return (
    <div className="complete">
      {confetti.map((c, i) => (
        <i key={i} className="confetti" style={{ left: `${c.left}%`, animationDelay: `${c.delay}s`, background: c.color, rotate: `${c.rot}deg` }} />
      ))}
      <div className="cheer"><span className="logo-cube big" /></div>
      <h1>Level selesai!</h1>
      <div className="stars">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`star ${i < stars ? 'on' : ''}`} style={{ animationDelay: `${0.2 + i * 0.25}s` }}>
            <span>★</span><small>{reasons[i]}</small>
          </div>
        ))}
      </div>
      <p className="muted-dark">Kamu pakai {blocks} blok{stars < 3 ? `. Bisa lebih pendek? Targetnya ${par}.` : '. Sempurna!'}</p>
      <div className="rewards">
        <div className="reward"><b>+{xp}</b><small>XP</small></div>
        <div className="reward"><b>🔥 {streak}</b><small>hari beruntun</small></div>
      </div>
      <div className="complete-actions">
        {stars < 3 && <button className="btn ghost-dark" onClick={onRetry}>Coba lagi</button>}
        <button className="btn primary big" onClick={hasNext ? onNext : onHome}>{hasNext ? 'Lanjut →' : 'Kembali ke peta'}</button>
      </div>
    </div>
  );
}
