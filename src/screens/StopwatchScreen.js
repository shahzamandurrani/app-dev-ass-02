
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Pressable, FlatList } from 'react-native';

import { formatElapsed } from '../lib/formatElapsed';
import { useSession } from '../session/SessionContext';

const TOTAL_SWEEP = 60000; // orange hand: one turn per minute of total time
const LAP_SWEEP = 30000; // white hand: one turn per 30 seconds of lap time
const TICK_MS = 30;

export default function StopwatchScreen() {
  const { laps, addLap, endRun } = useSession();
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);

  // Wall-clock anchor for the total time.
  const startedAt = useRef(0);
  // Total-elapsed value at which the current lap began.
  const lapBase = useRef(0);

  useEffect(() => {
    if (!running) {
      return undefined;
    }
    const id = setInterval(() => {
      setElapsed(Date.now() - startedAt.current);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  const onPrimary = () => {
    if (running) {
      // Freeze both hands on the exact moment of the press.
      setElapsed(Date.now() - startedAt.current);
      setRunning(false);
    } else {
      startedAt.current = Date.now() - elapsed;
      setRunning(true);
    }
  };

  const onSecondary = () => {
    if (running) {
      const total = Date.now() - startedAt.current;
      addLap(total - lapBase.current); // this lap's own duration
      lapBase.current = total; // the next lap starts here
      setElapsed(total);
    } else {
      setElapsed(0);
      lapBase.current = 0;
      endRun();
    }
  };

  // The lap hand measures time since the last lap press; the total hand does not reset.
  const lapElapsed = elapsed - lapBase.current;

  const totalAngle = ((elapsed % TOTAL_SWEEP) / TOTAL_SWEEP) * 360;
  const lapAngle = ((lapElapsed % LAP_SWEEP) / LAP_SWEEP) * 360;

  return (
    <View testID="stopwatch-screen" style={styles.screen}>
      <View testID="dial-face" style={styles.face}>
        <Image
          testID="dial-image"
          source={require('../assets/dial.png')}
          style={styles.dial}
        />
        <Image
          testID="subdial-image"
          source={require('../assets/subdial.png')}
          style={styles.subdial}
        />
        <Image
          testID="lap-hand"
          source={require('../assets/hand-lap.png')}
          style={[styles.lapHand, { transform: [{ rotate: `${lapAngle}deg` }] }]}
        />
        <Image
          testID="seconds-hand"
          source={require('../assets/hand-seconds.png')}
          style={[
            styles.secondsHand,
            { transform: [{ rotate: `${totalAngle}deg` }] },
          ]}
        />
      </View>

      <Text testID="elapsed-readout" style={styles.readout}>
        {formatElapsed(elapsed)}
      </Text>
      <Text testID="lap-readout" style={styles.lapReadout}>
        Lap {formatElapsed(lapElapsed)}
      </Text>

      <View style={styles.controls}>
        <Pressable
          testID="secondary-button"
          onPress={onSecondary}
          style={({ pressed }) => [
            styles.control,
            styles.secondaryControl,
            pressed && styles.controlPressed,
          ]}>
          <Text
            testID="secondary-button-label"
            style={[styles.controlLabel, styles.secondaryLabel]}>
            {running ? 'Lap' : 'Reset'}
          </Text>
        </Pressable>

        <Pressable
          testID="primary-button"
          onPress={onPrimary}
          style={({ pressed }) => [
            styles.control,
            running ? styles.stopControl : styles.startControl,
            pressed && styles.controlPressed,
          ]}>
          <Text
            testID="primary-button-label"
            style={[
              styles.controlLabel,
              running ? styles.stopLabel : styles.startLabel,
            ]}>
            {running ? 'Stop' : 'Start'}
          </Text>
        </Pressable>
      </View>

      <FlatList
        testID="current-laps-list"
        style={styles.lapList}
        data={laps}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.lapListContent}
        renderItem={({ item, index }) => (
          <View testID={`current-lap-row-${item.id}`} style={styles.lapRow}>
            <Text
              testID={`current-lap-index-${item.id}`}
              style={styles.lapRowIndex}>
              Lap {index + 1}
            </Text>
            <Text
              testID={`current-lap-time-${item.id}`}
              style={styles.lapRowTime}>
              {formatElapsed(item.ms)}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const FACE = 300;
const LAP_BOX = 100;

// No StyleSheet in this lab: a plain object of inline style objects.
const styles = {
  screen: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    paddingTop: 16,
  },
  face: { width: FACE, height: FACE, marginTop: 8 },
  dial: { width: FACE, height: FACE, resizeMode: 'contain' },
  subdial: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: FACE,
    height: FACE,
    resizeMode: 'contain',
  },
  secondsHand: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: FACE,
    height: FACE,
    resizeMode: 'contain',
  },
  lapHand: {
    position: 'absolute',
    top: 162,
    left: 100,
    width: LAP_BOX,
    height: LAP_BOX,
    resizeMode: 'contain',
  },
  readout: {
    marginTop: 12,
    fontSize: 44,
    fontWeight: '300',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  lapReadout: {
    marginTop: 2,
    fontSize: 17,
    fontWeight: '400',
    color: '#8E8E93',
    fontVariant: ['tabular-nums'],
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: FACE,
    marginTop: 20,
  },
  control: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlPressed: { opacity: 0.6 },
  secondaryControl: { backgroundColor: '#1C1C1E' },
  startControl: { backgroundColor: '#0A2A12' },
  stopControl: { backgroundColor: '#2A0A0A' },
  lapList: { alignSelf: 'stretch', marginTop: 20 },
  lapListContent: { paddingHorizontal: 20 },
  lapRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  lapRowIndex: { fontSize: 16, color: '#EBEBF5' },
  lapRowTime: { fontSize: 16, color: '#FF9500', fontVariant: ['tabular-nums'] },
  controlLabel: { fontSize: 18, fontWeight: '600' },
  secondaryLabel: { color: '#EBEBF5' },
  startLabel: { color: '#30D158' },
  stopLabel: { color: '#FF453A' },
};
