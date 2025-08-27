import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { BookCard } from '@/components/BookCard';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { ReadingListBook, ReadingStats } from '@/types/book';
import { ReadingListStorageService } from '@/services/readingListStorage';

const statusTabs = [
  { key: 'all', label: 'Todos', icon: 'library-outline' },
  { key: 'want-to-read', label: 'Quiero leer', icon: 'bookmark-outline' },
  { key: 'currently-reading', label: 'Leyendo', icon: 'book-outline' },
  { key: 'read', label: 'Leídos', icon: 'checkmark-circle-outline' },
  { key: 'favorite', label: 'Favoritos', icon: 'heart-outline' },
] as const;

export default function ReadingListScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [books, setBooks] = useState<ReadingListBook[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<ReadingListBook[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<ReadingStats | null>(null);

  const loadReadingList = useCallback(async () => {
    try {
      setLoading(true);
      const [readingList, readingStats] = await Promise.all([
        ReadingListStorageService.getReadingList(),
        ReadingListStorageService.getReadingStats(),
      ]);
      
      setBooks(readingList);
      setStats(readingStats);
      filterBooks(readingList, activeTab);
    } catch (error) {
      console.error('Error loading reading list:', error);
      Alert.alert('Error', 'No se pudo cargar la lista de lectura');
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useFocusEffect(
    useCallback(() => {
      loadReadingList();
    }, [loadReadingList])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReadingList();
    setRefreshing(false);
  };

  const filterBooks = (bookList: ReadingListBook[], tab: string) => {
    if (tab === 'all') {
      setFilteredBooks(bookList);
    } else {
      const filtered = bookList.filter(book => book.readingStatus === tab);
      setFilteredBooks(filtered);
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    filterBooks(books, tab);
  };

  const handleBookPress = (book: ReadingListBook) => {
    router.push({
      pathname: '/book-details',
      params: { bookId: book.id }
    });
  };



  const renderBookItem = ({ item }: { item: ReadingListBook }) => (
    <BookCard
      book={item as any}
      onPress={(book) => handleBookPress(book as ReadingListBook)}
      showFavoriteButton={false}
    />
  );

  const renderStatsCard = () => {
    if (!stats) return null;

    return (
      <View style={[styles.statsCard, { backgroundColor: colors.background, borderColor: colors.tabIconDefault }]}>
        <ThemedText style={[styles.statsTitle, { color: colors.text }]}>
          📊 Estadísticas de Lectura
        </ThemedText>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <ThemedText style={[styles.statNumber, { color: colors.tint }]}>
              {stats.totalBooks}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.tabIconDefault }]}>
              Total
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText style={[styles.statNumber, { color: '#34C759' }]}>
              {stats.booksRead}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.tabIconDefault }]}>
              Leídos
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText style={[styles.statNumber, { color: '#FF9500' }]}>
              {stats.currentlyReading}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.tabIconDefault }]}>
              Leyendo
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText style={[styles.statNumber, { color: '#007AFF' }]}>
              {stats.wantToRead}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.tabIconDefault }]}>
              Por leer
            </ThemedText>
          </View>
        </View>
        {stats.averageRating > 0 && (
          <View style={styles.ratingRow}>
            <ThemedText style={[styles.ratingText, { color: colors.tabIconDefault }]}>
              Calificación promedio: ⭐ {stats.averageRating.toFixed(1)}
            </ThemedText>
          </View>
        )}
        {stats.totalPages > 0 && (
          <View style={styles.pagesRow}>
            <ThemedText style={[styles.pagesText, { color: colors.tabIconDefault }]}>
              Total páginas leídas: 📖 {stats.totalPages.toLocaleString()}
            </ThemedText>
          </View>
        )}
      </View>
    );
  };

  const renderTabs = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.tabsContainer}
      contentContainerStyle={styles.tabsContent}
    >
      {statusTabs.map((tab) => {
        const isActive = activeTab === tab.key;
        const count = tab.key === 'all' ? books.length : books.filter(b => b.readingStatus === tab.key).length;
        
        return (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              {
                backgroundColor: isActive ? colors.tint : 'transparent',
                borderColor: colors.tabIconDefault,
              },
            ]}
            onPress={() => handleTabChange(tab.key)}
          >
            <Ionicons
              name={tab.icon as any}
              size={20}
              color={isActive ? 'white' : colors.tabIconDefault}
            />
            <ThemedText
              style={[
                styles.tabText,
                {
                  color: isActive ? 'white' : colors.tabIconDefault,
                },
              ]}
            >
              {tab.label}
            </ThemedText>
            {count > 0 && (
              <View style={[styles.badge, { backgroundColor: isActive ? 'rgba(255,255,255,0.3)' : colors.tint }]}>
                <ThemedText style={[styles.badgeText, { color: isActive ? 'white' : 'white' }]}>
                  {count}
                </ThemedText>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );

  const renderContent = () => {
    if (loading) {
      return <LoadingSpinner message="Cargando tu lista de lectura..." />;
    }

    if (filteredBooks.length === 0) {
      const emptyMessages = {
        all: {
          title: '📚 Tu biblioteca está vacía',
          message: 'Agrega libros a tu lista de lectura desde la búsqueda',
          icon: '📖',
        },
        'want-to-read': {
          title: '🔖 Sin libros por leer',
          message: 'Marca libros como "Quiero leer" para verlos aquí',
          icon: '🔖',
        },
        'currently-reading': {
          title: '📖 No estás leyendo nada',
          message: 'Marca libros como "Leyendo" para seguir tu progreso',
          icon: '📖',
        },
        read: {
          title: '✅ No has terminado ningún libro',
          message: 'Los libros que marques como "Leído" aparecerán aquí',
          icon: '✅',
        },
        favorite: {
          title: '❤️ Sin favoritos aún',
          message: 'Marca tus libros favoritos para acceso rápido',
          icon: '❤️',
        },
      };

      const config = emptyMessages[activeTab as keyof typeof emptyMessages] || emptyMessages.all;
      
      return (
        <EmptyState
          title={config.title}
          message={config.message}
          icon={config.icon}
        />
      );
    }

    return (
      <FlatList
        data={filteredBooks}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.tint}
          />
        }
        ListHeaderComponent={
          <View>
            {renderStatsCard()}
            <View style={styles.resultsHeader}>
              <ThemedText style={[styles.resultsText, { color: colors.text }]}>
                {filteredBooks.length} libro{filteredBooks.length !== 1 ? 's' : ''} 
                {activeTab !== 'all' && ` en "${statusTabs.find(t => t.key === activeTab)?.label}"`}
              </ThemedText>
            </View>
          </View>
        }
      />
    );
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      
      {/* Header */}
      <View style={styles.header}>
        <ThemedText style={[styles.title, { color: colors.text }]}>
          Mi Biblioteca 📚
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.tabIconDefault }]}>
          Gestiona tu lista de lectura
        </ThemedText>
      </View>

      {/* Tabs */}
      {renderTabs()}

      {/* Content */}
      {renderContent()}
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
  tabsContainer: {
    maxHeight: 60,
  },
  tabsContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statsCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  ratingRow: {
    alignItems: 'center',
    marginTop: 8,
  },
  ratingText: {
    fontSize: 14,
  },
  pagesRow: {
    alignItems: 'center',
    marginTop: 4,
  },
  pagesText: {
    fontSize: 14,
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
});
