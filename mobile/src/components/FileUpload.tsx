import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';

interface FileUploadProps {
  onFileSelected: (file: DocumentPicker.DocumentResult) => void;
  disabled?: boolean;
  acceptedTypes?: string[];
}

/**
 * Componente para subir archivos PDF
 * Permite a los estudiantes seleccionar y subir archivos PDF para sus tareas
 */
export default function FileUpload({ 
  onFileSelected, 
  disabled = false,
  acceptedTypes = ['application/pdf']
}: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentResult | null>(null);
  const [uploading, setUploading] = useState(false);

  const pickDocument = async () => {
    try {
      setUploading(true);
      
      const result = await DocumentPicker.getDocumentAsync({
        type: acceptedTypes,
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        
        // Verificar que el archivo sea PDF
        if (file.mimeType !== 'application/pdf') {
          Alert.alert('Error', 'Solo se permiten archivos PDF');
          return;
        }

        // Verificar tamaño del archivo (máximo 10MB)
        if (file.size && file.size > 10 * 1024 * 1024) {
          Alert.alert('Error', 'El archivo es demasiado grande. Máximo 10MB');
          return;
        }

        setSelectedFile(result);
        onFileSelected(result);
        
        Alert.alert('Éxito', `Archivo seleccionado: ${file.name}`);
      }
    } catch (error) {
      console.error('Error seleccionando archivo:', error);
      Alert.alert('Error', 'No se pudo seleccionar el archivo');
    } finally {
      setUploading(false);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    onFileSelected({ canceled: true });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Adjuntar Archivo PDF</Text>
      
      {selectedFile && !selectedFile.canceled && selectedFile.assets ? (
        <View style={styles.fileInfo}>
          <View style={styles.fileDetails}>
            <Text style={styles.fileName} numberOfLines={1}>
              📄 {selectedFile.assets[0].name}
            </Text>
            <Text style={styles.fileSize}>
              {(selectedFile.assets[0].size! / 1024 / 1024).toFixed(2)} MB
            </Text>
          </View>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={clearFile}
            disabled={disabled}
          >
            <Text style={styles.removeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.uploadButton, disabled && styles.uploadButtonDisabled]}
          onPress={pickDocument}
          disabled={disabled || uploading}
          accessibilityRole="button"
          accessibilityLabel="Seleccionar archivo PDF"
        >
          <Text style={[styles.uploadButtonText, disabled && styles.uploadButtonTextDisabled]}>
            {uploading ? 'Seleccionando...' : '📁 Seleccionar PDF'}
          </Text>
        </TouchableOpacity>
      )}
      
      <Text style={styles.helpText}>
        Solo archivos PDF. Tamaño máximo: 10MB
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  uploadButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3b82f6',
    borderStyle: 'dashed',
  },
  uploadButtonDisabled: {
    backgroundColor: '#e5e7eb',
    borderColor: '#d1d5db',
  },
  uploadButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  uploadButtonTextDisabled: {
    color: '#9ca3af',
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 4,
  },
  fileSize: {
    fontSize: 14,
    color: '#6b7280',
  },
  removeButton: {
    backgroundColor: '#ef4444',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  removeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  helpText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
});
