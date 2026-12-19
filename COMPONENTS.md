# Components and style properties — Assignment 02

Assignment 02 is Lab 02 grown: the same stopwatch, plus a clock face with a
turning gear train, four swappable skins, and storage that survives closing the
app.

**Everything in Lab 02's `COMPONENTS.md` still applies** — `View`, `Text`,
`Image` and its `resizeMode`, `Pressable` with its `({ pressed })` style
function, `FlatList` with `keyExtractor`, and the style keys for layout,
`transform`, type and borders. Read that first; it is not repeated here.

This page covers only what is **new**: turning several images from one clock,
and sharing the chosen skin. There is no animation library and no storage in
this assignment.

---

## Turning a gear from the clock *(new in this assignment)*

A gear turns exactly the way Lab 02's hands did: a plain `Image` whose
`transform` angle is worked out from the time on every tick. Nothing new is
imported. The one idea to add is the **period**: how many milliseconds one full
turn takes.

| piece | what it is |
|---|---|
| `now.getTime()` | the time in milliseconds, from the same `Date` the hands read |
| `ms % period` | how far into the current turn you are, from `0` up to `period` |
| `/ period * 360` | that fraction of a turn, in degrees |
| a minus sign | the same turn, backwards |

```jsx
const FAN_TURN_MS = 4000;          // one turn every 4 seconds
const turnOf = (ms, period) => ((ms % period) / period) * 360;

const ms = now.getTime();
const fanAngle = turnOf(ms, FAN_TURN_MS);

<Image
  testID="fan-blade"
  source={require('../assets/fan.png')}
  style={{
    position: 'absolute',
    top: 40,
    left: 40,
    width: 80,
    height: 80,
    resizeMode: 'contain',
    transform: [{ rotate: `${fanAngle}deg` }],
  }}
/>
```

- **Centre the box on the point it turns about.** `rotate` always turns an
  element about the middle of its own box, so put the middle of the box on the
  axle: `top: axleY - size / 2`, `left: axleX - size / 2`.
- **A second image turning the other way** uses the same line with a minus sign:
  `-turnOf(ms, OTHER_TURN_MS)`.
- **One tick drives everything.** The interval that updates `now` for the hands
  also moves the gears, so they never fall out of step with the clock.

## Sharing the skin through `SessionContext` *(from Lab 02, extended)*

Lab 02 put the laps in a context provider above the navigator so both tabs saw
the same data. The chosen skin goes in the same place: add it to the provider's
state and to the context value, and read it with `useSession()`.

```jsx
// In the provider, beside the laps:
const [theme, setTheme] = useState('light');
// ...
value={{ laps, history, theme, setTheme }}

// In any screen:
const { theme, setTheme } = useSession();
```

A `useState` inside the screen would give that screen its own private copy;
the context gives every screen the same one. Nothing here is saved to the
device, so the choice resets when the app closes.

## Derived text without `Intl`

`toLocaleDateString`, `toLocaleString` and `Intl` are all off limits, so the
weekday and the date come from your own tables:

```jsx
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function formatWeekday(date) {
  return DAYS[date.getDay()];
}
```

`getDay()` is 0–6 from Sunday, `getDate()` is the day of the month, `getMonth()`
is **0-based** — January is `0`, which is the off-by-one this always produces
first.

---

## The geometry, in one paragraph

The clock artwork is `1200 × 1260` and **the dial is not centred in its canvas**.
Every hand and every gear is positioned against the hub, not against the middle
of the box, so derive the hub's position from those numbers and scale it to your
`300`-point face the way Lab 02 scaled its `1050 × 1050` dial to `300`. Getting
this wrong by a few points is not subtle: the hands visibly orbit a point that is
not the centre of the face.
