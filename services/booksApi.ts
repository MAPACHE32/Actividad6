import { buildApiUrl } from '../config/api';
import { Book, BookSearchResponse, SearchFilters } from '../types/book';

export class BooksApiService {
  private static async makeRequest<T>(endpoint: string): Promise<T> {
    try {
      const url = buildApiUrl(endpoint);
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  static async searchBooks(query: string, maxResults: number = 20, filters?: SearchFilters): Promise<Book[]> {
    if (!query.trim()) {
      return [];
    }

    try {
      let searchQuery = query;
      
      // Aplicar filtros a la consulta
      if (filters?.category) {
        searchQuery += `+subject:${filters.category}`;
      }
      
      const encodedQuery = encodeURIComponent(searchQuery);
      let endpoint = `/volumes?q=${encodedQuery}&maxResults=${maxResults}`;
      
      // Agregar parámetros de ordenamiento
      if (filters?.sortBy) {
        const orderBy = this.mapSortToOrderBy(filters.sortBy);
        endpoint += `&orderBy=${orderBy}`;
      }
      
      const response = await this.makeRequest<BookSearchResponse>(endpoint);
      
      if (!response.items) {
        return [];
      }

      let books: Book[] = response.items.map((item: any) => ({
        id: item.id,
        title: item.volumeInfo?.title || 'Sin título',
        authors: item.volumeInfo?.authors || [],
        description: item.volumeInfo?.description || 'Sin descripción disponible',
        publishedDate: item.volumeInfo?.publishedDate,
        pageCount: item.volumeInfo?.pageCount,
        categories: item.volumeInfo?.categories || [],
        imageLinks: item.volumeInfo?.imageLinks,
        averageRating: item.volumeInfo?.averageRating,
        ratingsCount: item.volumeInfo?.ratingsCount,
        previewLink: item.volumeInfo?.previewLink,
        infoLink: item.volumeInfo?.infoLink,
      }));

      // Aplicar filtros adicionales del lado del cliente
      books = this.applyClientSideFilters(books, filters);

      return books;
    } catch (error) {
      console.error('Error searching books:', error);
      throw new Error('Error al buscar libros. Por favor, intenta de nuevo.');
    }
  }

  static async getBookDetails(bookId: string): Promise<Book | null> {
    try {
      const endpoint = `/volumes/${bookId}`;
      const response = await this.makeRequest<any>(endpoint);
      
      return {
        id: response.id,
        title: response.volumeInfo?.title || 'Sin título',
        authors: response.volumeInfo?.authors || [],
        description: response.volumeInfo?.description || 'Sin descripción disponible',
        publishedDate: response.volumeInfo?.publishedDate,
        pageCount: response.volumeInfo?.pageCount,
        categories: response.volumeInfo?.categories || [],
        imageLinks: response.volumeInfo?.imageLinks,
        averageRating: response.volumeInfo?.averageRating,
        ratingsCount: response.volumeInfo?.ratingsCount,
        previewLink: response.volumeInfo?.previewLink,
        infoLink: response.volumeInfo?.infoLink,
      };
    } catch (error) {
      console.error('Error getting book details:', error);
      return null;
    }
  }

  // Obtener categorías populares
  static async getPopularCategories(): Promise<string[]> {
    return [
      'Fiction',
      'Non-fiction',
      'Science Fiction',
      'Fantasy',
      'Mystery',
      'Romance',
      'Thriller',
      'Biography',
      'History',
      'Science',
      'Technology',
      'Business',
      'Self-help',
      'Health',
      'Travel',
      'Cooking',
      'Art',
      'Music',
      'Sports',
      'Religion'
    ];
  }

  // Mapear opciones de ordenamiento a parámetros de la API
  private static mapSortToOrderBy(sortBy: string): string {
    switch (sortBy) {
      case 'newest':
        return 'newest';
      case 'oldest':
        return 'oldest';
      case 'rating':
        return 'relevance'; // Google Books API no tiene ordenamiento por rating directo
      case 'relevance':
      default:
        return 'relevance';
    }
  }

  // Aplicar filtros del lado del cliente
  private static applyClientSideFilters(books: Book[], filters?: SearchFilters): Book[] {
    if (!filters) return books;

    let filteredBooks = books;

    // Filtrar por año de publicación
    if (filters.minYear || filters.maxYear) {
      filteredBooks = filteredBooks.filter(book => {
        if (!book.publishedDate) return false;
        const year = parseInt(book.publishedDate.split('-')[0]);
        if (filters.minYear && year < filters.minYear) return false;
        if (filters.maxYear && year > filters.maxYear) return false;
        return true;
      });
    }

    // Filtrar por calificación mínima
    if (filters.minRating) {
      filteredBooks = filteredBooks.filter(book => 
        book.averageRating && book.averageRating >= filters.minRating!
      );
    }

    return filteredBooks;
  }
}
