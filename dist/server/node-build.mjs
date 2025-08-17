import path from "path";
import "dotenv/config";
import * as express from "express";
import express__default from "express";
import cors from "cors";
const handleDemo = (req, res) => {
  const response = {
    message: "Hello from Express server"
  };
  res.status(200).json(response);
};
let books = [
  {
    id: "1",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    isbn: "978-0-7432-7356-5",
    genre: "Fiction",
    publishedYear: 1925,
    totalCopies: 5,
    availableCopies: 3,
    description: "A classic American novel set in the Jazz Age.",
    addedDate: "2024-01-15"
  },
  {
    id: "2",
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    isbn: "978-0-06-112008-4",
    genre: "Fiction",
    publishedYear: 1960,
    totalCopies: 4,
    availableCopies: 2,
    description: "A story of moral courage in Depression-era Alabama.",
    addedDate: "2024-01-10"
  },
  {
    id: "3",
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    isbn: "978-0-262-03384-8",
    genre: "Computer Science",
    publishedYear: 2009,
    totalCopies: 3,
    availableCopies: 0,
    description: "Comprehensive textbook on algorithms and data structures.",
    addedDate: "2024-01-05"
  }
];
let borrowRecords = [
  {
    id: "br1",
    bookId: "1",
    borrowerName: "Alice Johnson",
    borrowerEmail: "alice@example.com",
    borrowDate: "2024-01-20",
    dueDate: "2024-02-20",
    status: "active"
  },
  {
    id: "br2",
    bookId: "3",
    borrowerName: "Bob Smith",
    borrowerEmail: "bob@example.com",
    borrowDate: "2024-01-18",
    dueDate: "2024-02-18",
    status: "active"
  }
];
const getLibraryStats = (req, res) => {
  const totalBooks = books.length;
  const totalCopies = books.reduce((sum, book) => sum + book.totalCopies, 0);
  const borrowedCopies = borrowRecords.filter((r) => r.status === "active").length;
  const availableCopies = books.reduce((sum, book) => sum + book.availableCopies, 0);
  const overdueBooks = borrowRecords.filter((r) => {
    if (r.status !== "active") return false;
    const dueDate = new Date(r.dueDate);
    const today = /* @__PURE__ */ new Date();
    return dueDate < today;
  }).length;
  const totalBorrowers = new Set(borrowRecords.map((r) => r.borrowerEmail)).size;
  const stats = {
    totalBooks,
    totalCopies,
    borrowedCopies,
    availableCopies,
    overdueBooks,
    totalBorrowers
  };
  const response = {
    success: true,
    data: stats
  };
  res.json(response);
};
const getBooks = (req, res) => {
  const { query, genre, author, availability, page = "1", limit = "20" } = req.query;
  let filteredBooks = books;
  if (query) {
    const searchQuery = query.toLowerCase();
    filteredBooks = filteredBooks.filter(
      (book) => book.title.toLowerCase().includes(searchQuery) || book.author.toLowerCase().includes(searchQuery) || book.isbn.includes(searchQuery)
    );
  }
  if (genre && genre !== "all") {
    filteredBooks = filteredBooks.filter((book) => book.genre === genre);
  }
  if (author) {
    filteredBooks = filteredBooks.filter(
      (book) => book.author.toLowerCase().includes(author.toLowerCase())
    );
  }
  if (availability && availability !== "all") {
    if (availability === "available") {
      filteredBooks = filteredBooks.filter((book) => book.availableCopies > 0);
    } else if (availability === "borrowed") {
      filteredBooks = filteredBooks.filter((book) => book.availableCopies < book.totalCopies);
    }
  }
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginatedBooks = filteredBooks.slice(startIndex, endIndex);
  const booksWithBorrowInfo = paginatedBooks.map((book) => ({
    ...book,
    currentBorrowers: borrowRecords.filter((r) => r.bookId === book.id && r.status === "active")
  }));
  const response = {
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
const getBookById = (req, res) => {
  const { id } = req.params;
  const book = books.find((b) => b.id === id);
  if (!book) {
    const response2 = {
      success: false,
      error: "Book not found"
    };
    return res.status(404).json(response2);
  }
  const bookWithBorrowInfo = {
    ...book,
    currentBorrowers: borrowRecords.filter((r) => r.bookId === book.id && r.status === "active")
  };
  const response = {
    success: true,
    data: bookWithBorrowInfo
  };
  res.json(response);
};
const addBook = (req, res) => {
  const bookData = req.body;
  const existingBook = books.find((b) => b.isbn === bookData.isbn);
  if (existingBook) {
    const response2 = {
      success: false,
      error: "A book with this ISBN already exists"
    };
    return res.status(400).json(response2);
  }
  const newBook = {
    id: Date.now().toString(),
    ...bookData,
    availableCopies: bookData.totalCopies,
    addedDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
  };
  books.push(newBook);
  const response = {
    success: true,
    data: newBook
  };
  res.status(201).json(response);
};
const updateBook = (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  const bookIndex = books.findIndex((b) => b.id === id);
  if (bookIndex === -1) {
    const response2 = {
      success: false,
      error: "Book not found"
    };
    return res.status(404).json(response2);
  }
  books[bookIndex] = { ...books[bookIndex], ...updateData };
  const response = {
    success: true,
    data: books[bookIndex]
  };
  res.json(response);
};
const deleteBook = (req, res) => {
  const { id } = req.params;
  const activeBorrows = borrowRecords.filter((r) => r.bookId === id && r.status === "active");
  if (activeBorrows.length > 0) {
    const response2 = {
      success: false,
      error: "Cannot delete book with active borrows"
    };
    return res.status(400).json(response2);
  }
  const bookIndex = books.findIndex((b) => b.id === id);
  if (bookIndex === -1) {
    const response2 = {
      success: false,
      error: "Book not found"
    };
    return res.status(404).json(response2);
  }
  books.splice(bookIndex, 1);
  const response = {
    success: true
  };
  res.json(response);
};
const getBorrowRecords = (req, res) => {
  const { status, page = "1", limit = "20" } = req.query;
  let filteredRecords = borrowRecords;
  if (status && status !== "all") {
    filteredRecords = filteredRecords.filter((record) => record.status === status);
  }
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginatedRecords = filteredRecords.slice(startIndex, endIndex);
  const response = {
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
const borrowBook = (req, res) => {
  const borrowData = req.body;
  const book = books.find((b) => b.id === borrowData.bookId);
  if (!book) {
    const response2 = {
      success: false,
      error: "Book not found"
    };
    return res.status(404).json(response2);
  }
  if (book.availableCopies <= 0) {
    const response2 = {
      success: false,
      error: "No available copies of this book"
    };
    return res.status(400).json(response2);
  }
  const newBorrowRecord = {
    id: Date.now().toString(),
    ...borrowData,
    borrowDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
    status: "active"
  };
  borrowRecords.push(newBorrowRecord);
  const bookIndex = books.findIndex((b) => b.id === borrowData.bookId);
  books[bookIndex].availableCopies -= 1;
  const response = {
    success: true,
    data: newBorrowRecord
  };
  res.status(201).json(response);
};
const returnBook = (req, res) => {
  const returnData = req.body;
  const recordIndex = borrowRecords.findIndex((r) => r.id === returnData.borrowRecordId);
  if (recordIndex === -1) {
    const response2 = {
      success: false,
      error: "Borrow record not found"
    };
    return res.status(404).json(response2);
  }
  const borrowRecord = borrowRecords[recordIndex];
  if (borrowRecord.status !== "active") {
    const response2 = {
      success: false,
      error: "Book is already returned"
    };
    return res.status(400).json(response2);
  }
  borrowRecords[recordIndex] = {
    ...borrowRecord,
    status: "returned",
    returnDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
  };
  const bookIndex = books.findIndex((b) => b.id === borrowRecord.bookId);
  if (bookIndex !== -1) {
    books[bookIndex].availableCopies += 1;
  }
  const response = {
    success: true,
    data: borrowRecords[recordIndex]
  };
  res.json(response);
};
const getGenres = (req, res) => {
  const genres = Array.from(new Set(books.map((book) => book.genre))).sort();
  const response = {
    success: true,
    data: genres
  };
  res.json(response);
};
function createServer() {
  const app2 = express__default();
  app2.use(cors());
  app2.use(express__default.json());
  app2.use(express__default.urlencoded({ extended: true }));
  app2.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });
  app2.get("/api/demo", handleDemo);
  app2.get("/api/library/stats", getLibraryStats);
  app2.get("/api/library/books", getBooks);
  app2.get("/api/library/books/:id", getBookById);
  app2.post("/api/library/books", addBook);
  app2.put("/api/library/books/:id", updateBook);
  app2.delete("/api/library/books/:id", deleteBook);
  app2.get("/api/library/borrow-records", getBorrowRecords);
  app2.post("/api/library/borrow", borrowBook);
  app2.post("/api/library/return", returnBook);
  app2.get("/api/library/genres", getGenres);
  return app2;
}
const app = createServer();
const port = process.env.PORT || 3e3;
const __dirname = import.meta.dirname;
const distPath = path.join(__dirname, "../spa");
app.use(express.static(distPath));
app.get("*", (req, res) => {
  if (req.path.startsWith("/api/") || req.path.startsWith("/health")) {
    return res.status(404).json({ error: "API endpoint not found" });
  }
  res.sendFile(path.join(distPath, "index.html"));
});
app.listen(port, () => {
  console.log(`🚀 Library Management System server running on port ${port}`);
  console.log(`📱 Frontend: http://localhost:${port}`);
  console.log(`🔧 API: http://localhost:${port}/api`);
});
process.on("SIGTERM", () => {
  console.log("🛑 Received SIGTERM, shutting down gracefully");
  process.exit(0);
});
process.on("SIGINT", () => {
  console.log("🛑 Received SIGINT, shutting down gracefully");
  process.exit(0);
});
//# sourceMappingURL=node-build.mjs.map
