export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publishedYear: number;
  totalCopies: number;
  availableCopies: number;
  description?: string;
  coverUrl?: string;
  addedDate: string;
}

export interface BorrowRecord {
  id: string;
  bookId: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue';
}

export interface BookWithBorrowInfo extends Book {
  currentBorrowers?: BorrowRecord[];
}

// API Request/Response types
export interface AddBookRequest {
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publishedYear: number;
  totalCopies: number;
  description?: string;
  coverUrl?: string;
}

export interface SearchBooksRequest {
  query?: string;
  genre?: string;
  author?: string;
  availability?: 'all' | 'available' | 'borrowed';
}

export interface BorrowBookRequest {
  bookId: string;
  borrowerName: string;
  borrowerEmail: string;
  dueDate: string;
}

export interface ReturnBookRequest {
  borrowRecordId: string;
}

export interface LibraryStats {
  totalBooks: number;
  totalCopies: number;
  borrowedCopies: number;
  availableCopies: number;
  overdueBooks: number;
  totalBorrowers: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
}
