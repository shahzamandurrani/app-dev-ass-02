/**
 * SHARED TEST CASES — Assignment 02, Clock and Stopwatch
 *
 * These are the tests you can see and run as often as you like. They check that
 * all three screens render, that every required testID exists, that the date
 * helpers and the skin table are right, and that the happy path works. They do
 * NOT check your pivot, your shared skin or your
 * styling — your final mark also includes hidden tests that do. A green run
 * here does not mean the assignment is finished.
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react-native';

/**
 * Finding the student's files.
 *
 * Each module is found by its **file name**, anywhere under `src/`, so the
 * folder layout is the student's own business. Only the names are fixed, and
 * both extensions are accepted.
 *
 * Resolution is lazy on purpose: a static import means one misplaced file stops
 * the suite loading and every case reports as failed, so a tidiness slip would
 * score the same as an empty submission.
 */
const SRC = path.join(__dirname, '..', 'src');

const findFile = (base) => {
  const wanted = [`${base}.jsx`, `${base}.js`];
  const hits = [];
  const stack = [SRC];
  while (stack.length > 0) {
    const dir = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (e) {
      continue;
    }
    entries.forEach((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules') stack.push(full);
      } else if (wanted.includes(entry.name)) {
        hits.push(full);
      }
    });
  }
  if (hits.length === 0) {
    throw new Error(
      `could not find ${base}.jsx or ${base}.js anywhere under src/ — ` +
        'the file name is fixed even though the folder is not',
    );
  }
  hits.sort((a, b) => a.split(path.sep).length - b.split(path.sep).length);
  return hits[0];
};

const modules = {};
const load = (base) => {
  if (!(base in modules)) {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    modules[base] = require(findFile(base));
  }
  return modules[base];
};

const component = (base) => {
  const mod = load(base);
  return mod.default || mod;
};
const sourceOf = (base) => fs.readFileSync(findFile(base), 'utf8');

// Resolved at render time, not at import time.
const ClockScreen = (props) => React.createElement(component('ClockScreen'), props);
const StopwatchScreen = (props) => React.createElement(component('StopwatchScreen'), props);
const LapsScreen = (props) => React.createElement(component('LapsScreen'), props);
const Provider = ({ children }) =>
  React.createElement(load('SessionContext').SessionProvider, null, children);

const flat = (style) => StyleSheet.flatten(style) || {};
const tick = async (ms) => act(() => { jest.advanceTimersByTime(ms); });
const press = async (testID) => fireEvent.press(screen.getByTestId(testID));
/**
 * Reading what the tree cannot show.
 *
 * @testing-library/react-native 14 exposes HOST components only -- the whole
 * UNSAFE_* query family is gone (`screen.UNSAFE_getAllByProps is not a
 * function`), so a Pressable's ({ pressed }) style function and a
 * TouchableOpacity's activeOpacity cannot be reached from the tree at all, and
 * firing `pressIn` does not move the host style either. What the host DOES
 * carry is read from the host: the RESOLVED style -- which is exactly the
 * resting style, so a state-dependent colour is still checked by pressing the
 * app and re-reading it -- and accessibilityState. Only the pressed branch
 * itself and activeOpacity are read from the source, across every file under
 * src/, so it does not matter which component the student put them in.
 */
const allSource = () => {
  const out = [];
  const stack = [SRC];
  while (stack.length > 0) {
    const dir = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (e) {
      continue;
    }
    entries.forEach((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules') stack.push(full);
      } else if (/\.(js|jsx)$/.test(entry.name)) {
        out.push(fs.readFileSync(full, 'utf8'));
      }
    });
  }
  return out.join('\n');
};
// An arrow function that destructures `pressed` -- the ({ pressed }) contract,
// written inline on the Pressable or hoisted into a const above it.
const PRESSED_FN = /\(\s*\{\s*pressed[^}]*\}\s*\)\s*=>/;
const ACTIVE_OPACITY = (v) => new RegExp(`activeOpacity\\s*[=:]\\s*\\{?\\s*${v}`);

const textOf = (testID) => [].concat(screen.getByTestId(testID).props.children).join('');

// The whole app minus the navigator: all three screens under one provider, so
// a lap recorded on the stopwatch is visible in the history without a tab
// switch. The harness carries no React Navigation; App.jsx is read as source.
const renderApp = async () =>
  await render(
    <Provider>
      <View>
        <ClockScreen />
        <StopwatchScreen />
        <LapsScreen />
      </View>
    </Provider>,
  );

// The clock reads the real time, so every case pins it.
const AT = (iso) => { jest.setSystemTime(new Date(iso)); };

beforeEach(() => {
  jest.useFakeTimers();
  AT('2026-09-01T10:08:30.000');   // Tuesday
});
afterEach(() => { jest.useRealTimers(); });

const MODULES = ['ClockScreen', 'StopwatchScreen', 'LapsScreen', 'SessionContext', 'formatDate', 'formatElapsed', 'skins', 'App'];

test('environment: the async testing-library renders this screen', async () => {
  const out = await renderApp();
  expect(out).toBeTruthy();
  expect(typeof out.toJSON).toBe('function');
});

describe('Q0 the files', () => {
  test('every module the grader needs is somewhere under src/, by name', async () => {
    // The folder is yours; the file name is not. If this fails, the message
    // names the file the grader could not find.
    const missing = MODULES.filter((base) => {
      try {
        findFile(base);
        return false;
      } catch (e) {
        return true;
      }
    });
    expect(missing).toEqual([]);
  });
});

