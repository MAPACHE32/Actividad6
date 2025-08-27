import React, { useState, useEffect, useCallback } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActionSheetIOS,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from './ThemedText';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { ReadingStatus, Book } from '@/types/book';
import { ReadingListStorageService } from '@/services/readingListStorage';

interface ReadingStatusButtonProps {
  book: Book;
  onStatusChange?: (status: ReadingStatus | null) => void;
  compact?: boolean;
}

const statusConfig = {
  'want-to-read': {
    icon: 'bookmark-outline' as const,
    label: 'Quiero leer',
    color: '#007AFF',
  },
  'currently-reading': {
    icon: 'book-outline' as const,
    label: 'Leyendo',
    color: '#FF9500',
  },
  'read': {
    icon: 'checkmark-circle' as const,
    label: 'Leído',
    color: '#34C759',
  },
  'favorite': {
    icon: 'heart' as const,
    label: 'Favorito',
    color: '#FF3B30',
  },
};

export function ReadingStatusButton({ book, onStatusChange, compact = false }: ReadingStatusButtonProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [currentStatus, setCurrentStatus] = useState<ReadingStatus | null>(null);

  const checkCurrentStatus = useCallback(async () => {
    try {
      const status = await ReadingListStorageService.isInReadingList(book.id);
      setCurrentStatus(status);
    } catch (error) {
      console.error('Error checking reading status:', error);
    }
  }, [book.id]);

  useEffect(() => {
    checkCurrentStatus();
  }, [checkCurrentStatus]);

  const handleStatusChange = async (newStatus: ReadingStatus | null) => {
    try {
      if (newStatus === null) {
        await ReadingListStorageService.removeFromReadingList(book.id);
        setCurrentStatus(null);
        Alert.alert('Éxito', 'Libro removido de tu lista de lectura');
      } else if (currentStatus) {
        await ReadingListStorageService.updateReadingStatus(book.id, newStatus);
        setCurrentStatus(newStatus);
        Alert.alert('Éxito', `Estado actualizado a "${statusConfig[newStatus].label}"`);
      } else {
        await ReadingListStorageService.addToReadingList(book, newStatus);
        setCurrentStatus(newStatus);
        Alert.alert('Éxito', `Libro agregado como "${statusConfig[newStatus].label}"`);
      }
      
      onStatusChange?.(newStatus);
    } catch {
      Alert.alert('Error', 'No se pudo actualizar el estado de lectura');
    }
  };

  const showStatusOptions = () => {
    const options = [
      'Quiero leer',
      'Leyendo actualmente',
      'Ya leído',
      'Favorito',
      ...(currentStatus ? ['Remover de lista'] : []),
      'Cancelar',
    ];

    const statusMap: ReadingStatus[] = ['want-to-read', 'currently-reading', 'read', 'favorite'];

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: options.length - 1,
          destructiveButtonIndex: currentStatus ? options.length - 2 : undefined,
          title: 'Cambiar estado de lectura',
        },
        (buttonIndex) => {
          if (buttonIndex < statusMap.length) {
            handleStatusChange(statusMap[buttonIndex]);
          } else if (currentStatus && buttonIndex === options.length - 2) {
            handleStatusChange(null);
          }
        }
      );
    } else {
      // Para Android, usar Alert con botones
      const buttons = statusMap.map((status, index) => ({
        text: options[index],
        onPress: () => handleStatusChange(status),
      }));

      if (currentStatus) {
        buttons.push({
          text: 'Remover de lista',
          onPress: () => handleStatusChange(null),
        });
      }

      buttons.push({
        text: 'Cancelar',
        onPress: () => Promise.resolve(),
      });

      Alert.alert('Cambiar estado de lectura', 'Selecciona una opción:', buttons);
    }
  };

  const config = currentStatus ? statusConfig[currentStatus] : null;

  if (compact) {
    return (
      <TouchableOpacity
        style={[
          styles.compactButton,
          {
            backgroundColor: config ? config.color : colors.tabIconDefault,
          },
        ]}
        onPress={showStatusOptions}
      >
        <Ionicons
          name={config ? config.icon : 'add'}
          size={16}
          color="white"
        />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: config ? config.color : colors.background,
          borderColor: config ? config.color : colors.tabIconDefault,
        },
      ]}
      onPress={showStatusOptions}
    >
      <Ionicons
        name={config ? config.icon : 'add'}
        size={20}
        color={config ? 'white' : colors.text}
      />
      <ThemedText
        style={[
          styles.buttonText,
          {
            color: config ? 'white' : colors.text,
          },
        ]}
      >
        {config ? config.label : 'Agregar a lista'}
      </ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  compactButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
