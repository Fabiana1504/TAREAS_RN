import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

/**
 * Pantalla de carga inicial
 * Se muestra mientras se verifica el estado de autenticación del usuario
 */
export default function SplashScreen() {
  // El AuthContext ya maneja la carga automática de datos
  // No necesitamos hacer nada aquí, solo mostrar la pantalla de carga

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Logo o título de la app */}
        <Text style={styles.title}>
          School Tasks
        </Text>
        
        {/* Indicador de carga */}
        <ActivityIndicator 
          size="large" 
          color="#3b82f6" 
        />
        
        {/* Texto de carga */}
        <Text style={styles.subtitle}>
          Cargando aplicación...
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginBottom: 20,
  },
  subtitle: {
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 10,
  },
});
