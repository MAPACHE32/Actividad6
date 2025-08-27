import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReadingListBook, ReadingStatus, ReadingStats } from '@/types/book';

const READING_LIST_KEY = 'reading_list';

export class ReadingListStorageService {
  // Obtener todos los libros de la lista de lectura
  static async getReadingList(): Promise<ReadingListBook[]> {
    try {
      const data = await AsyncStorage.getItem(READING_LIST_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting reading list:', error);
      return [];
    }
  }

  // Obtener libros por estado
  static async getBooksByStatus(status: ReadingStatus): Promise<ReadingListBook[]> {
    try {
      const books = await this.getReadingList();
      return books.filter(book => book.readingStatus === status);
    } catch (error) {
      console.error('Error getting books by status:', error);
      return [];
    }
  }

  // Agregar libro a la lista de lectura
  static async addToReadingList(book: any, status: ReadingStatus): Promise<void> {
    try {
      const books = await this.getReadingList();
      const existingBookIndex = books.findIndex(b => b.id === book.id);
      
      const readingListBook: ReadingListBook = {
        ...book,
        readingStatus: status,
        dateAdded: new Date().toISOString(),
        ...(status === 'currently-reading' && { dateStarted: new Date().toISOString() }),
        ...(status === 'read' && { dateFinished: new Date().toISOString() }),
      };

      if (existingBookIndex >= 0) {
        books[existingBookIndex] = readingListBook;
      } else {
        books.push(readingListBook);
      }

      await AsyncStorage.setItem(READING_LIST_KEY, JSON.stringify(books));
    } catch (error) {
      console.error('Error adding to reading list:', error);
      throw error;
    }
  }

  // Actualizar estado de lectura
  static async updateReadingStatus(bookId: string, status: ReadingStatus): Promise<void> {
    try {
      const books = await this.getReadingList();
      const bookIndex = books.findIndex(b => b.id === bookId);
      
      if (bookIndex >= 0) {
        books[bookIndex].readingStatus = status;
        
        // Actualizar fechas según el estado
        if (status === 'currently-reading' && !books[bookIndex].dateStarted) {
          books[bookIndex].dateStarted = new Date().toISOString();
        } else if (status === 'read' && !books[bookIndex].dateFinished) {
          books[bookIndex].dateFinished = new Date().toISOString();
        }
        
        await AsyncStorage.setItem(READING_LIST_KEY, JSON.stringify(books));
      }
    } catch (error) {
      console.error('Error updating reading status:', error);
      throw error;
    }
  }

  // Actualizar progreso de lectura
  static async updateReadingProgress(bookId: string, currentPage: number): Promise<void> {
    try {
      const books = await this.getReadingList();
      const bookIndex = books.findIndex(b => b.id === bookId);
      
      if (bookIndex >= 0) {
        books[bookIndex].currentPage = currentPage;
        await AsyncStorage.setItem(READING_LIST_KEY, JSON.stringify(books));
      }
    } catch (error) {
      console.error('Error updating reading progress:', error);
      throw error;
    }
  }

  // Agregar calificación personal
  static async updatePersonalRating(bookId: string, rating: number, notes?: string): Promise<void> {
    try {
      const books = await this.getReadingList();
      const bookIndex = books.findIndex(b => b.id === bookId);
      
      if (bookIndex >= 0) {
        books[bookIndex].personalRating = rating;
        if (notes) {
          books[bookIndex].personalNotes = notes;
        }
        await AsyncStorage.setItem(READING_LIST_KEY, JSON.stringify(books));
      }
    } catch (error) {
      console.error('Error updating personal rating:', error);
      throw error;
    }
  }

  // Remover libro de la lista de lectura
  static async removeFromReadingList(bookId: string): Promise<void> {
    try {
      const books = await this.getReadingList();
      const filteredBooks = books.filter(book => book.id !== bookId);
      await AsyncStorage.setItem(READING_LIST_KEY, JSON.stringify(filteredBooks));
    } catch (error) {
      console.error('Error removing from reading list:', error);
      throw error;
    }
  }

  // Verificar si un libro está en la lista de lectura
  static async isInReadingList(bookId: string): Promise<ReadingStatus | null> {
    try {
      const books = await this.getReadingList();
      const book = books.find(b => b.id === bookId);
      return book ? book.readingStatus : null;
    } catch (error) {
      console.error('Error checking reading list:', error);
      return null;
    }
  }

  // Obtener estadísticas de lectura
  static async getReadingStats(): Promise<ReadingStats> {
    try {
      const books = await this.getReadingList();
      
      const stats: ReadingStats = {
        totalBooks: books.length,
        booksRead: books.filter(b => b.readingStatus === 'read').length,
        currentlyReading: books.filter(b => b.readingStatus === 'currently-reading').length,
        wantToRead: books.filter(b => b.readingStatus === 'want-to-read').length,
        averageRating: 0,
        totalPages: 0,
      };

      // Calcular calificación promedio
      const ratedBooks = books.filter(b => b.personalRating && b.personalRating > 0);
      if (ratedBooks.length > 0) {
        stats.averageRating = ratedBooks.reduce((sum, book) => sum + (book.personalRating || 0), 0) / ratedBooks.length;
      }

      // Calcular total de páginas leídas
      const readBooks = books.filter(b => b.readingStatus === 'read' && b.pageCount);
      stats.totalPages = readBooks.reduce((sum, book) => sum + (book.pageCount || 0), 0);

      return stats;
    } catch (error) {
      console.error('Error getting reading stats:', error);
      return {
        totalBooks: 0,
        booksRead: 0,
        currentlyReading: 0,
        wantToRead: 0,
        averageRating: 0,
        totalPages: 0,
      };
    }
  }

  // Limpiar toda la lista de lectura
  static async clearReadingList(): Promise<void> {
    try {
      await AsyncStorage.removeItem(READING_LIST_KEY);
    } catch (error) {
      console.error('Error clearing reading list:', error);
      throw error;
    }
  }
}
