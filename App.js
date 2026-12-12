import React, { useEffect, useRef, useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

const PRESET_MINUTES = [1, 5, 15, 30];

function PowerSymbol({ size = 56, color = '#F2FFF9' }) {
  const ringSize = size;
  const strokeWidth = Math.max(4, Math.round(size * 0.095));
  const stemHeight = Math.round(size * 0.44);

  return (
    <View
      style={{
        width: ringSize,
        height: ringSize,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: ringSize,
          height: ringSize,
          borderRadius: ringSize / 2,
          borderWidth: strokeWidth,
          borderColor: color,
          borderTopColor: 'transparent',
          transform: [{ rotate: '-28deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 2,
          width: strokeWidth,
          height: stemHeight,
          borderRadius: strokeWidth / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isOn, setIsOn] = useState(false);
  const [selectedMinutes, setSelectedMinutes] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!isOn || remainingSeconds === null) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    if (remainingSeconds <= 0) {
      setIsOn(false);
      setRemainingSeconds(null);
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          setIsOn(false);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isOn, remainingSeconds]);

  const ensureCameraPermission = async () => {
    if (permission?.granted) return true;
    const res = await requestPermission();
    return Boolean(res?.granted);
  };

  const handleTurnOn = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const granted = await ensureCameraPermission();
    if (!granted) return;

    if (selectedMinutes) {
      setRemainingSeconds(selectedMinutes * 60);
    } else {
      setRemainingSeconds(null);
    }
    setIsOn(true);
  };

  const handleTurnOff = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsOn(false);
    setRemainingSeconds(null);
  };

  const handleSelectPreset = async (minutes) => {
    await Haptics.selectionAsync();
    const nextMinutes = selectedMinutes === minutes ? null : minutes;
    setSelectedMinutes(nextMinutes);
    if (isOn) {
      setRemainingSeconds(nextMinutes ? nextMinutes * 60 : null);
    }
  };

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const timerLabel =
    isOn && remainingSeconds !== null
      ? `Restante: ${formatCountdown(remainingSeconds)}`
      : selectedMinutes
        ? `${selectedMinutes} ${selectedMinutes === 1 ? 'minuto' : 'minutos'}`
        : 'Sem limite de tempo';

  return (
    <View style={[styles.root, isOn && styles.rootActive]}>
      <StatusBar style="light" />

      {permission?.granted && (
        <CameraView
          style={styles.hiddenCamera}
          facing="back"
          enableTorch={isOn}
        />
      )}

      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>LANTERNA</Text>
          <Text style={styles.subtitle}>
            {isOn ? 'LIGADA AGORA' : 'PRONTA PARA USO'}
          </Text>
        </View>

        <View style={styles.centerSection}>
          <View
            style={[
              styles.outerGlassRing,
              isOn && styles.outerGlassRingActive,
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleTurnOn}
              style={styles.powerTouchable}
            >
              <View style={[styles.powerButton, isOn && styles.powerButtonActive]}>
                <View style={styles.glassHighlight} />
                <View style={styles.powerIconCenter}>
                  <PowerSymbol size={52} color="#F2FFF9" />
                </View>
                <Text style={styles.powerLabel}>LIGAR</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bottomSection}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setShowMenu((prev) => !prev)}
            style={styles.timerCard}
          >
            <View style={styles.timerLeft}>
              <MaterialCommunityIcons
                name="timer-outline"
                size={26}
                color="#B8D4C8"
              />
              <View style={styles.timerTextGroup}>
                <Text style={styles.timerTitle}>TEMPORIZADOR</Text>
                <Text style={styles.timerValue}>{timerLabel}</Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name={showMenu ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="#A8C4B8"
            />
          </TouchableOpacity>

          <View style={styles.presetsRow}>
            {PRESET_MINUTES.map((minutes) => {
              const active = selectedMinutes === minutes;
              return (
                <TouchableOpacity
                  key={minutes}
                  activeOpacity={0.85}
                  onPress={() => handleSelectPreset(minutes)}
                  style={[
                    styles.presetPill,
                    active && styles.presetPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.presetText,
                      active && styles.presetTextActive,
                    ]}
                  >
                    {minutes} min
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleTurnOff}
            style={[styles.offButton, isOn && styles.offButtonActive]}
          >
            <Text style={styles.offText}>DESLIGAR</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0E241E',
  },
  rootActive: {
    backgroundColor: '#133128',
  },
  hiddenCamera: {
    width: 1,
    height: 1,
    opacity: 0,
    position: 'absolute',
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    marginTop: 12,
  },
  title: {
    color: '#F4F9F6',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  subtitle: {
    color: '#B5CEC3',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1.8,
    marginTop: 6,
  },
  centerSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerGlassRing: {
    width: 224,
    height: 224,
    borderRadius: 112,
    padding: 14,
    backgroundColor: 'rgba(130, 205, 175, 0.14)',
    borderWidth: 1.5,
    borderColor: 'rgba(165, 230, 202, 0.32)',
    shadowColor: '#22D68E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 28,
    elevation: 10,
  },
  outerGlassRingActive: {
    backgroundColor: 'rgba(52, 224, 152, 0.22)',
    borderColor: 'rgba(130, 245, 195, 0.58)',
    shadowOpacity: 0.6,
    shadowRadius: 36,
  },
  powerTouchable: {
    flex: 1,
    borderRadius: 98,
    overflow: 'hidden',
  },
  powerButton: {
    flex: 1,
    borderRadius: 98,
    backgroundColor: '#189A67',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  powerButtonActive: {
    backgroundColor: '#1EB579',
  },
  glassHighlight: {
    position: 'absolute',
    top: 8,
    width: 110,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  powerIconCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  powerLabel: {
    color: '#F2FFF9',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginTop: 10,
  },
  bottomSection: {
    width: '100%',
    gap: 14,
  },
  timerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  timerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  timerTextGroup: {
    gap: 2,
  },
  timerTitle: {
    color: '#EEF6F2',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  timerValue: {
    color: '#B2C9BF',
    fontSize: 13,
    fontWeight: '500',
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  presetPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.13)',
  },
  presetPillActive: {
    backgroundColor: 'rgba(34, 214, 142, 0.24)',
    borderColor: 'rgba(85, 238, 176, 0.68)',
  },
  presetText: {
    color: '#C3D7CE',
    fontSize: 13,
    fontWeight: '600',
  },
  presetTextActive: {
    color: '#95F7CE',
    fontWeight: '700',
  },
  offButton: {
    alignSelf: 'center',
    width: 170,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 26,
    marginTop: 4,
    backgroundColor: 'rgba(130, 42, 48, 0.24)',
    borderWidth: 1.2,
    borderColor: 'rgba(210, 75, 85, 0.45)',
    shadowColor: '#D94854',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  offButtonActive: {
    backgroundColor: 'rgba(165, 45, 55, 0.36)',
    borderColor: 'rgba(240, 95, 105, 0.68)',
  },
  offText: {
    color: '#E9828A',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
});
