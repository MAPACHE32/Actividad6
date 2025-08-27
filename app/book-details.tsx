import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Alert, Linking } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';

import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { BooksApiService } from '@/services/booksApi';
import { FavoritesStorageService } from '@/services/favoritesStorage';
import { Book } from '@/types/book';

export default function BookDetailsScreen() {
  const { bookId } = useLocalSearchParams<{ bookId: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    if (bookId) {
      loadBookDetails();
    }
  }, [bookId]);

  const loadBookDetails = async () => {
    if (!bookId) return;

    try {
      setLoading(true);
      const bookDetails = await BooksApiService.getBookDetails(bookId);
      if (bookDetails) {
        setBook(bookDetails);
        const favoriteStatus = await FavoritesStorageService.isFavorite(bookId);
        setIsFavorite(favoriteStatus);
      } else {
        Alert.alert('Error', 'No se pudo cargar los detalles del libro');
        router.back();
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar los detalles del libro');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleFavoriteToggle = async () => {
    if (!book) return;

    try {
      if (isFavorite) {
        await FavoritesStorageService.removeFromFavorites(book.id);
        setIsFavorite(false);
        Alert.alert('Éxito', 'Libro removido de favoritos');
      } else {
        await FavoritesStorageService.addToFavorites(book);
        setIsFavorite(true);
        Alert.alert('Éxito', 'Libro agregado a favoritos');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar favoritos');
    }
  };

  const handlePreviewLink = () => {
    if (book?.previewLink) {
      Linking.openURL(book.previewLink);
    }
  };

  const handleInfoLink = () => {
    if (book?.infoLink) {
      Linking.openURL(book.infoLink);
    }
  };

  const formatAuthors = () => {
    if (!book?.authors || book.authors.length === 0) {
      return 'Autor desconocido';
    }
    return book.authors.join(', ');
  };

  const formatPublishedDate = () => {
    if (!book?.publishedDate) {
      return 'Fecha desconocida';
    }
    return new Date(book.publishedDate).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCategories = () => {
    if (!book?.categories || book.categories.length === 0) {
      return 'Sin categorías';
    }
    return book.categories.join(', ');
  };

  const getImageUrl = () => {
    return book?.imageLinks?.thumbnail || 
           book?.imageLinks?.smallThumbnail || 
           'https://via.placeholder.com/300x450/cccccc/666666?text=Sin+Imagen';
  };

  if (loading) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <LoadingSpinner message="Cargando detalles..." />
      </ThemedView>
    );
  }

  if (!book) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <ThemedText style={[styles.errorText, { color: colors.text }]}>
          No se pudo cargar el libro
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header con imagen y botón de favoritos */}
        <View style={styles.header}>
          <Image
            source={{ uri: getImageUrl() }}
            style={styles.bookImage}
            contentFit="cover"
            placeholder="https://via.placeholder.com/300x450/cccccc/666666?text=Cargando..."
          />
          
          <TouchableOpacity
            style={[styles.favoriteButton, { backgroundColor: colors.card }]}
            onPress={handleFavoriteToggle}
          >
            <ThemedText style={styles.favoriteIcon}>
              {isFavorite ? '❤️' : '🤍'}
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Información del libro */}
        <View style={styles.content}>
          <ThemedText style={[styles.title, { color: colors.text }]}>
            {book.title}
          </ThemedText>

          <ThemedText style={[styles.author, { color: colors.tabIconDefault }]}>
            {formatAuthors()}
          </ThemedText>

          {book.averageRating && (
            <View style={styles.ratingContainer}>
              <ThemedText style={styles.rating}>⭐ {book.averageRating.toFixed(1)}</ThemedText>
              {book.ratingsCount && (
                <ThemedText style={[styles.ratingCount, { color: colors.tabIconDefault }]}>
                  ({book.ratingsCount} calificaciones)
                </ThemedText>
              )}
            </View>
          )}

          <View style={styles.infoContainer}>
            <InfoRow label="Publicado" value={formatPublishedDate()} colors={colors} />
            {book.pageCount && (
              <InfoRow label="Páginas" value={`${book.pageCount} páginas`} colors={colors} />
            )}
            <InfoRow label="Categorías" value={formatCategories()} colors={colors} />
          </View>

          {book.description && (
            <View style={styles.section}>
              <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
                Descripción
              </ThemedText>
              <ThemedText style={[styles.description, { color: colors.tabIconDefault }]}>
                {book.description}
              </ThemedText>
            </View>
          )}

          {/* Botones de acción */}
          <View style={styles.actionButtons}>
            {book.previewLink && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.tint }]}
                onPress={handlePreviewLink}
              >
                <ThemedText style={styles.actionButtonText}>Vista Previa</ThemedText>
              </TouchableOpacity>
            )}
            
            {book.infoLink && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.tint }]}
                onPress={handleInfoLink}
              >
                <ThemedText style={[styles.actionButtonText, { color: colors.tint }]}>
                  Más Información
                </ThemedText>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
  colors: any;
}

function InfoRow({ label, value, colors }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <ThemedText style={[styles.infoLabel, { color: colors.text }]}>
        {label}:
      </ThemedText>
      <ThemedText style={[styles.infoValue, { color: colors.tabIconDefault }]}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    position: 'relative',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 20,
  },
  bookImage: {
    width: 200,
    height: 300,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  favoriteButton: {
    position: 'absolute',
    top: 80,
    right: 50,
    width: 40,
    height: 40,
    borderRadius: 20,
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
  favoriteIcon: {
    fontSize: 20,
  },
  content: {
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 30,
  },
  author: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  rating: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  ratingCount: {
    fontSize: 14,
  },
  infoContainer: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    width: 80,
  },
  infoValue: {
    fontSize: 14,
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  actionButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 120,
    alignItems: 'center',
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
