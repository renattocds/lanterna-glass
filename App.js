import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  PanResponder,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import Svg, { Path, Rect } from 'react-native-svg';

const PRESET_MINUTES = [1, 3, 5, 10, 15];
const MODAL_MINUTE_OPTIONS = [1, 2, 3, 5, 10, 15, 20, 30, 45];

const STROBE_INTERVALS = {
  1: 650,
  2: 420,
  3: 240,
  4: 130,
  5: 70,
};

function formatTime(totalSeconds) {
  if (totalSeconds === null || totalSeconds === undefined) return 'Sem tempo';
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function PowerSymbol({ size = 54, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Path
        d="M32 10V28"
        stroke={color}
        strokeWidth={5.2}
        strokeLinecap="round"
      />
      <Path
        d="M20.5 16.2C14.8 20.1 11 26.6 11 34C11 45.6 20.4 55 32 55C43.6 55 53 45.6 53 34C53 26.6 49.2 20.1 43.5 16.2"
        stroke={color}
        strokeWidth={5.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function TimerGlyph({ size = 20, color = '#E8F3EE' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x={9}
        y={2.5}
        width={6}
        height={2.2}
        rx={1.1}
        fill={color}
      />
      <Path
        d="M12 6.5C7.85786 6.5 4.5 9.85786 4.5 14C4.5 18.1421 7.85786 21.5 12 21.5C16.1421 21.5 19.5 18.1421 19.5 14C19.5 9.85786 16.1421 6.5 12 6.5Z"
        stroke={color}
        strokeWidth={2}
      />
      <Path
        d="M12 10.2V14.2L14.8 15.8"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function LiquidWaveBackdrop({ visible }) {
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      wave1.stopAnimation();
      wave2.stopAnimation();
      wave3.stopAnimation();
      return;
    }

    const loop1 = Animated.loop(
      Animated.sequence([
        Animated.timing(wave1, {
          toValue: 1,
          duration: 5400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(wave1, {
          toValue: 0,
          duration: 5400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const loop2 = Animated.loop(
      Animated.sequence([
        Animated.timing(wave2, {
          toValue: 1,
          duration: 6800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(wave2, {
          toValue: 0,
          duration: 6800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const loop3 = Animated.loop(
      Animated.sequence([
        Animated.timing(wave3, {
          toValue: 1,
          duration: 8200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(wave3, {
          toValue: 0,
          duration: 8200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    loop1.start();
    loop2.start();
    loop3.start();

    return () => {
      loop1.stop();
      loop2.stop();
      loop3.stop();
    };
  }, [visible, wave1, wave2, wave3]);

  const w1TranslateX = wave1.interpolate({
    inputRange: [0, 1],
    outputRange: [-28, 34],
  });
  const w1TranslateY = wave1.interpolate({
    inputRange: [0, 1],
    outputRange: [-14, 22],
  });
  const w1Rotate = wave1.interpolate({
    inputRange: [0, 1],
    outputRange: ['-6deg', '8deg'],
  });

  const w2TranslateX = wave2.interpolate({
    inputRange: [0, 1],
    outputRange: [30, -34],
  });
  const w2TranslateY = wave2.interpolate({
    inputRange: [0, 1],
    outputRange: [18, -20],
  });
  const w2Rotate = wave2.interpolate({
    inputRange: [0, 1],
    outputRange: ['7deg', '-7deg'],
  });

  const w3TranslateX = wave3.interpolate({
    inputRange: [0, 1],
    outputRange: [-22, 28],
  });
  const w3TranslateY = wave3.interpolate({
    inputRange: [0, 1],
    outputRange: [14, -24],
  });
  const w3Scale = wave3.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  return (
    <View style={styles.wavesContainer} pointerEvents="none">
      <Animated.View
        style={[
          styles.liquidWaveTop,
          {
            transform: [
              { translateX: w1TranslateX },
              { translateY: w1TranslateY },
              { rotate: w1Rotate },
            ],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.liquidWaveMiddle,
          {
            transform: [
              { translateX: w2TranslateX },
              { translateY: w2TranslateY },
              { rotate: w2Rotate },
            ],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.liquidWaveBottom,
          {
            transform: [
              { translateX: w3TranslateX },
              { translateY: w3TranslateY },
              { scale: w3Scale },
            ],
          },
        ]}
      />
    </View>
  );
}
export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isOn, setIsOn] = useState(false);
  const [selectedMinutes, setSelectedMinutes] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [customMinutesInput, setCustomMinutesInput] = useState('');
  const [creditVisible, setCreditVisible] = useState(false);
  const [emailBalloonVisible, setEmailBalloonVisible] = useState(false);

  const [strobeEnabled, setStrobeEnabled] = useState(false);
  const [strobeSpeed, setStrobeSpeed] = useState(3);
  const [strobePulseOn, setStrobePulseOn] = useState(false);
  const strobeTimerRef = useRef(null);

  const [lightIntensity, setLightIntensity] = useState(100);
  const [isSlidingIntensity, setIsSlidingIntensity] = useState(false);
  const intensityStartRef = useRef(100);
  const lastStepIntensityRef = useRef(100);

  const secretTapCountRef = useRef(0);
  const secretTapTimerRef = useRef(null);

  useEffect(() => {
    if (!isOn || remainingSeconds === null) return;

    if (remainingSeconds <= 0) {
      setIsOn(false);
      setStrobeEnabled(false);
      setStrobePulseOn(false);
      setRemainingSeconds(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return;
    }

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOn, remainingSeconds]);

  useEffect(() => {
    if (!strobeEnabled) {
      if (strobeTimerRef.current) {
        clearInterval(strobeTimerRef.current);
        strobeTimerRef.current = null;
      }
      setStrobePulseOn(false);
      return;
    }

    const delay = STROBE_INTERVALS[strobeSpeed] || STROBE_INTERVALS[3];
    setStrobePulseOn(true);

    strobeTimerRef.current = setInterval(() => {
      setStrobePulseOn((prev) => !prev);
    }, delay);

    return () => {
      if (strobeTimerRef.current) {
        clearInterval(strobeTimerRef.current);
        strobeTimerRef.current = null;
      }
    };
  }, [strobeEnabled, strobeSpeed]);

  useEffect(() => {
    return () => {
      if (secretTapTimerRef.current) {
        clearTimeout(secretTapTimerRef.current);
      }
      if (strobeTimerRef.current) {
        clearInterval(strobeTimerRef.current);
      }
    };
  }, []);

  const ensureCameraPermission = async () => {
    if (permission?.granted) return true;
    const result = await requestPermission();
    return Boolean(result?.granted);
  };

  const handleTurnOn = async (minutesOverride = selectedMinutes) => {
    const granted = await ensureCameraPermission();
    if (!granted) return;

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (lightIntensity <= 0) {
      setLightIntensity(100);
    }
    setRemainingSeconds(minutesOverride ? minutesOverride * 60 : null);
    setIsOn(true);
  };

  const handleTurnOff = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsOn(false);
    setStrobeEnabled(false);
    setStrobePulseOn(false);
    setRemainingSeconds(null);
  };

  const handleTogglePower = async () => {
    if (isOn) {
      await handleTurnOff();
    } else {
      await handleTurnOn(selectedMinutes);
    }
  };

  const handleToggleStrobeIndependent = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!strobeEnabled) {
      const granted = await ensureCameraPermission();
      if (!granted) return;
      setStrobeEnabled(true);
      return;
    }
    setStrobeEnabled(false);
  };

  const handleDecreaseStrobe = async () => {
    await Haptics.selectionAsync();
    setStrobeSpeed((prev) => Math.max(1, prev - 1));
  };

  const handleIncreaseStrobe = async () => {
    await Haptics.selectionAsync();
    setStrobeSpeed((prev) => Math.min(5, prev + 1));
  };

  const verticalDimmerResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > Math.abs(gestureState.dx) &&
        Math.abs(gestureState.dy) > 6,
      onPanResponderGrant: () => {
        intensityStartRef.current = lightIntensity;
        lastStepIntensityRef.current = lightIntensity;
        setIsSlidingIntensity(true);
      },
      onPanResponderMove: async (_, gestureState) => {
        const deltaPercent = Math.round((-gestureState.dy / 140) * 100);
        const nextIntensity = Math.max(
          0,
          Math.min(100, intensityStartRef.current + deltaPercent)
        );

        const snapped = Math.round(nextIntensity / 5) * 5;
        if (snapped !== lastStepIntensityRef.current) {
          lastStepIntensityRef.current = snapped;
          setLightIntensity(snapped);
          await Haptics.selectionAsync();

          if (snapped > 0 && !isOn) {
            const granted = await ensureCameraPermission();
            if (granted) {
              setRemainingSeconds(selectedMinutes ? selectedMinutes * 60 : null);
              setIsOn(true);
            }
          } else if (snapped === 0 && isOn) {
            setIsOn(false);
            setStrobeEnabled(false);
            setStrobePulseOn(false);
            setRemainingSeconds(null);
          }
        }
      },
      onPanResponderRelease: () => {
        setIsSlidingIntensity(false);
      },
      onPanResponderTerminate: () => {
        setIsSlidingIntensity(false);
      },
    })
  ).current;

  const handleSelectMinutes = async (mins) => {
    await Haptics.selectionAsync();
    setSelectedMinutes(mins);
    setModalVisible(false);

    if (isOn) {
      setRemainingSeconds(mins ? mins * 60 : null);
    }
  };

  const handleConfirmCustomModal = async () => {
    const parsed = parseInt(customMinutesInput, 10);
    if (!Number.isNaN(parsed) && parsed > 0 && parsed <= 999) {
      setCustomMinutesInput('');
      await handleSelectMinutes(parsed);
    }
  };

  const handleSecretCornerPress = async () => {
    await Haptics.selectionAsync();
    secretTapCountRef.current += 1;

    if (secretTapTimerRef.current) {
      clearTimeout(secretTapTimerRef.current);
    }

    if (secretTapCountRef.current >= 5) {
      secretTapCountRef.current = 0;
      setEmailBalloonVisible(false);
      setCreditVisible(true);
      return;
    }

    secretTapTimerRef.current = setTimeout(() => {
      secretTapCountRef.current = 0;
    }, 1600);
  };
  const torchActive = isOn || (strobeEnabled && strobePulseOn);

  return (
    <SafeAreaView style={[styles.root, isOn && styles.rootActive]}>
      <StatusBar style="light" />

      {permission?.granted && (
        <CameraView
          style={styles.hiddenCamera}
          facing="back"
          enableTorch={torchActive}
        />
      )}

      <TouchableOpacity
        activeOpacity={1}
        onPress={handleSecretCornerPress}
        style={styles.secretCornerTrigger}
      />

      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Lanterna Glass</Text>
          <Text style={[styles.subtitle, isOn && styles.subtitleActive]}>
            {strobeEnabled
              ? `PISCAR ATIVO · VEL ${strobeSpeed}/5`
              : isOn
                ? 'LANTERNA LIGADA'
                : 'LANTERNA DESLIGADA'}
          </Text>
        </View>

        <View>
          <View style={styles.centerSection}>
            <View
              {...verticalDimmerResponder.panHandlers}
              style={[
                styles.sideSliderTrack,
                styles.leftSliderTrack,
                isSlidingIntensity && styles.sideSliderTrackActive,
              ]}
            >
              <Text style={styles.sliderGlyph}>↑</Text>
              <View style={styles.sliderRail}>
                <View
                  style={[
                    styles.sliderFill,
                    { height: `${lightIntensity}%` },
                  ]}
                />
              </View>
              <Text style={styles.sliderGlyph}>↓</Text>
            </View>

            <View
              style={[
                styles.outerGlassRing,
                isOn && styles.outerGlassRingActive,
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={handleTogglePower}
                style={styles.powerTouchable}
              >
                <View
                  style={[styles.powerButton, isOn && styles.powerButtonActive]}
                >
                  <View style={styles.glassHighlight} />
                  <View style={styles.glassInnerRim} />
                  <View style={styles.powerIconCenter}>
                    <PowerSymbol size={52} color="#F4FBF8" />
                  </View>
                  <Text style={styles.powerLabel}>
                    {isOn ? 'DESLIGAR' : 'LIGAR'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            <View
              {...verticalDimmerResponder.panHandlers}
              style={[
                styles.sideSliderTrack,
                styles.rightSliderTrack,
                isSlidingIntensity && styles.sideSliderTrackActive,
              ]}
            >
              <Text style={styles.sliderGlyph}>↑</Text>
              <View style={styles.sliderRail}>
                <View
                  style={[
                    styles.sliderFill,
                    { height: `${lightIntensity}%` },
                  ]}
                />
              </View>
              <Text style={styles.sliderGlyph}>↓</Text>
            </View>
          </View>

          <View style={styles.strobeBar}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleDecreaseStrobe}
              disabled={strobeSpeed <= 1}
              style={[
                styles.strobeStepBtn,
                strobeSpeed <= 1 && styles.strobeStepDisabled,
              ]}
            >
              <Text style={styles.strobeStepText}>-</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleToggleStrobeIndependent}
              style={[
                styles.strobeMainBtn,
                strobeEnabled && styles.strobeMainBtnActive,
              ]}
            >
              <Text style={styles.strobeMainText}>
                PISCAR · {strobeSpeed}/5
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleIncreaseStrobe}
              disabled={strobeSpeed >= 5}
              style={[
                styles.strobeStepBtn,
                strobeSpeed >= 5 && styles.strobeStepDisabled,
              ]}
            >
              <Text style={styles.strobeStepText}>+</Text>
            </TouchableOpacity>
          </View>

          {isSlidingIntensity && (
            <View style={styles.intensityBadge}>
              <Text style={styles.intensityBadgeText}>
                Intensidade · {lightIntensity}%
              </Text>
            </View>
          )}
        </View>

        <View style={styles.bottomSection}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setModalVisible(true)}
            style={[styles.timerCard, isOn && styles.glassSurfaceActive]}
          >
            <View style={styles.glassCardTopLine} />
            <View style={styles.timerLeft}>
              <TimerGlyph
                size={20}
                color={isOn ? '#F5C4C8' : '#E2F3EB'}
              />
              <View style={styles.timerTextGroup}>
                <Text style={styles.timerTitle}>TEMPORIZADOR</Text>
                <Text style={styles.timerValue}>
                  {isOn && remainingSeconds !== null
                    ? `Desliga em ${formatTime(remainingSeconds)}`
                    : selectedMinutes
                      ? `${selectedMinutes} min selecionado`
                      : 'Sem tempo definido'}
                </Text>
              </View>
              <View
                style={[styles.plusBadge, isOn && styles.plusBadgeActive]}
              >
                <Text
                  style={[
                    styles.plusBadgeText,
                    isOn && styles.plusBadgeTextActive,
                  ]}
                >
                  +
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.presetsRow}>
            {PRESET_MINUTES.map((mins) => {
              const active = selectedMinutes === mins;
              return (
                <TouchableOpacity
                  key={mins}
                  activeOpacity={0.85}
                  onPress={() => handleSelectMinutes(mins)}
                  style={[
                    styles.presetPill,
                    isOn && styles.glassSurfaceActive,
                    active && styles.presetPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.presetText,
                      active && styles.presetTextActive,
                    ]}
                  >
                    {mins}m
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
      </View>

      <Modal
        visible={creditVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setEmailBalloonVisible(false);
          setCreditVisible(false);
        }}
      >
        <View style={styles.creditBackdrop}>
          <LiquidWaveBackdrop visible={creditVisible} />
          <View style={styles.creditGlassCard}>
            <Text style={styles.creditRole}>Desenvolvedor &amp; Design</Text>
            <Text style={styles.creditName}>NATO</Text>

            <TouchableOpacity
              activeOpacity={1}
              onPress={async () => {
                await Haptics.selectionAsync();
                setEmailBalloonVisible((prev) => !prev);
              }}
              style={styles.creditSecretHitbox}
            />

            {emailBalloonVisible && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setEmailBalloonVisible(false)}
                style={styles.emailBalloon}
              >
                <Text style={styles.emailBalloonText}>
                  renattocds@gmail.com
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setEmailBalloonVisible(false);
              setCreditVisible(false);
            }}
            style={styles.creditCloseBtn}
          >
            <Text style={styles.creditCloseText}>Fechar</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Escolher tempo</Text>
            <Text style={styles.modalSubtitle}>
              Selecione por quanto tempo a lanterna deve ficar ligada.
            </Text>

            <View style={styles.modalGrid}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleSelectMinutes(null)}
                style={[
                  styles.modalOption,
                  selectedMinutes === null && styles.modalOptionActive,
                ]}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    selectedMinutes === null && styles.modalOptionTextActive,
                  ]}
                >
                  Sem{'\n'}tempo
                </Text>
              </TouchableOpacity>

              {MODAL_MINUTE_OPTIONS.map((mins) => {
                const isSelected = selectedMinutes === mins;
                return (
                  <TouchableOpacity
                    key={mins}
                    activeOpacity={0.85}
                    onPress={() => handleSelectMinutes(mins)}
                    style={[
                      styles.modalOption,
                      isSelected && styles.modalOptionActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        isSelected && styles.modalOptionTextActive,
                      ]}
                    >
                      {mins} min
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.modalCustomRow}>
              <TextInput
                value={customMinutesInput}
                onChangeText={setCustomMinutesInput}
                placeholder="Outro tempo (min)"
                placeholderTextColor="#8AA89C"
                keyboardType="number-pad"
                maxLength={4}
                style={styles.customInput}
              />
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={handleConfirmCustomModal}
                style={styles.confirmBtn}
              >
                <Text style={styles.confirmBtnText}>Definir</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setModalVisible(false)}
              style={styles.cancelBtn}
            >
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0E241E',
  },
  rootActive: {
    backgroundColor: '#241114',
  },
  hiddenCamera: {
    width: 1,
    height: 1,
    opacity: 0,
    position: 'absolute',
  },
  secretCornerTrigger: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 72,
    height: 72,
    zIndex: 20,
    backgroundColor: 'transparent',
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
    color: '#F5FAF7',
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 2.2,
  },
  subtitle: {
    color: '#A9C7BA',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 2.2,
    marginTop: 7,
  },
  subtitleActive: {
    color: '#E8B3B8',
  },
  centerSection: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideSliderTrack: {
    width: 34,
    height: 176,
    borderRadius: 17,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.13)',
  },
  leftSliderTrack: {
    marginRight: 6,
  },
  rightSliderTrack: {
    marginLeft: 6,
  },
  sideSliderTrackActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  sliderGlyph: {
    color: 'rgba(226, 243, 235, 0.45)',
    fontSize: 11,
    fontWeight: '700',
  },
  sliderRail: {
    flex: 1,
    width: 4,
    marginVertical: 8,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  sliderFill: {
    width: '100%',
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
  },
  intensityBadge: {
    alignSelf: 'center',
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  intensityBadgeText: {
    color: '#F5FAF7',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  outerGlassRing: {
    width: 224,
    height: 224,
    borderRadius: 112,
    padding: 13,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  outerGlassRingActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderColor: 'rgba(255, 195, 202, 0.24)',
  },
  powerTouchable: {
    flex: 1,
    borderRadius: 99,
    overflow: 'hidden',
  },
  powerButton: {
    flex: 1,
    borderRadius: 99,
    backgroundColor: 'rgba(24, 154, 103, 0.86)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    overflow: 'hidden',
  },
  powerButtonActive: {
    backgroundColor: 'rgba(200, 58, 70, 0.88)',
    borderColor: 'rgba(255, 200, 206, 0.3)',
  },
  glassHighlight: {
    position: 'absolute',
    top: -12,
    width: 148,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  glassInnerRim: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  powerIconCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  powerLabel: {
    color: '#F4FBF8',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1.8,
    marginTop: 10,
  },
  strobeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 18,
  },
  strobeStepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  strobeStepDisabled: {
    opacity: 0.35,
  },
  strobeStepText: {
    color: '#F5FAF7',
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 24,
  },
  strobeMainBtn: {
    paddingHorizontal: 22,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  strobeMainBtnActive: {
    backgroundColor: 'rgba(24, 154, 103, 0.35)',
    borderColor: 'rgba(130, 240, 190, 0.55)',
  },
  strobeMainText: {
    color: '#F5FAF7',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  bottomSection: {
    width: '100%',
    gap: 14,
  },
  timerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingVertical: 15,
    overflow: 'hidden',
  },
  glassSurfaceActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 195, 202, 0.18)',
  },
  glassCardTopLine: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  timerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  timerTextGroup: {
    gap: 2,
    alignItems: 'center',
  },
  timerTitle: {
    color: '#F2F8F5',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.4,
    textAlign: 'center',
  },
  timerValue: {
    color: '#B5CEC3',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  plusBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusBadgeActive: {
    backgroundColor: 'rgba(255, 180, 188, 0.12)',
    borderColor: 'rgba(255, 195, 202, 0.3)',
  },
  plusBadgeText: {
    color: '#E6F5EE',
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 20,
    textAlign: 'center',
  },
  plusBadgeTextActive: {
    color: '#F8CED2',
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
    paddingVertical: 11,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  presetPillActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderColor: 'rgba(255, 255, 255, 0.36)',
  },
  presetText: {
    color: '#C3D7CE',
    fontSize: 13,
    fontWeight: '600',
  },
  presetTextActive: {
    color: '#FFFFFF',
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
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(233, 130, 138, 0.34)',
  },
  offButtonActive: {
    backgroundColor: 'rgba(185, 52, 64, 0.24)',
    borderColor: 'rgba(245, 145, 154, 0.52)',
  },
  offText: {
    color: '#EDA0A6',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  creditBackdrop: {
    flex: 1,
    backgroundColor: '#071411',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  wavesContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  liquidWaveTop: {
    position: 'absolute',
    top: -90,
    left: -70,
    width: 390,
    height: 290,
    borderRadius: 150,
    backgroundColor: 'rgba(34, 214, 142, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  liquidWaveMiddle: {
    position: 'absolute',
    top: '34%',
    right: -95,
    width: 420,
    height: 310,
    borderRadius: 165,
    backgroundColor: 'rgba(24, 154, 103, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  liquidWaveBottom: {
    position: 'absolute',
    bottom: -110,
    left: -60,
    width: 430,
    height: 300,
    borderRadius: 160,
    backgroundColor: 'rgba(56, 232, 162, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  creditGlassCard: {
    position: 'relative',
    width: '100%',
    borderRadius: 32,
    paddingVertical: 38,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.26)',
    overflow: 'hidden',
  },
  creditSecretHitbox: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 5,
    backgroundColor: 'transparent',
  },
  emailBalloon: {
    marginTop: 18,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    zIndex: 10,
  },
  emailBalloonText: {
    color: '#F5FAF7',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  creditRole: {
    color: '#E2F3EB',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 1,
    textAlign: 'center',
  },
  creditName: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 3.2,
    marginTop: 14,
    textAlign: 'center',
  },
  creditCloseBtn: {
    marginTop: 24,
    paddingHorizontal: 26,
    paddingVertical: 11,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  creditCloseText: {
    color: '#F2FAF6',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 10, 8, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#122B24',
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    overflow: 'hidden',
  },
  modalTitle: {
    color: '#F5FAF7',
    fontSize: 21,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalSubtitle: {
    color: '#B5CEC3',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 18,
    lineHeight: 20,
  },
  modalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalOption: {
    width: '30.5%',
    minHeight: 74,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  modalOptionActive: {
    backgroundColor: 'rgba(24, 154, 103, 0.85)',
    borderColor: 'rgba(255, 255, 255, 0.34)',
  },
  modalOptionText: {
    color: '#DCEBE4',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 20,
  },
  modalOptionTextActive: {
    color: '#FFFFFF',
  },
  modalCustomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  customInput: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 14,
    color: '#F5FAF7',
    fontSize: 14,
  },
  confirmBtn: {
    height: 48,
    paddingHorizontal: 22,
    borderRadius: 16,
    backgroundColor: 'rgba(24, 154, 103, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelBtn: {
    marginTop: 14,
    alignItems: 'center',
    paddingVertical: 6,
  },
  cancelBtnText: {
    color: '#B5CEC3',
    fontSize: 15,
    fontWeight: '600',
  },
});
