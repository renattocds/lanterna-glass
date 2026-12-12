import React, { useEffect, useRef, useState } from 'react';
import {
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
  const [modalVisible, setModalVisible] = useState(false);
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
              onPress={handleTogglePower}
              style={styles.powerTouchable}
            >
              <View style={[styles.powerButton, isOn && styles.powerButtonActive]}>
                <View style={styles.glassHighlight} />
                <View style={styles.powerIconCenter}>
                  <PowerSymbol size={52} color="#F2FFF9" />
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
              name="chevron-down"
              size={20}
              color="#A8C4B8"
            />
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
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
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
                  draftMinutes === null && !customMinutesText && styles.modalOptionActive,
                ]}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    draftMinutes === null && !customMinutesText && styles.modalOptionTextActive,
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
                placeholderTextColor="#7F988E"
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
    backgroundColor: 'rgba(130, 205, 175, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(165, 230, 202, 0.28)',
    shadowColor: '#22D68E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 4,
  },
  outerGlassRingActive: {
    backgroundColor: 'rgba(225, 95, 110, 0.14)',
    borderColor: 'rgba(245, 140, 152, 0.35)',
    shadowColor: '#D95362',
    shadowOpacity: 0.22,
    shadowRadius: 24,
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
    borderColor: 'rgba(255, 255, 255, 0.22)',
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
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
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
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderColor: 'rgba(255, 255, 255, 0.14)',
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
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  presetPillActive: {
    backgroundColor: 'rgba(34, 214, 142, 0.22)',
    borderColor: 'rgba(85, 238, 176, 0.62)',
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
    backgroundColor: 'rgba(130, 42, 48, 0.2)',
    borderWidth: 1.2,
    borderColor: 'rgba(210, 75, 85, 0.4)',
    shadowColor: '#D94854',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  offButtonActive: {
    backgroundColor: 'rgba(165, 45, 55, 0.3)',
    borderColor: 'rgba(240, 95, 105, 0.62)',
  },
  offText: {
    color: '#E9828A',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.5,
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
    backgroundColor: '#102922',
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(165, 230, 202, 0.22)',
  },
  modalTitle: {
    color: '#F4F9F6',
    fontSize: 22,
    fontWeight: '800',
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
    backgroundColor: '#158A5E',
    borderColor: '#56E3A8',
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
    borderColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 14,
    color: '#F4F9F6',
    fontSize: 14,
  },
  confirmBtn: {
    height: 48,
    paddingHorizontal: 22,
    borderRadius: 16,
    backgroundColor: '#16A36E',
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
