import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, View, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { BookCard } from '@/components/BookCard';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { SearchBar } from '@/components/SearchBar';
import { FilterModal } from '@/components/FilterModal';
import { ReadingStatusButton } from '@/components/ReadingStatusButton';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { BooksApiService } from '@/services/booksApi';
import { FavoritesStorageService } from '@/services/favoritesStorage';
import { Book, SearchState, SearchFilters } from '@/types/book';

export default function SearchScreen() {
  const [searchState, setSearchState] = useState<SearchState>({
    query: '',
    loading: false,
    books: [],
    error: null,
    totalItems: 0,
  });
  const [filters, setFilters] = useState<SearchFilters>({});
  const [showFilters, setShowFilters] = useState(false);

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const handleSearch = async (query: string, searchFilters?: SearchFilters) => {
    if (!query.trim()) {
      setSearchState(prev => ({ ...prev, query: '', books: [], error: null }));
      return;
    }

    setSearchState(prev => ({ ...prev, query, loading: true, error: null }));

    try {
      const books = await BooksApiService.searchBooks(query, 20, searchFilters || filters);
      setSearchState(prev => ({
        ...prev,
        books,
        loading: false,
        totalItems: books.length,
      }));
    } catch {
      setSearchState(prev => ({
        ...prev,
        loading: false,
        error: 'Error al buscar libros',
      }));
      Alert.alert('Error', 'No se pudo realizar la búsqueda. Por favor, intenta de nuevo.');
    }
  };

  const handleApplyFilters = (newFilters: SearchFilters) => {
    setFilters(newFilters);
    setShowFilters(false);
    if (searchState.query) {
      handleSearch(searchState.query, newFilters);
    }
  };

  const handleReadingStatusChange = () => {
    // Recargar la búsqueda para reflejar cambios
    if (searchState.query) {
      handleSearch(searchState.query);
    }
  };

  const handleBookPress = (book: Book) => {
    router.push({
      pathname: '/book-details',
      params: { bookId: book.id }
    });
  };

  const handleFavoritePress = async (book: Book) => {
    try {
      const isFavorite = await FavoritesStorageService.isFavorite(book.id);
      
      if (isFavorite) {
        await FavoritesStorageService.removeFromFavorites(book.id);
        Alert.alert('Éxito', 'Libro removido de favoritos');
      } else {
        await FavoritesStorageService.addToFavorites(book);
        Alert.alert('Éxito', 'Libro agregado a favoritos');
      }
    } catch {
      Alert.alert('Error', 'No se pudo actualizar favoritos');
    }
  };

  const renderBookItem = ({ item }: { item: Book }) => (
    <View style={styles.bookItemContainer}>
      <BookCard
        book={item}
        onPress={handleBookPress}
        showFavoriteButton={true}
        onFavoritePress={handleFavoritePress}
      />
      <ReadingStatusButton
        book={item}
        onStatusChange={handleReadingStatusChange}
      />
    </View>
  );

  const renderContent = () => {
    if (searchState.loading) {
      return <LoadingSpinner message="Buscando libros..." />;
    }

    if (searchState.error) {
      return (
        <EmptyState
          title="Error en la búsqueda"
          message={searchState.error}
          icon="❌"
        />
      );
    }

    if (searchState.books.length === 0 && searchState.query) {
      return (
        <EmptyState
          title="No se encontraron libros"
          message="Intenta con otros términos de búsqueda"
          icon="🔍"
        />
      );
    }

    if (searchState.books.length === 0) {
      return (
        <View style={styles.welcomeContainer}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop&crop=center' }}
            style={styles.libraryImage}
            resizeMode="cover"
          />
          <EmptyState
            title="¡Bienvenido a BookFinder!"
            message="Busca tu libro favorito usando el campo de búsqueda arriba"
            icon="📚"
          />
        </View>
      );
    }

    return (
      <FlatList
        data={searchState.books}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.resultsHeader}>
            <ThemedText style={[styles.resultsText, { color: colors.text }]}>
              {searchState.totalItems} resultado{searchState.totalItems !== 1 ? 's' : ''} encontrado{searchState.totalItems !== 1 ? 's' : ''}
            </ThemedText>
          </View>
        }
      />
    );
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      <View style={styles.header}>
        <ThemedText style={[styles.title, { color: colors.text }]}>
          BookFinder
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.tabIconDefault }]}>
          Descubre tu próxima lectura
        </ThemedText>
        <ThemedText style={[styles.apiInfo, { color: colors.tabIconDefault }]}>
          💡 Para mejor rendimiento, configura una API key (ver API_SETUP.md)
        </ThemedText>
      </View>

      <View style={styles.searchContainer}>
        <SearchBar
          onSearch={handleSearch}
          loading={searchState.loading}
          placeholder="Buscar por título, autor o género..."
        />
        <TouchableOpacity
          style={[styles.filterButton, { backgroundColor: colors.tint }]}
          onPress={() => setShowFilters(true)}
        >
          <Ionicons name="filter" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {renderContent()}
      
      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApplyFilters={handleApplyFilters}
        currentFilters={filters}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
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
  apiInfo: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.7,
  },
  listContainer: {
    paddingBottom: 20,
  },
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultsText: {
    fontSize: 14,
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    alignItems: 'center',
    gap: 8,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  bookItemContainer: {
    marginBottom: 8,
  },
  welcomeContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  libraryImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 20,
    opacity: 0.8,
  },
});
