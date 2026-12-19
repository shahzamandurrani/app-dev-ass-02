# Assignment 02 starter — Clock and Stopwatch

A complete, runnable React Native project, and the same starting position as Lab
02: it builds and boots, and the screens are empty until you write them.

```
npm install
npm run android     # a black screen with two tabs, Stopwatch and Laps
npm test            # 3 passed, 15 failed  <- correct on day one
```

## This is Lab 02, grown

The stopwatch and its laps are **Lab 02's requirements unchanged**. If you have
your lab working, bring those four files across — `StopwatchScreen.js`,
`LapsScreen.js`, `SessionContext.js` and `formatElapsed.js` are the same files,
and the stubs here are placeholders for them. What is new is the clock: a watch
face with three hands and a turning gear train, four skins held in the same
`SessionContext` as the laps, a date readout, and clearing the history.

## What you are given

```
src/
├── App.js                     GIVEN: three tabs, Clock first
├── screens/
│   ├── ClockScreen.js         placeholder naming the files to edit — the new screen
│   ├── StopwatchScreen.js     GIVEN, working — Lab 02's screen
│   └── LapsScreen.js          GIVEN, working — add the Clear button
├── session/
│   └── SessionContext.js      GIVEN laps and history — add the skin and clearHistory
├── lib/
│   ├── formatElapsed.js       GIVEN, working — Lab 02's formatter
│   ├── formatDate.js          formatWeekday and formatDate — no Intl
│   └── skins.js               SKINS, the four-face table
└── assets/                    27 supplied PNGs — do not rename or edit them
COMPONENTS.md                  what is new here: turning gears from the clock, the shared skin, dates
__tests__/
└── shared.test.js             the suite you can see and run
```

`App.js` already has all three tabs, Clock first; you should not need to edit it.

## The order that works

1. **`formatDate.js`**: pure functions, testable before any pixel exists.
2. **The clock face, static** — the dial, the three hands, the `testID`s. Derive
   the hub from the `1200 × 1260` canvas first; the dial is not centred in it,
   and every hand and gear is placed against that hub.
3. **The hands moving**, then the gears, turned the same way from the same `Date`.
4. **The skins**, held in `SessionContext`, then clearing the history.

## The file names are fixed, the folders are not

The grader finds each module by its **file name**, anywhere under `src/`. Write
**`.js`**, never `.jsx` — the marking environment does not compile `.jsx`.

## What the shared suite does and does not tell you

It checks rendering, the `testID`s, the exports and the happy path. Hidden tests
check the geometry, the gear train, the shared skin and the styling, and
they are part of your mark. A green run here does not mean the assignment is
finished.

## Do not commit

`node_modules/`, a modified `package.json`, or modified assets. Do commit
`package-lock.json`.
