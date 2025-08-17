import { RequestHandler } from "express";
import {
  Book,
  BorrowRecord,
  LibraryStats,
  AddBookRequest,
  SearchBooksRequest,
  BorrowBookRequest,
  ReturnBookRequest,
  ApiResponse,
  PaginatedResponse,
  BookWithBorrowInfo
} from "@shared/api";

// In-memory storage for demonstration
// In production, this would be replaced with a proper database
let books: Book[] = [
  {
    id: '1',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '978-0-7432-7356-5',
    genre: 'Fiction',
    publishedYear: 1925,
    totalCopies: 5,
    availableCopies: 3,
    description: 'A classic American novel set in the Jazz Age.',
    addedDate: '2024-01-15'
  },
  {
    id: '2',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '978-0-06-112008-4',
    genre: 'Fiction',
    publishedYear: 1960,
    totalCopies: 4,
    availableCopies: 2,
    description: 'A story of moral courage in Depression-era Alabama.',
    addedDate: '2024-01-10'
  },
  {
    id: '3',
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    isbn: '978-0-262-03384-8',
    genre: 'Computer Science',
    publishedYear: 2009,
    totalCopies: 3,
    availableCopies: 0,
    description: 'Comprehensive textbook on algorithms and data structures.',
    addedDate: '2024-01-05'
  }
];

let borrowRecords: BorrowRecord[] = [
  {
    id: 'br1',
    bookId: '1',
    borrowerName: 'Alice Johnson',
    borrowerEmail: 'alice@example.com',
    borrowDate: '2024-01-20',
    dueDate: '2024-02-20',
    status: 'active'
  },
  {
    id: 'br2',
    bookId: '3',
    borrowerName: 'Bob Smith',
    borrowerEmail: 'bob@example.com',
    borrowDate: '2024-01-18',
    dueDate: '2024-02-18',
    status: 'active'
  }
];

// Get library statistics
export const getLibraryStats: RequestHandler = (req, res) => {
  const totalBooks = books.length;
  const totalCopies = books.reduce((sum, book) => sum + book.totalCopies, 0);
  const borrowedCopies = borrowRecords.filter(r => r.status === 'active').length;
  const availableCopies = books.reduce((sum, book) => sum + book.availableCopies, 0);
  const overdueBooks = borrowRecords.filter(r => {
    if (r.status !== 'active') return false;
    const dueDate = new Date(r.dueDate);
    const today = new Date();
    return dueDate < today;
  }).length;
  const totalBorrowers = new Set(borrowRecords.map(r => r.borrowerEmail)).size;

  const stats: LibraryStats = {
    totalBooks,
    totalCopies,
    borrowedCopies,
    availableCopies,
    overdueBooks,
    totalBorrowers
  };

  const response: ApiResponse<LibraryStats> = {
    success: true,
    data: stats
  };

  res.json(response);
};

// Get all books with optional search and filtering
export const getBooks: RequestHandler = (req, res) => {
  const { query, genre, author, availability, page = '1', limit = '20' } = req.query;
  
  let filteredBooks = books;

  // Apply filters
  if (query) {
    const searchQuery = (query as string).toLowerCase();
    filteredBooks = filteredBooks.filter(book =>
      book.title.toLowerCase().includes(searchQuery) ||
      book.author.toLowerCase().includes(searchQuery) ||
      book.isbn.includes(searchQuery)
    );
  }

  if (genre && genre !== 'all') {
    filteredBooks = filteredBooks.filter(book => book.genre === genre);
  }

  if (author) {
    filteredBooks = filteredBooks.filter(book =>
      book.author.toLowerCase().includes((author as string).toLowerCase())
    );
  }

  if (availability && availability !== 'all') {
    if (availability === 'available') {
      filteredBooks = filteredBooks.filter(book => book.availableCopies > 0);
    } else if (availability === 'borrowed') {
      filteredBooks = filteredBooks.filter(book => book.availableCopies < book.totalCopies);
    }
  }

  // Pagination
  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginatedBooks = filteredBooks.slice(startIndex, endIndex);

  // Add current borrowers information
  const booksWithBorrowInfo: BookWithBorrowInfo[] = paginatedBooks.map(book => ({
    ...book,
    currentBorrowers: borrowRecords.filter(r => r.bookId === book.id && r.status === 'active')
  }));

  const response: ApiResponse<PaginatedResponse<BookWithBorrowInfo>> = {
    success: true,
    data: {
      items: booksWithBorrowInfo,
      page: pageNum,
      totalPages: Math.ceil(filteredBooks.length / limitNum),
      totalItems: filteredBooks.length
    }
  };

  res.json(response);
};

