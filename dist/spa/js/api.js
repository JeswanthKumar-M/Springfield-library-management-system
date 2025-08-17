// API utilities for LibraryFlow

const API_BASE_URL = 'http://localhost:8080/api';

class ApiClient {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.token = utils.storage.get('authToken');
    }

    // Set authentication token
    setToken(token) {
        this.token = token;
        utils.storage.set('authToken', token);
    }

    // Clear authentication token
    clearToken() {
        this.token = null;
        utils.storage.remove('authToken');
    }

    // Get headers for requests
    getHeaders(contentType = 'application/json') {
        const headers = {
            'Content-Type': contentType
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    // Generic request method
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: this.getHeaders(),
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            // Handle authentication errors
            if (response.status === 401) {
                this.clearToken();
                utils.storage.remove('currentUser');
                window.location.href = 'index.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API request error:', error);
            throw error;
        }
    }

    // GET request
    async get(endpoint, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;
        
        return this.request(url, {
            method: 'GET'
        });
    }

    // POST request
    async post(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // PUT request
    async put(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    // DELETE request
    async delete(endpoint) {
        return this.request(endpoint, {
            method: 'DELETE'
        });
    }

    // Authentication APIs
    async login(credentials) {
        try {
            const response = await this.post('/auth/login', credentials);
            if (response.success && response.data.token) {
                this.setToken(response.data.token);
            }
            return response;
        } catch (error) {
            throw new Error('Login failed. Please check your credentials.');
        }
    }

    async register(userData) {
        try {
            return await this.post('/auth/register', userData);
        } catch (error) {
            throw new Error('Registration failed. Please try again.');
        }
    }

    async forgotPassword(email) {
        try {
            return await this.post('/auth/forgot-password', { email });
        } catch (error) {
            throw new Error('Failed to send reset email. Please try again.');
        }
    }

    async logout() {
        try {
            await this.post('/auth/logout');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.clearToken();
        }
    }

    // User APIs
    async getCurrentUser() {
        try {
            return await this.get('/users/me');
        } catch (error) {
            throw new Error('Failed to get user information.');
        }
    }

    async updateProfile(userData) {
        try {
            return await this.put('/users/me', userData);
        } catch (error) {
            throw new Error('Failed to update profile.');
        }
    }

    async changePassword(passwordData) {
        try {
            return await this.put('/users/me/password', passwordData);
        } catch (error) {
            throw new Error('Failed to change password.');
        }
    }

    // Book APIs
    async getBooks(params = {}) {
        try {
            return await this.get('/books', params);
        } catch (error) {
            throw new Error('Failed to load books.');
        }
    }

    async getBook(id) {
        try {
            return await this.get(`/books/${id}`);
        } catch (error) {
            throw new Error('Failed to load book details.');
        }
    }

    async searchBooks(query, filters = {}) {
        try {
            const params = { query, ...filters };
            return await this.get('/books/search', params);
        } catch (error) {
            throw new Error('Search failed. Please try again.');
        }
    }

    async addBook(bookData) {
        try {
            return await this.post('/books', bookData);
        } catch (error) {
            throw new Error('Failed to add book.');
        }
    }

    async updateBook(id, bookData) {
        try {
            return await this.put(`/books/${id}`, bookData);
        } catch (error) {
            throw new Error('Failed to update book.');
        }
    }

    async deleteBook(id) {
        try {
            return await this.delete(`/books/${id}`);
        } catch (error) {
            throw new Error('Failed to delete book.');
        }
    }

    async getGenres() {
        try {
            return await this.get('/books/genres');
        } catch (error) {
            throw new Error('Failed to load genres.');
        }
    }

    // Borrowing APIs
    async borrowBook(borrowData) {
        try {
            return await this.post('/borrowings', borrowData);
        } catch (error) {
            throw new Error('Failed to borrow book.');
        }
    }

    async returnBook(borrowingId) {
        try {
            return await this.put(`/borrowings/${borrowingId}/return`);
        } catch (error) {
            throw new Error('Failed to return book.');
        }
    }

    async renewBook(borrowingId) {
        try {
            return await this.put(`/borrowings/${borrowingId}/renew`);
        } catch (error) {
            throw new Error('Failed to renew book.');
        }
    }

    async getBorrowings(params = {}) {
        try {
            return await this.get('/borrowings', params);
        } catch (error) {
            throw new Error('Failed to load borrowings.');
        }
    }

    async getUserBorrowings(userId, params = {}) {
        try {
            return await this.get(`/users/${userId}/borrowings`, params);
        } catch (error) {
            throw new Error('Failed to load user borrowings.');
        }
    }

    async getMyBorrowings(params = {}) {
        try {
            return await this.get('/users/me/borrowings', params);
        } catch (error) {
            throw new Error('Failed to load your borrowings.');
        }
    }

    // Statistics APIs
    async getLibraryStats() {
        try {
            return await this.get('/stats/library');
        } catch (error) {
            throw new Error('Failed to load library statistics.');
        }
    }

    async getUserStats(userId) {
        try {
            return await this.get(`/stats/users/${userId}`);
        } catch (error) {
            throw new Error('Failed to load user statistics.');
        }
    }

    async getMyStats() {
        try {
            return await this.get('/stats/users/me');
        } catch (error) {
            throw new Error('Failed to load your statistics.');
        }
    }

    // Admin APIs
    async getUsers(params = {}) {
        try {
            return await this.get('/admin/users', params);
        } catch (error) {
            throw new Error('Failed to load users.');
        }
    }

    async updateUserRole(userId, role) {
        try {
            return await this.put(`/admin/users/${userId}/role`, { role });
        } catch (error) {
            throw new Error('Failed to update user role.');
        }
    }

    async approveUser(userId) {
        try {
            return await this.put(`/admin/users/${userId}/approve`);
        } catch (error) {
            throw new Error('Failed to approve user.');
        }
    }

    async deactivateUser(userId) {
        try {
            return await this.put(`/admin/users/${userId}/deactivate`);
        } catch (error) {
            throw new Error('Failed to deactivate user.');
        }
    }

    async getSystemStats() {
        try {
            return await this.get('/admin/stats');
        } catch (error) {
            throw new Error('Failed to load system statistics.');
        }
    }
}

// Mock API responses for demo purposes
class MockApiClient extends ApiClient {
    constructor() {
        super();
        this.initMockData();
    }

    initMockData() {
        // Mock books data
        this.mockBooks = [
            {
                id: 1,
                title: "The Great Gatsby",
                author: "F. Scott Fitzgerald",
                isbn: "978-0-7432-7356-5",
                genre: "Fiction",
                publicationYear: 1925,
                totalCopies: 5,
                availableCopies: 3,
                description: "A classic American novel exploring themes of wealth, love, and the American Dream set in the Jazz Age.",
                coverUrl: "https://covers.openlibrary.org/b/isbn/9780743273565-M.jpg"
            },
            {
                id: 2,
                title: "To Kill a Mockingbird",
                author: "Harper Lee",
                isbn: "978-0-06-112008-4",
                genre: "Fiction",
                publicationYear: 1960,
                totalCopies: 4,
                availableCopies: 2,
                description: "A gripping tale of racial injustice and moral courage in Depression-era Alabama.",
                coverUrl: "https://covers.openlibrary.org/b/isbn/9780061120084-M.jpg"
            },
            {
                id: 3,
                title: "Introduction to Algorithms",
                author: "Thomas H. Cormen",
                isbn: "978-0-262-03384-8",
                genre: "Computer Science",
                publicationYear: 2009,
                totalCopies: 3,
                availableCopies: 0,
                description: "Comprehensive textbook on algorithms and data structures used in computer science.",
                coverUrl: "https://covers.openlibrary.org/b/isbn/9780262033848-M.jpg"
            },
            {
                id: 4,
                title: "1984",
                author: "George Orwell",
                isbn: "978-0-452-28423-4",
                genre: "Dystopian Fiction",
                publicationYear: 1949,
                totalCopies: 6,
                availableCopies: 4,
                description: "A dystopian social science fiction novel exploring themes of totalitarianism and surveillance.",
                coverUrl: "https://covers.openlibrary.org/b/isbn/9780452284234-M.jpg"
            },
            {
                id: 5,
                title: "Pride and Prejudice",
                author: "Jane Austen",
                isbn: "978-0-14-143951-8",
                genre: "Romance",
                publicationYear: 1813,
                totalCopies: 3,
                availableCopies: 1,
                description: "A romantic novel that critiques the British landed gentry of the early 19th century.",
                coverUrl: "https://covers.openlibrary.org/b/isbn/9780141439518-M.jpg"
            }
        ];

        // Mock borrowings data
        this.mockBorrowings = [
            {
                id: 1,
                bookId: 1,
                userId: 'STU001',
                borrowDate: '2024-01-15',
                dueDate: '2024-02-15',
                returnDate: null,
                status: 'ACTIVE'
            },
            {
                id: 2,
                bookId: 5,
                userId: 'STU001',
                borrowDate: '2024-01-10',
                dueDate: '2024-02-10',
                returnDate: null,
                status: 'ACTIVE'
            }
        ];
    }

    async delay(ms = 500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async getBooks(params = {}) {
        await this.delay();
        
        let books = [...this.mockBooks];
        
        // Apply search filter
        if (params.query) {
            const query = params.query.toLowerCase();
            books = books.filter(book =>
                book.title.toLowerCase().includes(query) ||
                book.author.toLowerCase().includes(query) ||
                book.isbn.includes(query)
            );
        }

        // Apply genre filter
        if (params.genre) {
            books = books.filter(book => book.genre === params.genre);
        }

        // Apply availability filter
        if (params.availability === 'available') {
            books = books.filter(book => book.availableCopies > 0);
        } else if (params.availability === 'borrowed') {
            books = books.filter(book => book.availableCopies < book.totalCopies);
        }

        // Pagination
        const page = parseInt(params.page || 1);
        const limit = parseInt(params.limit || 12);
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedBooks = books.slice(startIndex, endIndex);

        return {
            success: true,
            data: {
                books: paginatedBooks,
                pagination: {
                    page,
                    limit,
                    total: books.length,
                    totalPages: Math.ceil(books.length / limit)
                }
            }
        };
    }

    async getBook(id) {
        await this.delay();
        const book = this.mockBooks.find(b => b.id === parseInt(id));
        if (!book) {
            throw new Error('Book not found');
        }
        return { success: true, data: book };
    }

    async getGenres() {
        await this.delay();
        const genres = [...new Set(this.mockBooks.map(book => book.genre))];
        return { success: true, data: genres };
    }

    async getMyBorrowings(params = {}) {
        await this.delay();
        
        const currentUser = utils.storage.get('currentUser');
        if (!currentUser) {
            throw new Error('User not authenticated');
        }

        let borrowings = this.mockBorrowings
            .filter(b => b.userId === currentUser.id)
            .map(borrowing => {
                const book = this.mockBooks.find(b => b.id === borrowing.bookId);
                return { ...borrowing, book };
            });

        // Apply status filter
        if (params.status) {
            borrowings = borrowings.filter(b => b.status === params.status);
        }

        return {
            success: true,
            data: {
                borrowings,
                stats: {
                    active: borrowings.filter(b => b.status === 'ACTIVE').length,
                    total: borrowings.length
                }
            }
        };
    }

    async borrowBook(borrowData) {
        await this.delay();
        
        const book = this.mockBooks.find(b => b.id === borrowData.bookId);
        if (!book) {
            throw new Error('Book not found');
        }

        if (book.availableCopies <= 0) {
            throw new Error('Book is not available');
        }

        // Update book availability
        book.availableCopies--;

        // Add new borrowing
        const newBorrowing = {
            id: Date.now(),
            bookId: borrowData.bookId,
            userId: borrowData.userId,
            borrowDate: new Date().toISOString().split('T')[0],
            dueDate: utils.addDays(new Date(), 14).toISOString().split('T')[0],
            returnDate: null,
            status: 'ACTIVE',
            book
        };

        this.mockBorrowings.push(newBorrowing);

        return {
            success: true,
            data: newBorrowing,
            message: 'Book borrowed successfully'
        };
    }

    async returnBook(borrowingId) {
        await this.delay();
        
        const borrowing = this.mockBorrowings.find(b => b.id === parseInt(borrowingId));
        if (!borrowing) {
            throw new Error('Borrowing not found');
        }

        // Update borrowing status
        borrowing.status = 'RETURNED';
        borrowing.returnDate = new Date().toISOString().split('T')[0];

        // Update book availability
        const book = this.mockBooks.find(b => b.id === borrowing.bookId);
        if (book) {
            book.availableCopies++;
        }

        return {
            success: true,
            data: borrowing,
            message: 'Book returned successfully'
        };
    }

    async getMyStats() {
        await this.delay();
        
        const currentUser = utils.storage.get('currentUser');
        if (!currentUser) {
            throw new Error('User not authenticated');
        }

        const userBorrowings = this.mockBorrowings.filter(b => b.userId === currentUser.id);
        
        return {
            success: true,
            data: {
                totalBorrowed: userBorrowings.length,
                currentlyBorrowed: userBorrowings.filter(b => b.status === 'ACTIVE').length,
                totalReturned: userBorrowings.filter(b => b.status === 'RETURNED').length,
                overdue: userBorrowings.filter(b => {
                    if (b.status !== 'ACTIVE') return false;
                    const dueDate = new Date(b.dueDate);
                    const today = new Date();
                    return dueDate < today;
                }).length
            }
        };
    }
}

// Create API client instance
const apiClient = new MockApiClient();

// Export for use in other scripts
window.apiClient = apiClient;
window.ApiClient = ApiClient;
window.MockApiClient = MockApiClient;
