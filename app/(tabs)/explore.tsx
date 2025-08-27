import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';

import { BookCard } from '@/components/BookCard';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { FavoritesStorageService } from '@/services/favoritesStorage';
import { Book } from '@/types/book';

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const favoritesList = await FavoritesStorageService.getFavorites();
      setFavorites(favoritesList);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los favoritos');
    } finally {
      setLoading(false);
    }
  };

  const handleBookPress = (book: Book) => {
    router.push({
      pathname: '/book-details',
      params: { bookId: book.id }
    });
  };

  const handleRemoveFavorite = async (book: Book) => {
    Alert.alert(
      'Remover de favoritos',
      `¿Estás seguro de que quieres remover "${book.title}" de tus favoritos?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await FavoritesStorageService.removeFromFavorites(book.id);
              setFavorites(prev => prev.filter(fav => fav.id !== book.id));
              Alert.alert('Éxito', 'Libro removido de favoritos');
            } catch (error) {
              Alert.alert('Error', 'No se pudo remover de favoritos');
            }
          },
        },
      ]
    );
  };

  const handleClearAllFavorites = () => {
    Alert.alert(
      'Limpiar favoritos',
      '¿Estás seguro de que quieres remover todos los libros de favoritos?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar todo',
          style: 'destructive',
          onPress: async () => {
            try {
              await FavoritesStorageService.clearFavorites();
              setFavorites([]);
              Alert.alert('Éxito', 'Todos los favoritos han sido removidos');
            } catch (error) {
              Alert.alert('Error', 'No se pudieron limpiar los favoritos');
            }
          },
        },
      ]
    );
  };

  const renderBookItem = ({ item }: { item: Book }) => (
    <BookCard
      book={item}
      onPress={handleBookPress}
      showFavoriteButton={true}
      isFavorite={true}
      onFavoritePress={handleRemoveFavorite}
    />
  );

  const renderContent = () => {
    if (loading) {
      return <LoadingSpinner message="Cargando favoritos..." />;
    }

    if (favorites.length === 0) {
      return (
        <EmptyState
          title="No tienes favoritos"
          message="Los libros que agregues a favoritos aparecerán aquí"
          icon="❤️"
        />
      );
    }

    return (
      <FlatList
        data={favorites}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <ThemedText style={[styles.resultsText, { color: colors.text }]}>
                {favorites.length} libro{favorites.length !== 1 ? 's' : ''} en favoritos
              </ThemedText>
              <TouchableOpacity
                onPress={handleClearAllFavorites}
                style={[styles.clearButton, { backgroundColor: colors.tint }]}
              >
                <ThemedText style={styles.clearButtonText}>Limpiar todo</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        }
      />
    );
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      <View style={styles.titleHeader}>
        <ThemedText style={[styles.title, { color: colors.text }]}>
          Mis Favoritos
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.tabIconDefault }]}>
          Tus libros guardados
        </ThemedText>
      </View>

      {renderContent()}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  titleHeader: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
  },
  listContainer: {
    paddingBottom: 20,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultsText: {
    fontSize: 14,
    fontWeight: '500',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  clearButtonText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
  },
});
