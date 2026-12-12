import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  TextInput,
  StatusBar,
  Alert,
  Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isOn, setIsOn] = useState(false);

  // Temporizador
  const [selectedMinutes, setSelectedMinutes] = useState(0); // 0 = sem limite
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('');

  // Animação de pulso suave no botão
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission]);

  // Efeito de pulso quando ligada
  useEffect(() => {
    if (isOn) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.04,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isOn]);

  // Lógica da contagem regressiva
  useEffect(() => {
    let interval = null;

    if (isOn && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsOn(false);
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isOn, secondsLeft]);

  const handleTurnOn = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert(
          'Permissão necessária',
          'Ative a permissão de câmera para controlar o flash LED.'
        );
        return;
      }
    }

    if (!isOn) {
      if (selectedMinutes > 0) {
        setSecondsLeft(selectedMinutes * 60);
      } else {
        setSecondsLeft(0);
      }
      setIsOn(true);
    }
  };

  const handleTurnOff = () => {
    setIsOn(false);
    setSecondsLeft(0);
  };

  const selectPresetTime = (mins) => {
    setSelectedMinutes(mins);
    if (isOn) {
      setSecondsLeft(mins > 0 ? mins * 60 : 0);
    }
    setModalVisible(false);
  };

  const applyCustomTime = () => {
    const parsed = parseInt(customMinutes, 10);
    if (!isNaN(parsed) && parsed > 0 && parsed <= 999) {
      selectPresetTime(parsed);
      setCustomMinutes('');
    } else {
      Alert.alert('Tempo inválido', 'Digite um valor entre 1 e 999 minutos.');
    }
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <LinearGradient
      colors={['#060B13', '#0D1726', '#101F2E']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#060B13" />

      {/* Luz ambiente no fundo para realçar o efeito Liquid Glass */}
      <View
        style={[
          styles.ambientOrbTop,
          {
            backgroundColor: isOn
              ? 'rgba(16, 185, 129, 0.28)'
              : 'rgba(16, 185, 129, 0.14)',
          },
        ]}
      />
      <View style={styles.ambientOrbBottom} />

      {/* Câmera invisível apenas para acionar o flash LED do hardware */}
      {permission?.granted && (
        <CameraView
          style={styles.hiddenCamera}
          facing="back"
          enableTorch={isOn}
        />
      )}

      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.title}>LANTERNA</Text>
        <Text style={styles.subtitle}>
          {isOn ? 'LÂMPADA ATIVA' : 'PRONTA PARA USO'}
        </Text>
      </View>

      {/* Botão Gigante Verde: LIGAR */}
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleTurnOn}
          style={[styles.mainButtonOuter, isOn && styles.glowGreenActive]}
        >
          <LinearGradient
            colors={['#4ADE80', '#10B981', '#047857']}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={styles.mainButtonInner}
          >
            <View style={styles.liquidReflection} />
            <Text style={styles.powerIcon}>⏻</Text>
            <Text style={styles.mainButtonText}>
              {isOn ? 'LIGADA' : 'LIGAR'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Visor de contagem regressiva quando houver timer ativo */}
      <View style={styles.countdownBox}>
        {isOn && secondsLeft > 0 ? (
          <Text style={styles.countdownText}>
            Desliga em {formatTime(secondsLeft)}
          </Text>
        ) : (
          <Text style={styles.statusIdleText}>
            {selectedMinutes > 0
              ? `Programado para ${selectedMinutes} min`
              : ' '}
          </Text>
        )}
      </View>

      {/* Seletor de Temporizador Liquid Glass */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setModalVisible(true)}
        style={styles.timerBar}
      >
        <LinearGradient
          colors={['rgba(255, 255, 255, 0.14)', 'rgba(255, 255, 255, 0.05)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.timerBarGradient}
        >
          <Text style={styles.timerIcon}>⏱</Text>
          <View>
            <Text style={styles.timerLabel}>TEMPORIZADOR</Text>
            <Text style={styles.timerValue}>
              {selectedMinutes === 0
                ? 'Sem limite de tempo'
                : `${selectedMinutes} minuto${selectedMinutes > 1 ? 's' : ''}`}
            </Text>
          </View>
          <Text style={styles.timerArrow}>▾</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Botões rápidos de tempo (1, 5, 15, 30 min) */}
      <View style={styles.quickChipsRow}>
        {[1, 5, 15, 30].map((mins) => (
          <TouchableOpacity
            key={mins}
            onPress={() => selectPresetTime(mins)}
            style={[
              styles.quickChip,
              selectedMinutes === mins && styles.quickChipActive,
            ]}
          >
            <Text
              style={[
                styles.quickChipText,
                selectedMinutes === mins && styles.quickChipTextActive,
              ]}
            >
              {mins} min
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Botão Vermelho Separado embaixo: DESLIGAR */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleTurnOff}
        style={[styles.offButton, isOn && styles.offButtonActive]}
      >
        <LinearGradient
          colors={
            isOn
              ? ['rgba(239, 68, 68, 0.45)', 'rgba(185, 28, 28, 0.35)']
              : ['rgba(239, 68, 68, 0.22)', 'rgba(153, 27, 27, 0.15)']
          }
          style={styles.offButtonGradient}
        >
          <Text style={styles.offButtonText}>DESLIGAR</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Modal para escolher qualquer tempo personalizado */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalGlassCard}>
            <Text style={styles.modalTitle}>Definir Tempo da Lâmpada</Text>
            <Text style={styles.modalDesc}>
              Escolha em quanto tempo a lanterna deve desligar sozinha:
            </Text>

            <View style={styles.presetGrid}>
              {[
                { label: 'Sem limite', val: 0 },
                { label: '1 min', val: 1 },
                { label: '5 min', val: 5 },
                { label: '15 min', val: 15 },
                { label: '30 min', val: 30 },
                { label: '60 min', val: 60 },
              ].map((item) => (
                <TouchableOpacity
                  key={item.val}
                  style={[
                    styles.presetChip,
                    selectedMinutes === item.val && styles.presetChipActive,
                  ]}
                  onPress={() => selectPresetTime(item.val)}
                >
                  <Text
                    style={[
                      styles.presetChipText,
                      selectedMinutes === item.val && styles.presetChipTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.customRow}>
              <TextInput
                style={styles.input}
                placeholder="Outro tempo (min)"
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="numeric"
                maxLength={3}
                value={customMinutes}
                onChangeText={setCustomMinutes}
              />
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={applyCustomTime}
              >
                <Text style={styles.applyBtnText}>Definir</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.closeModalBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeModalText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 64,
    paddingBottom: 44,
    paddingHorizontal: 24,
  },
  hiddenCamera: {
    width: 1,
    height: 1,
    position: 'absolute',
    opacity: 0,
  },
  ambientOrbTop: {
    position: 'absolute',
    top: 80,
    width: 340,
    height: 340,
    borderRadius: 170,
  },
  ambientOrbBottom: {
    position: 'absolute',
    bottom: -60,
    left: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(16, 185, 129, 0.10)',
  },
  header: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 3,
    color: '#F8FAFC',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 2,
    color: 'rgba(248, 250, 252, 0.6)',
    marginTop: 6,
  },
  mainButtonOuter: {
    width: 224,
    height: 224,
    borderRadius: 112,
    padding: 10,
    backgroundColor: 'rgba(52, 211, 153, 0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(110, 231, 183, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 28,
    elevation: 18,
  },
  glowGreenActive: {
    shadowOpacity: 0.95,
    shadowRadius: 38,
    borderColor: '#A7F3D0',
  },
  mainButtonInner: {
    width: '100%',
    height: '100%',
    borderRadius: 102,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  liquidReflection: {
    position: 'absolute',
    top: 12,
    width: 135,
    height: 56,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  powerIcon: {
    fontSize: 58,
    color: '#FFFFFF',
    fontWeight: '300',
    marginBottom: 4,
  },
  mainButtonText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 2,
    color: '#FFFFFF',
  },
  countdownBox: {
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#6EE7B7',
    letterSpacing: 1,
  },
  statusIdleText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.55)',
  },
  timerBar: {
    width: '100%',
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  timerBarGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 22,
  },
  timerIcon: {
    fontSize: 24,
    marginRight: 14,
  },
  timerLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: '#FFFFFF',
  },
  timerValue: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 2,
  },
  timerArrow: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.75)',
    marginLeft: 'auto',
  },
  quickChipsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
  },
  quickChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
  },
  quickChipActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
    borderColor: '#34D399',
  },
  quickChipText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13,
    fontWeight: '600',
  },
  quickChipTextActive: {
    color: '#6EE7B7',
    fontWeight: '800',
  },
  offButton: {
    width: '56%',
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(239, 68, 68, 0.55)',
    marginTop: 8,
  },
  offButtonActive: {
    borderColor: '#F87171',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 18,
    elevation: 10,
  },
  offButtonGradient: {
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offButtonText: {
    color: '#FCA5A5',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 18, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalGlassCard: {
    width: '100%',
    borderRadius: 30,
    padding: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  modalDesc: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.65)',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  presetChip: {
    width: '30%',
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
  },
  presetChipActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
    borderColor: '#34D399',
  },
  presetChipText: {
    color: '#E2E8F0',
    fontWeight: '600',
    fontSize: 13,
  },
  presetChipTextActive: {
    color: '#6EE7B7',
    fontWeight: '800',
  },
  customRow: {
    flexDirection: 'row',
    marginTop: 18,
    gap: 10,
  },
  input: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    color: '#FFFFFF',
    fontSize: 15,
  },
  applyBtn: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  closeModalBtn: {
    marginTop: 18,
    paddingVertical: 10,
    alignItems: 'center',
  },
  closeModalText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
    fontWeight: '600',
  },
});
