# codestreak: notes for Claude

A Duolingo-style coding app for SD/SMP kids. Kids program a cube mascot with blocks to solve 3D puzzles, and keep a daily streak. App text is in Bahasa Indonesia.

## Run it

```bash
npm install
npm run dev      # local dev server
npm test         # engine and progress tests
npm run build    # production build in dist/
```

## Layout

- `src/engine/`: the program engine (pure TypeScript, no React). `run(level, program)` returns every step, the outcome and stars. Levels are in `levels.ts` as small text maps.
- `src/game/`: the 3D stage (react-three-fiber), block helpers and local progress (XP, streak, stars in localStorage).
- `src/screens/`: Home path, Playground and Level complete.

## Level maps

Each row is a string: `S` start, `.` floor, `G` gem, space for empty. `startDir` is 0 north, 1 east, 2 south, 3 west. `par` is the block count for three stars. Every level needs a par solution in `engine.test.ts`.

## Rules
- All kid-facing text is Bahasa Indonesia.
- Keep `src/engine` free of React and DOM so it can be reused by a future native shell.
- Run `npm test` and `npm run build` before committing.