describe('Q1 the date helpers', () => {
  test('formatWeekday and formatDate are named exports of formatDate.js', async () => {
    const mod = load('formatDate');
    expect(typeof mod.formatWeekday).toBe('function');
    expect(typeof mod.formatDate).toBe('function');
  });

  test('the weekday is written in full', async () => {
    const { formatWeekday } = load('formatDate');
    expect(formatWeekday(new Date('2026-09-01T10:00:00'))).toBe('Tuesday');
    expect(formatWeekday(new Date('2026-09-06T10:00:00'))).toBe('Sunday');
  });

  test('the date reads day, month name and year with no leading zero', async () => {
    const { formatDate } = load('formatDate');
    expect(formatDate(new Date('2026-09-01T10:00:00'))).toBe('1 September 2026');
    expect(formatDate(new Date('2026-12-25T10:00:00'))).toBe('25 December 2026');
  });
});

describe('Q2 the skin table', () => {
  test('SKINS lists the four skins in order', async () => {
    const { SKINS } = load('skins');
    expect(Array.isArray(SKINS)).toBe(true);
    expect(SKINS.map((s) => s.id)).toEqual(['classic', 'navy', 'green', 'champagne']);
  });

  test('every skin carries a label and its five images', async () => {
    const { SKINS } = load('skins');
    SKINS.forEach((skin) => {
      expect(typeof skin.label).toBe('string');
      ['dial', 'housing', 'hour', 'minute', 'second'].forEach((slot) => {
        expect(skin[slot]).toBeDefined();
      });
    });
  });
});

describe('Q3 the testID contract', () => {
  test('every fixed testID on the clock screen exists', async () => {
    await renderApp();
    [
      'clock-screen', 'clock-face', 'clock-dial', 'gear-housing',
      'hour-hand', 'minute-hand', 'second-hand',
      'clock-weekday', 'clock-date', 'skin-picker',
      'skin-option-classic', 'skin-option-navy', 'skin-option-green', 'skin-option-champagne',
    ].forEach((id) => expect(screen.getByTestId(id)).toBeTruthy());
  });

  test('the stopwatch and laps testIDs carried over from Lab 02 exist', async () => {
    await renderApp();
    [
      'stopwatch-screen', 'dial-face', 'dial-image', 'subdial-image',
      'seconds-hand', 'lap-hand', 'elapsed-readout', 'lap-readout',
      'primary-button', 'primary-button-label', 'secondary-button',
      'secondary-button-label', 'current-laps-list',
      'laps-screen', 'laps-list',
      'clear-history-button', 'clear-history-label',
    ].forEach((id) => expect(screen.getByTestId(id)).toBeTruthy());
  });
});

describe('Q4 the clock', () => {
  test('the weekday and the date read the system clock', async () => {
    await renderApp();
    expect(screen.getByTestId('clock-weekday')).toHaveTextContent('Tuesday');
    expect(screen.getByTestId('clock-date')).toHaveTextContent('1 September 2026');
  });

  test('the clock keeps time: the readouts follow the date over midnight', async () => {
    await renderApp();
    AT('2026-09-02T00:00:01.000');
    await tick(1000);
    expect(screen.getByTestId('clock-weekday')).toHaveTextContent('Wednesday');
    expect(screen.getByTestId('clock-date')).toHaveTextContent('2 September 2026');
  });
});

describe('Q5 the skins', () => {
  test('it opens on the classic skin, and only that one is selected', async () => {
    await renderApp();
    expect(screen.getByTestId('skin-option-classic').props.accessibilityState.selected).toBe(true);
    ['navy', 'green', 'champagne'].forEach((id) => {
      expect(screen.getByTestId(`skin-option-${id}`).props.accessibilityState.selected).toBe(false);
    });
  });

  test('pressing a skin selects it and deselects the others', async () => {
    await renderApp();
    await press('skin-option-green');
    expect(screen.getByTestId('skin-option-green').props.accessibilityState.selected).toBe(true);
    expect(screen.getByTestId('skin-option-classic').props.accessibilityState.selected).toBe(false);
  });

  test('changing skin swaps the dial image', async () => {
    await renderApp();
    const before = screen.getByTestId('clock-dial').props.source;
    await press('skin-option-navy');
    expect(screen.getByTestId('clock-dial').props.source).not.toEqual(before);
  });
});

describe('Q7 the clear control', () => {
  test('Clear is disabled while the history is empty', async () => {
    await renderApp();
    // `disabled` is consumed by Pressable, but it reaches the host as
    // accessibilityState, which is also what a screen reader announces.
    expect(screen.getByTestId('clear-history-button').props.accessibilityState.disabled)
      .toBe(true);
    expect(screen.getByTestId('clear-history-label')).toHaveTextContent('Clear');
  });

  test('Clear empties the archived history', async () => {
    await renderApp();
    await press('primary-button');
    await tick(1000);
    await press('secondary-button');
    await press('primary-button');
    await press('secondary-button');
    expect(screen.getAllByTestId(/^lap-row-/)).toHaveLength(1);
    await press('clear-history-button');
    expect(screen.queryAllByTestId(/^lap-row-/)).toHaveLength(0);
  });
});

describe('Q8 the look', () => {
  test('the clock screen is black and the face is 300 by 315', async () => {
    await renderApp();
    expect(flat(screen.getByTestId('clock-screen').props.style).backgroundColor).toBe('#000000');
    const face = flat(screen.getByTestId('clock-face').props.style);
    expect(face.width).toBe(300);
    expect(face.height).toBe(315);
  });

  test('the weekday and date carry their specified type', async () => {
    await renderApp();
    const weekday = flat(screen.getByTestId('clock-weekday').props.style);
    expect(weekday.fontSize).toBe(30);
    expect(weekday.fontWeight).toBe('600');
    expect(weekday.color).toBe('#FFFFFF');
    const date = flat(screen.getByTestId('clock-date').props.style);
    expect(date.fontSize).toBe(17);
    expect(date.color).toBe('#8E8E93');
  });
});
