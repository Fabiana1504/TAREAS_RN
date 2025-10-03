import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';

/**
 * Overlay de carga de pantalla completa semi-transparente
 * Cubre toda la pantalla con ActivityIndicator centrado
 */
export default function LoadingOverlay() {
  return (
    <View 
      style={styles.overlay}
      accessibilityRole="none"
      accessibilityLabel="Cargando contenido"
    >
      <View style={styles.container}>
        <ActivityIndicator 
          size="large" 
          color="#3b82f6"
          accessibilityLabel="Indicador de carga"
        />
        <Text 
          style={styles.text}
          accessibilityRole="text"
          accessibilityLabel="Cargando contenido, por favor espere"
        >
          Cargando...
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 50,
  },
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  text: {
    color: '#374151',
    marginTop: 12,
    fontWeight: '500',
  },
});
