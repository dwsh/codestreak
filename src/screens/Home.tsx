import type { Level } from '../engine/types';
import { DAILY_GOAL, type Progress } from '../game/progress';

const DAYS = ['M', 'S', 'S', 'R', 'K', 'J', 'S']; // Minggu..Sabtu

export function Home({ levels, progress, onPlay }: { levels: Level[]; progress: Progress; onPlay: (i: number) => void }) {
  const current = levels.findIndex((l) => !progress.stars[l.id]);
  const cur = current === -1 ? levels.length - 1 : current;
  const pct = Math.min(1, progress.todayXp / DAILY_GOAL);
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);

  return (
    <div className="home">
      <header className="home-top">
        <div className="brand"><span className="logo-cube" />codestreak</div>
        <div className="stats">
          <span className="pill fire" title="Hari beruntun">🔥 {progress.streak}</span>
          <span className="pill" title="XP">⚡ {progress.xp}</span>
          <span className="pill" title="Bintang">⭐ {totalStars}</span>
        </div>
      </header>

      <main className="home-main">
        <div className="path-col">
          <div className="world card">
            <small>DUNIA 1</small>
            <h2>Pulau Langkah</h2>
            <p>Urutan langkah & pengulangan</p>
          </div>
          <ol className="path">
            {levels.map((l, i) => {
              const done = !!progress.stars[l.id];
              const locked = i > cur;
              const offset = Math.round(Math.sin(i * 1.1) * 70);
              return (
                <li key={l.id} style={{ transform: `translateX(${offset}px)` }}>
                  <button
                    className={`node ${done ? 'done' : ''} ${i === cur ? 'current' : ''}`}
                    disabled={locked}
                    onClick={() => onPlay(i)}
                    aria-label={`Level ${l.id}: ${l.title}${locked ? ' (terkunci)' : ''}`}
                  >
                    {locked ? '🔒' : done ? '★' : i === cur ? '▶' : l.id}
                  </button>
                  {i === cur && <span className="node-label">Mulai!</span>}
                  {done && <span className="node-stars">{'★'.repeat(progress.stars[l.id])}{'☆'.repeat(3 - progress.stars[l.id])}</span>}
                </li>
              );
            })}
          </ol>
        </div>

        <aside className="side">
          <div className="card goal-ring">
            <svg viewBox="0 0 36 36" width="72" height="72" aria-hidden>
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#EEE9FF" strokeWidth="4" />
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#FF8A3D" strokeWidth="4" strokeLinecap="round"
                strokeDasharray={`${pct * 97.4} 97.4`} transform="rotate(-90 18 18)" />
            </svg>
            <div>
              <strong>Target harian</strong>
              <p className="muted">{progress.todayXp} / {DAILY_GOAL} XP hari ini</p>
            </div>
          </div>
          <div className="card">
            <strong>Minggu ini</strong>
            <div className="week">
              {lastSeven().map((d) => (
                <span key={d.key} className={progress.week.includes(d.key) ? 'on' : ''}>
                  <i>{progress.week.includes(d.key) ? '🔥' : '·'}</i>{DAYS[d.dow]}
                </span>
              ))}
            </div>
          </div>
          <div className="card soon">
            <strong>Segera hadir</strong>
            <p className="muted">Latihan, Ujian, dan Tantang Orang Tua 👨‍👩‍👧</p>
          </div>
        </aside>
      </main>

      <div className="cta-bar">
        <button className="btn primary big" onClick={() => onPlay(cur)}>▶ Lanjut: {levels[cur].title}</button>
      </div>
    </div>
  );
}

function lastSeven() {
  const out: { key: string; dow: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const p = (n: number) => String(n).padStart(2, '0');
    out.push({ key: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, dow: d.getDay() });
  }
  return out;
}
