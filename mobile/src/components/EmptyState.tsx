import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface EmptyStateProps {
  icon: string;
  message: string;
}

/**
 * Componente para mostrar estados vacíos centrado
 * Muestra icono y mensaje centrados para listas vacías
 */
export default function EmptyState({
  icon,
  message,
}: EmptyStateProps) {
  return (
    <View 
      style={styles.container}
      accessibilityRole="none"
      accessibilityLabel={`Estado vacío: ${message}`}
    >
      {/* Icono centrado */}
      <Text 
        style={styles.icon}
        accessibilityRole="image"
        accessibilityLabel={`Icono: ${icon}`}
      >
        {icon}
      </Text>
      
      {/* Mensaje centrado */}
      <Text 
        style={styles.message}
        accessibilityRole="text"
        accessibilityLabel={message}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
  },
  message: {
    fontSize: 18,
    fontWeight: '500',
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
});
