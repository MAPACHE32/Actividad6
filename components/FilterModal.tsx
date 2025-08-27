import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { SearchFilters } from '@/types/book';
import { BooksApiService } from '@/services/booksApi';
import { Picker } from '@react-native-picker/picker';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (filters: SearchFilters) => void;
  currentFilters?: SearchFilters;
}

export function FilterModal({ visible, onClose, onApplyFilters, currentFilters }: FilterModalProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [filters, setFilters] = useState<SearchFilters>(currentFilters || {});
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const cats = await BooksApiService.getPopularCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleApplyFilters = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleClearFilters = () => {
    setFilters({});
    onApplyFilters({});
    onClose();
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 50 }, (_, i) => currentYear - i);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.tabIconDefault }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText style={[styles.title, { color: colors.text }]}>
            Filtros de Búsqueda
          </ThemedText>
          <TouchableOpacity onPress={handleClearFilters} style={styles.clearButton}>
            <ThemedText style={[styles.clearText, { color: colors.tint }]}>
              Limpiar
            </ThemedText>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Categoría */}
          <View style={styles.section}>
            <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
              Categoría
            </ThemedText>
            <View style={[styles.pickerContainer, { backgroundColor: '#f8f9fa', borderColor: colors.tabIconDefault }]}>
              <Picker
                selectedValue={filters.category || ''}
                onValueChange={(value: string) => setFilters({ ...filters, category: value || undefined })}
                style={[styles.picker, { color: '#333333' }]}
                dropdownIconColor="#333333"
              >
                <Picker.Item label="Todas las categorías" value="" />
                {categories.map((category) => (
                  <Picker.Item key={category} label={category} value={category} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Año de Publicación */}
          <View style={styles.section}>
            <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
              Año de Publicación
            </ThemedText>
            
            <View style={styles.yearRow}>
              <View style={styles.yearColumn}>
                <ThemedText style={[styles.yearLabel, { color: colors.tabIconDefault }]}>
                  Desde
                </ThemedText>
                <View style={[styles.pickerContainer, { backgroundColor: '#f8f9fa', borderColor: colors.tabIconDefault }]}>
                  <Picker
                    selectedValue={filters.minYear?.toString() || ''}
                    onValueChange={(value: string) => setFilters({ ...filters, minYear: value ? parseInt(value) : undefined })}
                    style={[styles.picker, { color: '#333333' }]}
                    dropdownIconColor="#333333"
                  >
                    <Picker.Item label="Cualquier año" value="" />
                    {years.map((year) => (
                      <Picker.Item key={year} label={year.toString()} value={year.toString()} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.yearColumn}>
                <ThemedText style={[styles.yearLabel, { color: colors.tabIconDefault }]}>
                  Hasta
                </ThemedText>
                <View style={[styles.pickerContainer, { backgroundColor: '#f8f9fa', borderColor: colors.tabIconDefault }]}>
                  <Picker
                    selectedValue={filters.maxYear?.toString() || ''}
                    onValueChange={(value: string) => setFilters({ ...filters, maxYear: value ? parseInt(value) : undefined })}
                    style={[styles.picker, { color: '#333333' }]}
                    dropdownIconColor="#333333"
                  >
                    <Picker.Item label="Cualquier año" value="" />
                    {years.map((year) => (
                      <Picker.Item key={year} label={year.toString()} value={year.toString()} />
                    ))}
                  </Picker>
                </View>
              </View>
            </View>
          </View>

          {/* Ordenar por */}
          <View style={styles.section}>
            <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
              Ordenar por
            </ThemedText>
            <View style={[styles.pickerContainer, { backgroundColor: '#f8f9fa', borderColor: colors.tabIconDefault }]}>
              <Picker
                selectedValue={filters.sortBy || 'relevance'}
                onValueChange={(value: string) => setFilters({ ...filters, sortBy: value as 'relevance' | 'newest' | 'oldest' | 'rating' })}
                style={[styles.picker, { color: '#333333' }]}
                dropdownIconColor="#333333"
              >
                <Picker.Item label="Relevancia" value="relevance" />
                <Picker.Item label="Más recientes" value="newest" />
                <Picker.Item label="Más antiguos" value="oldest" />
                <Picker.Item label="Mejor calificados" value="rating" />
              </Picker>
            </View>
          </View>

          {/* Calificación mínima */}
          <View style={styles.section}>
            <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
              Calificación mínima
            </ThemedText>
            <View style={[styles.pickerContainer, { backgroundColor: '#f8f9fa', borderColor: colors.tabIconDefault }]}>
              <Picker
                selectedValue={filters.minRating?.toString() || ''}
                onValueChange={(value: string) => setFilters({ ...filters, minRating: value ? parseFloat(value) : undefined })}
                style={[styles.picker, { color: '#333333' }]}
                dropdownIconColor="#333333"
              >
                <Picker.Item label="Cualquier calificación" value="" />
                <Picker.Item label="⭐ 1+ estrellas" value="1" />
                <Picker.Item label="⭐⭐ 2+ estrellas" value="2" />
                <Picker.Item label="⭐⭐⭐ 3+ estrellas" value="3" />
                <Picker.Item label="⭐⭐⭐⭐ 4+ estrellas" value="4" />
                <Picker.Item label="⭐⭐⭐⭐⭐ 5 estrellas" value="5" />
              </Picker>
            </View>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: colors.tabIconDefault }]}>
          <TouchableOpacity
            style={[styles.applyButton, { backgroundColor: colors.tint }]}
            onPress={handleApplyFilters}
          >
            <ThemedText style={[styles.applyButtonText, { color: '#FFFFFF' }]}>
              Aplicar Filtros
            </ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  closeButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  clearButton: {
    padding: 8,
  },
  clearText: {
    fontSize: 16,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  yearRow: {
    flexDirection: 'row',
    gap: 16,
  },
  yearColumn: {
    flex: 1,
  },
  yearLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  footer: {
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  applyButton: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
