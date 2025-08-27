export interface Book {
  id: string;
  title: string;
  authors?: string[];
  description?: string;
  publishedDate?: string;
  pageCount?: number;
  categories?: string[];
  imageLinks?: {
    smallThumbnail?: string;
    thumbnail?: string;
  };
  averageRating?: number;
  ratingsCount?: number;
  previewLink?: string;
  infoLink?: string;
  // Nuevos campos para lista de lectura
  readingStatus?: ReadingStatus;
  dateAdded?: string;
  dateStarted?: string;
  dateFinished?: string;
  currentPage?: number;
  personalRating?: number;
  personalNotes?: string;
}

export interface BookSearchResponse {
  items: Book[];
  totalItems: number;
  kind: string;
}

export interface BookItem {
  id: string;
  volumeInfo: Book;
}

export interface SearchState {
  query: string;
  loading: boolean;
  books: Book[];
  error: string | null;
  totalItems: number;
  filters?: SearchFilters;
}

// Nuevos tipos para las funcionalidades
export type ReadingStatus = 'want-to-read' | 'currently-reading' | 'read' | 'favorite';

export interface ReadingListBook extends Book {
  readingStatus: ReadingStatus;
  dateAdded: string;
  dateStarted?: string;
  dateFinished?: string;
  currentPage?: number;
  personalRating?: number;
  personalNotes?: string;
}

export interface SearchFilters {
  category?: string;
  minYear?: number;
  maxYear?: number;
  language?: string;
  sortBy?: 'relevance' | 'newest' | 'oldest' | 'rating';
  minRating?: number;
}

export interface ReadingStats {
  totalBooks: number;
  booksRead: number;
  currentlyReading: number;
  wantToRead: number;
  averageRating: number;
  totalPages: number;
}
