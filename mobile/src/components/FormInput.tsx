import React from 'react';
import { View, Text, TextInput, TextInputProps, StyleSheet } from 'react-native';
import { Control, Controller, FieldPath, FieldValues } from 'react-hook-form';

interface FormInputProps<T extends FieldValues> extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  name: FieldPath<T>;
  control: Control<T>;
  label: string;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  error?: string;
}

/**
 * Componente de input de formulario reutilizable
 * Usa Controller de react-hook-form con TextInput y clase "input"
 * Incluye etiquetas de accesibilidad y manejo de errores
 */
export default function FormInput<T extends FieldValues>({
  name,
  control,
  label,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  error,
  ...textInputProps
}: FormInputProps<T>) {
  return (
    <View style={styles.container}>
      {/* Label con accesibilidad */}
      <Text 
        style={styles.label}
        accessibilityRole="text"
        accessibilityLabel={label}
      >
        {label}
      </Text>
      
      {/* Input con Controller de react-hook-form */}
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            placeholder={placeholder}
            placeholderTextColor="#9CA3AF"
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            accessibilityRole="text"
            accessibilityLabel={`${label}, ${placeholder}`}
            accessibilityHint={error ? `Error: ${error}` : undefined}
            {...textInputProps}
          />
        )}
      />
      
      {/* Mensaje de error debajo del input */}
      {error && (
        <Text 
          style={styles.error}
          accessibilityRole="text"
          accessibilityLabel={`Error: ${error}`}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#111827',
  },
  error: {
    color: '#ef4444',
    fontSize: 14,
    marginTop: 4,
  },
});
