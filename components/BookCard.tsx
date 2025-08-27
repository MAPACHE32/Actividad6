import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { Book } from '../types/book';
import { Colors } from '../constants/Colors';
import { useColorScheme } from '../hooks/useColorScheme';

interface BookCardProps {
  book: Book;
  onPress: (book: Book) => void;
  showFavoriteButton?: boolean;
  isFavorite?: boolean;
  onFavoritePress?: (book: Book) => void;
}

export function BookCard({ 
  book, 
  onPress, 
  showFavoriteButton = false, 
  isFavorite = false, 
  onFavoritePress 
}: BookCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const handlePress = () => {
    onPress(book);
  };

  const handleFavoritePress = () => {
    if (onFavoritePress) {
      onFavoritePress(book);
    }
  };

  const getImageUrl = () => {
    return book.imageLinks?.thumbnail || 
           book.imageLinks?.smallThumbnail || 
           'https://via.placeholder.com/128x192/cccccc/666666?text=Sin+Imagen';
  };

  const formatAuthors = () => {
    if (!book.authors || book.authors.length === 0) {
      return 'Autor desconocido';
    }
    return book.authors.join(', ');
  };

  const formatPublishedDate = () => {
    if (!book.publishedDate) {
      return '';
    }
    return new Date(book.publishedDate).getFullYear().toString();
  };

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: colors.background }]} 
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: getImageUrl() }}
          style={styles.image}
          contentFit="cover"
          placeholder="https://via.placeholder.com/128x192/cccccc/666666?text=Cargando..."
        />
        {showFavoriteButton && (
          <TouchableOpacity 
            style={[styles.favoriteButton, { backgroundColor: colors.background }]}
            onPress={handleFavoritePress}
          >
            <ThemedText style={[styles.favoriteIcon, { color: isFavorite ? '#FF6B6B' : colors.text }]}>
              {isFavorite ? '❤️' : '🤍'}
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>
      
      <View style={styles.content}>
        <ThemedText style={styles.title} numberOfLines={2}>
          {book.title}
        </ThemedText>
        
        <ThemedText style={styles.author} numberOfLines={1}>
          {formatAuthors()}
        </ThemedText>
        
        {book.publishedDate && (
          <ThemedText style={styles.year}>
            {formatPublishedDate()}
          </ThemedText>
        )}
        
        {book.averageRating && (
          <View style={styles.ratingContainer}>
            <ThemedText style={styles.rating}>⭐ {book.averageRating.toFixed(1)}</ThemedText>
            {book.ratingsCount && (
              <ThemedText style={styles.ratingCount}>
                ({book.ratingsCount})
              </ThemedText>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 12,
  },
  image: {
    width: 80,
    height: 120,
    borderRadius: 8,
  },
  favoriteButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  favoriteIcon: {
    fontSize: 12,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 20,
  },
  author: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  year: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 12,
    marginRight: 4,
  },
  ratingCount: {
    fontSize: 11,
    color: '#888',
  },
});
