import { useState } from 'react';
import { LEVELS } from './engine/levels';
import { useProgress } from './game/progress';
import { Complete } from './screens/Complete';
import { Home } from './screens/Home';
import { Playground } from './screens/Playground';

type Screen =
  | { name: 'home' }
  | { name: 'play'; index: number; attempt: number }
  | { name: 'done'; index: number; stars: number; xp: number; blocks: number };

export default function App() {
  const { progress, win } = useProgress();
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const play = (index: number) => setScreen({ name: 'play', index, attempt: Date.now() });

  if (screen.name === 'play') {
    const level = LEVELS[screen.index];
    return (
      <Playground key={`${level.id}-${screen.attempt}`} level={level} index={screen.index} total={LEVELS.length}
        streak={progress.streak} onExit={() => setScreen({ name: 'home' })}
        onWin={(r, blocks) => {
          const xp = win(level.id, r.stars);
          setScreen({ name: 'done', index: screen.index, stars: r.stars, xp, blocks });
        }} />
    );
  }
  if (screen.name === 'done') {
    return (
      <Complete stars={screen.stars} xp={screen.xp} streak={progress.streak} blocks={screen.blocks}
        par={LEVELS[screen.index].par} hasNext={screen.index < LEVELS.length - 1}
        onNext={() => play(screen.index + 1)} onRetry={() => play(screen.index)} onHome={() => setScreen({ name: 'home' })} />
    );
  }
  return <Home levels={LEVELS} progress={progress} onPlay={play} />;
}