// Get a specific book by ID
export const getBookById: RequestHandler = (req, res) => {
  const { id } = req.params;
  const book = books.find(b => b.id === id);

  if (!book) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Book not found'
    };
    return res.status(404).json(response);
  }

  const bookWithBorrowInfo: BookWithBorrowInfo = {
    ...book,
    currentBorrowers: borrowRecords.filter(r => r.bookId === book.id && r.status === 'active')
  };

  const response: ApiResponse<BookWithBorrowInfo> = {
    success: true,
    data: bookWithBorrowInfo
  };

  res.json(response);
};

// Add a new book
export const addBook: RequestHandler = (req, res) => {
  const bookData: AddBookRequest = req.body;

  // Check if ISBN already exists
  const existingBook = books.find(b => b.isbn === bookData.isbn);
  if (existingBook) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'A book with this ISBN already exists'
    };
    return res.status(400).json(response);
  }

  const newBook: Book = {
    id: Date.now().toString(),
    ...bookData,
    availableCopies: bookData.totalCopies,
    addedDate: new Date().toISOString().split('T')[0]
  };

  books.push(newBook);

  const response: ApiResponse<Book> = {
    success: true,
    data: newBook
  };

  res.status(201).json(response);
};

// Update a book
export const updateBook: RequestHandler = (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const bookIndex = books.findIndex(b => b.id === id);
  if (bookIndex === -1) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Book not found'
    };
    return res.status(404).json(response);
  }

  books[bookIndex] = { ...books[bookIndex], ...updateData };

  const response: ApiResponse<Book> = {
    success: true,
    data: books[bookIndex]
  };

  res.json(response);
};

// Delete a book
export const deleteBook: RequestHandler = (req, res) => {
  const { id } = req.params;

  // Check if book has active borrows
  const activeBorrows = borrowRecords.filter(r => r.bookId === id && r.status === 'active');
  if (activeBorrows.length > 0) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Cannot delete book with active borrows'
    };
    return res.status(400).json(response);
  }

  const bookIndex = books.findIndex(b => b.id === id);
  if (bookIndex === -1) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Book not found'
    };
    return res.status(404).json(response);
  }

  books.splice(bookIndex, 1);

  const response: ApiResponse<null> = {
    success: true
  };

  res.json(response);
};

// Get all borrow records
export const getBorrowRecords: RequestHandler = (req, res) => {
  const { status, page = '1', limit = '20' } = req.query;

  let filteredRecords = borrowRecords;

  if (status && status !== 'all') {
    filteredRecords = filteredRecords.filter(record => record.status === status);
  }

  // Pagination
  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginatedRecords = filteredRecords.slice(startIndex, endIndex);

  const response: ApiResponse<PaginatedResponse<BorrowRecord>> = {
    success: true,
    data: {
      items: paginatedRecords,
      page: pageNum,
      totalPages: Math.ceil(filteredRecords.length / limitNum),
      totalItems: filteredRecords.length
    }
  };

  res.json(response);
};

// Borrow a book
export const borrowBook: RequestHandler = (req, res) => {
  const borrowData: BorrowBookRequest = req.body;

  const book = books.find(b => b.id === borrowData.bookId);
  if (!book) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Book not found'
    };
    return res.status(404).json(response);
  }

  if (book.availableCopies <= 0) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'No available copies of this book'
    };
    return res.status(400).json(response);
  }

  const newBorrowRecord: BorrowRecord = {
    id: Date.now().toString(),
    ...borrowData,
    borrowDate: new Date().toISOString().split('T')[0],
    status: 'active'
  };

  borrowRecords.push(newBorrowRecord);

  // Update book availability
  const bookIndex = books.findIndex(b => b.id === borrowData.bookId);
  books[bookIndex].availableCopies -= 1;

  const response: ApiResponse<BorrowRecord> = {
    success: true,
    data: newBorrowRecord
  };

  res.status(201).json(response);
};

// Return a book
export const returnBook: RequestHandler = (req, res) => {
  const returnData: ReturnBookRequest = req.body;

  const recordIndex = borrowRecords.findIndex(r => r.id === returnData.borrowRecordId);
  if (recordIndex === -1) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Borrow record not found'
    };
    return res.status(404).json(response);
  }

  const borrowRecord = borrowRecords[recordIndex];
  if (borrowRecord.status !== 'active') {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Book is already returned'
    };
    return res.status(400).json(response);
  }

  // Update borrow record
  borrowRecords[recordIndex] = {
    ...borrowRecord,
    status: 'returned',
    returnDate: new Date().toISOString().split('T')[0]
  };

  // Update book availability
  const bookIndex = books.findIndex(b => b.id === borrowRecord.bookId);
  if (bookIndex !== -1) {
    books[bookIndex].availableCopies += 1;
  }

  const response: ApiResponse<BorrowRecord> = {
    success: true,
    data: borrowRecords[recordIndex]
  };

  res.json(response);
};

// Get genres
export const getGenres: RequestHandler = (req, res) => {
  const genres = Array.from(new Set(books.map(book => book.genre))).sort();

  const response: ApiResponse<string[]> = {
    success: true,
    data: genres
  };

  res.json(response);
};
