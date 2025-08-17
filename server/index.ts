import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  getLibraryStats,
  getBooks,
  getBookById,
  addBook,
  updateBook,
  deleteBook,
  getBorrowRecords,
  borrowBook,
  returnBook,
  getGenres
} from "./routes/library";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Library management API routes
  app.get("/api/library/stats", getLibraryStats);
  app.get("/api/library/books", getBooks);
  app.get("/api/library/books/:id", getBookById);
  app.post("/api/library/books", addBook);
  app.put("/api/library/books/:id", updateBook);
  app.delete("/api/library/books/:id", deleteBook);
  app.get("/api/library/borrow-records", getBorrowRecords);
  app.post("/api/library/borrow", borrowBook);
  app.post("/api/library/return", returnBook);
  app.get("/api/library/genres", getGenres);

  return app;
}
