import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

const QUICK_PRESETS = [1, 5, 15, 30];
const MODAL_PRESETS = [1, 5, 15, 30, 60];

function PowerSymbol({ size = 54, color = '#F4FBF8' }) {
  const ringSize = size;
  const strokeWidth = Math.max(3.5, Math.round(size * 0.085));
  const stemHeight = Math.round(size * 0.43);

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

function LiquidWaveBackdrop({ visible }) {
  const waveOneAnim = useRef(new Animated.Value(0)).current;
  const waveTwoAnim = useRef(new Animated.Value(0)).current;
  const waveThreeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      waveOneAnim.stopAnimation();
      waveTwoAnim.stopAnimation();
      waveThreeAnim.stopAnimation();
      return;
    }

    const loopOne = Animated.loop(
      Animated.sequence([
        Animated.timing(waveOneAnim, {
          toValue: 1,
          duration: 3800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(waveOneAnim, {
          toValue: 0,
          duration: 3800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const loopTwo = Animated.loop(
      Animated.sequence([
        Animated.timing(waveTwoAnim, {
          toValue: 1,
          duration: 5000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(waveTwoAnim, {
          toValue: 0,
          duration: 5000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const loopThree = Animated.loop(
      Animated.sequence([
        Animated.timing(waveThreeAnim, {
          toValue: 1,
          duration: 4300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(waveThreeAnim, {
          toValue: 0,
          duration: 4300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    loopOne.start();
    loopTwo.start();
    loopThree.start();

    return () => {
      loopOne.stop();
      loopTwo.stop();
      loopThree.stop();
    };
  }, [visible, waveOneAnim, waveTwoAnim, waveThreeAnim]);

  const waveOneStyle = {
    transform: [
      {
        translateX: waveOneAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-32, 32],
        }),
      },
      {
        translateY: waveOneAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-14, 16],
        }),
      },
      {
        scale: waveOneAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.07],
        }),
      },
    ],
  };

  const waveTwoStyle = {
    transform: [
      {
        translateX: waveTwoAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [34, -30],
        }),
      },
      {
        translateY: waveTwoAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [16, -16],
        }),
      },
      {
        scale: waveTwoAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [1.05, 0.98],
        }),
      },
    ],
  };

  const waveThreeStyle = {
    transform: [
      {
        translateX: waveThreeAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-24, 24],
        }),
      },
      {
        translateY: waveThreeAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, -14],
        }),
      },
    ],
  };

  return (
    <View pointerEvents="none" style={styles.wavesContainer}>
      <Animated.View style={[styles.liquidWaveTop, waveOneStyle]} />
      <Animated.View style={[styles.liquidWaveMiddle, waveTwoStyle]} />
      <Animated.View style={[styles.liquidWaveBottom, waveThreeStyle]} />
    </View>
  );
}

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isOn, setIsOn] = useState(false);
  const [selectedMinutes, setSelectedMinutes] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [creditVisible, setCreditVisible] = useState(false);
  const [draftMinutes, setDraftMinutes] = useState(null);
  const [customMinutesText, setCustomMinutesText] = useState('');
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

  const applyMinutes = (mins) => {
    setSelectedMinutes(mins);
    if (isOn) {
      setRemainingSeconds(mins ? mins * 60 : null);
    }
  };

  const handleTurnOn = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const granted = await ensureCameraPermission();
    if (!granted) return;

    setRemainingSeconds(selectedMinutes ? selectedMinutes * 60 : null);
    setIsOn(true);
  };

  const handleTurnOff = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsOn(false);
    setRemainingSeconds(null);
  };

  const handleTogglePower = async () => {
    if (isOn) {
      await handleTurnOff();
    } else {
      await handleTurnOn();
    }
  };

  const handleQuickPreset = async (minutes) => {
    await Haptics.selectionAsync();
    const nextMins = selectedMinutes === minutes ? null : minutes;
    applyMinutes(nextMins);
  };

  const openTimerModal = async () => {
    await Haptics.selectionAsync();
    setDraftMinutes(selectedMinutes);
    setCustomMinutesText(
      selectedMinutes && !MODAL_PRESETS.includes(selectedMinutes)
        ? String(selectedMinutes)
        : ''
    );
    setModalVisible(true);
  };

  const openCreditScreen = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCreditVisible(true);
  };

  const handleConfirmModal = async () => {
    await Haptics.selectionAsync();
    const parsedCustom = parseInt(customMinutesText.trim(), 10);
    const finalMinutes =
      !Number.isNaN(parsedCustom) && parsedCustom > 0
        ? parsedCustom
        : draftMinutes;

    applyMinutes(finalMinutes || null);
    setModalVisible(false);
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

  const isCustomSelected =
    draftMinutes !== null && !MODAL_PRESETS.includes(draftMinutes);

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

      <TouchableOpacity
        activeOpacity={1}
        onPress={openCreditScreen}
        style={styles.secretCornerTrigger}
      />

      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>LANTERNA</Text>
          <Text style={[styles.subtitle, isOn && styles.subtitleActive]}>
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
        </View>

        <View style={styles.bottomSection}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={openTimerModal}
            style={[styles.timerCard, isOn && styles.glassSurfaceActive]}
          >
            <View style={styles.glassCardTopLine} />
            <View style={styles.timerLeft}>
              <MaterialCommunityIcons
                name="timer-outline"
                size={24}
                color={isOn ? '#F2B8BE' : '#B8D4C8'}
              />
              <View style={styles.timerTextGroup}>
                <Text style={styles.timerTitle}>TEMPORIZADOR</Text>
                <Text style={styles.timerValue}>{timerLabel}</Text>
              </View>
              <View style={[styles.plusBadge, isOn && styles.plusBadgeActive]}>
                <Text style={[styles.plusBadgeText, isOn && styles.plusBadgeTextActive]}>
                  +
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.presetsRow}>
            {QUICK_PRESETS.map((minutes) => {
              const active = selectedMinutes === minutes;
              return (
                <TouchableOpacity
                  key={minutes}
                  activeOpacity={0.85}
                  onPress={() => handleQuickPreset(minutes)}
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

      <Modal
        visible={creditVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreditVisible(false)}
      >
        <View style={styles.creditBackdrop}>
          <LiquidWaveBackdrop visible={creditVisible} />
          <View style={styles.creditGlassCard}>
            <View style={styles.creditGlassShine} />
            <Text style={styles.creditRole}>Desenvolvedo &amp; Designer</Text>
            <Text style={styles.creditName}>NATO</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setCreditVisible(false)}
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
            <View style={styles.glassCardTopLine} />
            <Text style={styles.modalTitle}>Definir Tempo da Lâmpada</Text>
            <Text style={styles.modalSubtitle}>
              Escolha em quanto tempo a lanterna deve desligar sozinha:
            </Text>

            <View style={styles.modalGrid}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  setDraftMinutes(null);
                  setCustomMinutesText('');
                }}
                style={[
                  styles.modalOption,
                  draftMinutes === null &&
                    !customMinutesText &&
                    styles.modalOptionActive,
                ]}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    draftMinutes === null &&
                      !customMinutesText &&
                      styles.modalOptionTextActive,
                  ]}
                >
                  Sem{'\n'}limite
                </Text>
              </TouchableOpacity>

              {MODAL_PRESETS.map((mins) => {
                const active = draftMinutes === mins && !customMinutesText;
                return (
                  <TouchableOpacity
                    key={mins}
                    activeOpacity={0.85}
                    onPress={() => {
                      setDraftMinutes(mins);
                      setCustomMinutesText('');
                    }}
                    style={[
                      styles.modalOption,
                      active && styles.modalOptionActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        active && styles.modalOptionTextActive,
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
                value={customMinutesText}
                onChangeText={(txt) => {
                  const onlyDigits = txt.replace(/[^0-9]/g, '');
                  setCustomMinutesText(onlyDigits);
                  if (onlyDigits) {
                    setDraftMinutes(parseInt(onlyDigits, 10));
                  } else if (isCustomSelected) {
                    setDraftMinutes(null);
                  }
                }}
                placeholder="Outro tempo (min)"
                placeholderTextColor="#8AA89C"
                keyboardType="number-pad"
                maxLength={4}
                style={styles.customInput}
              />

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={handleConfirmModal}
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
    </View>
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
    alignItems: 'center',
    justifyContent: 'center',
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
    alignItems: 'ce    alignItems: 'center',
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
  creditGlassShine: {
    position: 'absolute',
    top: -28,
    width: 240,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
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
