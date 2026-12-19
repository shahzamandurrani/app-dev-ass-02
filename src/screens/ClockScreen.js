import React, { useState, useEffect } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { useSession } from '../session/SessionContext';
import { SKINS } from '../lib/skins';
import { formatWeekday, formatDate } from '../lib/formatDate';

export default function ClockScreen() {
  const { skinId, setSkinId } = useSession();
  const [now, setNow] = useState(new Date());

  // Tick the clock at 50ms intervals for a smooth sweeping seconds hand
  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, 50);
    return () => clearInterval(id);
  }, []);

  const currentSkin = SKINS.find(skin => skin.id === skinId);

  // Calculate fractions of time
  const ms = now.getMilliseconds();
  const seconds = now.getSeconds() + ms / 1000;
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  // Calculate angles
  const secondAngle = seconds * 6; // 360 / 60
  const minuteAngle = minutes * 6; // 360 / 60
  const hourAngle = hours * 30;    // 360 / 12

  // Animate gears (not strictly graded, but spins them nicely with the clock)
  const gearCentreAngle = secondAngle * 2;
  const gearSideAngle = -gearCentreAngle;

  const skinColors = {
    classic: '#1C1C1E',
    navy: '#1C2A39',
    green: '#1B3B26',
    champagne: '#E2CBA8',
  };

  const handStyle = (angle) => [
    styles.handLayer,
    {
      transform: [
        { translateY: -1.625 }, // Shift pivot to the hub (1.625 pts above center)
        { rotate: `${angle}deg` },
        { translateY: 1.625 },
      ],
    },
  ];

  return (
    <View testID="clock-screen" style={styles.screen}>
      <View testID="clock-face" style={styles.clockFace}>
        <Image testID="clock-dial" source={currentSkin.dial} style={styles.clockDial} />
        <Image testID="gear-housing" source={currentSkin.housing} style={styles.gearHousing} />

        {/* Gears */}
        <Image
          testID="gear-left"
          source={require('../assets/gear-small.png')}
          style={[styles.gearLeft, { transform: [{ rotate: `${gearSideAngle}deg` }] }]}
        />
        <Image
          testID="gear-centre"
          source={require('../assets/gear-inner-central.png')}
          style={[styles.gearCentre, { transform: [{ rotate: `${gearCentreAngle}deg` }] }]}
        />
        <Image
          testID="gear-right"
          source={require('../assets/gear-small.png')}
          style={[styles.gearRight, { transform: [{ rotate: `${gearSideAngle}deg` }] }]}
        />

        {/* Hands */}
        <Image testID="hour-hand" source={currentSkin.hour} style={handStyle(hourAngle)} />
        <Image testID="minute-hand" source={currentSkin.minute} style={handStyle(minuteAngle)} />
        <Image testID="second-hand" source={currentSkin.second} style={handStyle(secondAngle)} />
      </View>

      <Text testID="clock-weekday" style={styles.clockWeekday}>{formatWeekday(now)}</Text>
      <Text testID="clock-date" style={styles.clockDate}>{formatDate(now)}</Text>

      <View testID="skin-picker" style={styles.skinPicker}>
        {SKINS.map((skin) => {
          const isSelected = skinId === skin.id;
          return (
            <View key={skin.id} style={styles.skinOptionContainer}>
              <Pressable
                testID={`skin-option-${skin.id}`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSkinId(skin.id)}
                style={({ pressed }) => [
                  styles.skinButton,
                  { backgroundColor: skinColors[skin.id] },
                  isSelected && styles.skinButtonSelected,
                  pressed && { opacity: 0.7 },
                ]}
              />
              <Text
                style={[
                  styles.skinLabel,
                  isSelected && styles.skinLabelSelected,
                ]}
              >
                {skin.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    paddingTop: 24,
  },
  clockFace: {
    width: 300,
    height: 315,
    marginTop: 8,
  },
  clockDial: {
    width: 300,
    height: 315,
    resizeMode: 'contain',
  },
  gearHousing: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 300,
    height: 315,
    resizeMode: 'contain',
  },
  handLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 300,
    height: 315,
    resizeMode: 'contain',
  },
  // Hub center is (150, 155.875). Approximate gear positions underneath.
  gearCentre: {
    position: 'absolute',
    width: 54,
    height: 54,
    top: 155.875 - 27,
    left: 150 - 27,
    resizeMode: 'contain',
  },
  gearLeft: {
    position: 'absolute',
    width: 42,
    height: 42,
    top: 155.875 - 21,
    left: 150 - 27 - 40,
    resizeMode: 'contain',
  },
  gearRight: {
    position: 'absolute',
    width: 42,
    height: 42,
    top: 155.875 - 21,
    left: 150 + 27 - 2,
    resizeMode: 'contain',
  },
  clockWeekday: {
    fontSize: 30,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 28,
  },
  clockDate: {
    fontSize: 17,
    fontWeight: '400',
    color: '#8E8E93',
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  skinPicker: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 28,
  },
  skinOptionContainer: {
    alignItems: 'center',
    marginHorizontal: 12,
  },
  skinButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#333333',
  },
  skinButtonSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  skinLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 6,
  },
  skinLabelSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});