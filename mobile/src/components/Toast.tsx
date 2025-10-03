import React, { useEffect } from 'react';
import { View, Text, Animated, TouchableOpacity, StyleSheet } from 'react-native';

interface ToastProps {
  message: string;
  type?: 'success' | 'error';
  visible: boolean;
  onHide: () => void;
  duration?: number;
}

/**
 * Toast simple con posicionamiento absoluto en la parte superior
 * Soporta estilos de éxito y error con accesibilidad
 */
export default function Toast({
  message,
  type = 'success',
  visible,
  onHide,
  duration = 3000,
}: ToastProps) {
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    if (visible) {
      // Mostrar toast con animación
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false, // Cambiado a false para evitar el warning en web
      }).start();

      // Ocultar automáticamente después del tiempo especificado
      const timer = setTimeout(() => {
        hideToast();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const hideToast = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: false, // Cambiado a false para evitar el warning en web
    }).start(() => {
      onHide();
    });
  };

  // Iconos por tipo
  const typeIcons = {
    success: '✅',
    error: '❌',
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [
            {
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-50, 0],
              }),
            },
          ],
        },
      ]}
      accessibilityRole="alert"
      accessibilityLabel={`${type === 'success' ? 'Éxito' : 'Error'}: ${message}`}
    >
      <View style={[
        styles.toast,
        type === 'success' ? styles.successToast : styles.errorToast
      ]}>
        <View style={styles.content}>
          <Text style={styles.icon}>
            {typeIcons[type]}
          </Text>
          <Text style={styles.message}>
            {message}
          </Text>
        </View>
        
        <TouchableOpacity 
          onPress={hideToast} 
          style={styles.closeButton}
          accessibilityRole="button"
          accessibilityLabel="Cerrar notificación"
        >
          <Text style={styles.closeText}>×</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 48,
    left: 16,
    right: 16,
    zIndex: 50,
  },
  toast: {
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  successToast: {
    backgroundColor: '#10b981',
  },
  errorToast: {
    backgroundColor: '#ef4444',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    color: '#ffffff',
    fontSize: 18,
    marginRight: 8,
  },
  message: {
    color: '#ffffff',
    fontWeight: '500',
    flex: 1,
  },
  closeButton: {
    marginLeft: 8,
  },
  closeText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
