// Student Dashboard functionality for LibraryFlow

class StudentDashboard {
    constructor() {
        this.currentUser = null;
        this.currentBooks = [];
        this.currentPage = 1;
        this.selectedBook = null;
        this.init();
    }

    async init() {
        // Check authentication
        if (!this.checkAuth()) {
            window.location.href = 'index.html';
            return;
        }

        // Setup navigation
        this.setupNavigation();
        
        // Setup search and filters
        this.setupSearchAndFilters();
        
        // Setup modals
        this.setupModals();
        
        // Load initial data
        await this.loadDashboardData();
        
        // Hide loading spinner
        utils.hideLoading();
    }

    checkAuth() {
        this.currentUser = utils.storage.get('currentUser');
        if (!this.currentUser || this.currentUser.role !== 'STUDENT') {
            return false;
        }
        
        // Update user info in header
        const userNameElement = utils.$('#user-name');
        if (userNameElement) {
            userNameElement.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
        }
        
        return true;
    }

    setupNavigation() {
        // Setup section navigation
        const navLinks = utils.$$('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
            });
        });

        // Setup tab navigation
        const tabButtons = utils.$$('.tab-button');
        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const tab = button.dataset.tab;
                this.showTab(tab);
            });
        });
    }

    setupSearchAndFilters() {
        // Search input with debounce
        const searchInput = utils.$('#book-search');
        if (searchInput) {
            searchInput.addEventListener('input', utils.debounce(() => {
                this.searchBooks();
            }, 300));
        }

        // Filter selects
        const genreFilter = utils.$('#genre-filter');
        const availabilityFilter = utils.$('#availability-filter');
        
        if (genreFilter) {
            genreFilter.addEventListener('change', () => this.searchBooks());
        }
        
        if (availabilityFilter) {
            availabilityFilter.addEventListener('change', () => this.searchBooks());
        }
    }

    setupModals() {
        // Setup modal close events
        const modals = utils.$$('.modal');
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeAllModals();
                }
            });
        });

        // Setup escape key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    async loadDashboardData() {
        try {
            utils.showLoading();
            
            // Load multiple data sources in parallel
            const [statsResult, borrowingsResult, genresResult] = await Promise.all([
                apiClient.getMyStats(),
                apiClient.getMyBorrowings(),
                apiClient.getGenres()
            ]);

            // Update dashboard stats
            this.updateDashboardStats(statsResult.data);
            
            // Update borrowings
            this.updateBorrowings(borrowingsResult.data);
            
            // Update genre filter
            this.updateGenreFilter(genresResult.data);
            
            // Load books for browse section
            await this.loadBooks();
            
            // Load recommendations
            await this.loadRecommendations();
            
        } catch (error) {
            console.error('Dashboard load error:', error);
            utils.showAlert('Failed to load dashboard data. Please refresh the page.', 'error');
        } finally {
            utils.hideLoading();
        }
    }

    updateDashboardStats(stats) {
        // Update stat cards
        const statsElements = {
            'books-borrowed': stats.currentlyBorrowed || 0,
            'books-due': this.calculateDueSoon(stats),
            'books-overdue': stats.overdue || 0,
            'books-returned': stats.totalReturned || 0
        };

        for (const [elementId, value] of Object.entries(statsElements)) {
            const element = utils.$(`#${elementId}`);
            if (element) {
                element.textContent = value;
            }
        }
    }

    calculateDueSoon(stats) {
        // This would normally be calculated on the backend
        // For demo purposes, return a mock value
        return Math.max(0, Math.floor(stats.currentlyBorrowed * 0.3));
    }

    updateBorrowings(borrowingData) {
        const { borrowings, stats } = borrowingData;
        
        // Update tab counts
        const currentTab = utils.$('.tab-button[data-tab="current"]');
        const historyTab = utils.$('.tab-button[data-tab="history"]');
        
        if (currentTab) {
            currentTab.textContent = `Current (${stats.active})`;
        }
        
        if (historyTab) {
            historyTab.textContent = `History (${stats.total})`;
        }

        // Update recent borrowed books
        this.updateRecentBorrowed(borrowings.filter(b => b.status === 'ACTIVE').slice(0, 3));
        
        // Update current borrowed books
        this.updateCurrentBorrowed(borrowings.filter(b => b.status === 'ACTIVE'));
        
        // Update borrowing history
        this.updateBorrowingHistory(borrowings.filter(b => b.status === 'RETURNED'));
    }

    updateRecentBorrowed(recentBooks) {
        const container = utils.$('#recent-borrowed');
        if (!container) return;

        if (recentBooks.length === 0) {
            container.innerHTML = this.getEmptyState('book', 'No recent borrowings', 'Start browsing books to borrow your first book!');
            return;
        }

        container.innerHTML = recentBooks.map(borrowing => `
            <div class="book-item">
                <div class="book-cover">
                    <img src="${borrowing.book.coverUrl || 'https://via.placeholder.com/50x70?text=No+Cover'}" 
                         alt="${borrowing.book.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <i class="fas fa-book" style="display: none;"></i>
                </div>
                <div class="book-details">
                    <div class="book-title">${borrowing.book.title}</div>
                    <div class="book-author">by ${borrowing.book.author}</div>
                    <div class="book-meta">
                        <span>Due: ${utils.formatDate(borrowing.dueDate, 'DD/MM/YYYY')}</span>
                    </div>
                </div>
                <div class="book-actions">
                    <span class="badge badge-info">Borrowed</span>
                </div>
            </div>
        `).join('');
    }

    updateCurrentBorrowed(currentBooks) {
        const container = utils.$('#current-borrowed');
        if (!container) return;

        if (currentBooks.length === 0) {
            container.innerHTML = this.getEmptyState('book-reader', 'No books currently borrowed', 'Browse and borrow books to see them here.');
            return;
        }

        container.innerHTML = currentBooks.map(borrowing => `
            <div class="borrowed-item">
                <div class="book-cover">
                    <img src="${borrowing.book.coverUrl || 'https://via.placeholder.com/50x70?text=No+Cover'}" 
                         alt="${borrowing.book.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <i class="fas fa-book" style="display: none;"></i>
                </div>
                <div class="borrowed-info">
                    <div class="borrowed-title">${borrowing.book.title}</div>
                    <div class="borrowed-author">by ${borrowing.book.author}</div>
                    <div class="borrowed-dates">
                        <span>Borrowed: ${utils.formatDate(borrowing.borrowDate, 'DD/MM/YYYY')}</span>
                        <span>Due: ${utils.formatDate(borrowing.dueDate, 'DD/MM/YYYY')}</span>
                    </div>
                </div>
                <div class="borrowed-actions">
                    <button class="btn btn-sm btn-primary" onclick="studentDashboard.renewBook(${borrowing.id})">
                        <i class="fas fa-redo"></i> Renew
                    </button>
                    <button class="btn btn-sm btn-outline" onclick="studentDashboard.returnBook(${borrowing.id})">
                        <i class="fas fa-undo"></i> Return
                    </button>
                </div>
            </div>
        `).join('');
    }

    updateBorrowingHistory(historyBooks) {
        const container = utils.$('#borrowing-history');
        if (!container) return;

        if (historyBooks.length === 0) {
            container.innerHTML = this.getEmptyState('history', 'No borrowing history', 'Your returned books will appear here.');
            return;
        }

        container.innerHTML = historyBooks.map(borrowing => `
            <div class="borrowed-item">
                <div class="book-cover">
                    <img src="${borrowing.book.coverUrl || 'https://via.placeholder.com/50x70?text=No+Cover'}" 
                         alt="${borrowing.book.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <i class="fas fa-book" style="display: none;"></i>
                </div>
                <div class="borrowed-info">
                    <div class="borrowed-title">${borrowing.book.title}</div>
                    <div class="borrowed-author">by ${borrowing.book.author}</div>
                    <div class="borrowed-dates">
                        <span>Borrowed: ${utils.formatDate(borrowing.borrowDate, 'DD/MM/YYYY')}</span>
                        <span>Returned: ${utils.formatDate(borrowing.returnDate, 'DD/MM/YYYY')}</span>
                    </div>
                </div>
                <div class="borrowed-actions">
                    <span class="badge badge-success">Returned</span>
                </div>
            </div>
        `).join('');
    }

    updateGenreFilter(genres) {
        const genreFilter = utils.$('#genre-filter');
        if (!genreFilter) return;

        genreFilter.innerHTML = '<option value="">All Genres</option>' +
            genres.map(genre => `<option value="${genre}">${genre}</option>`).join('');
    }

    async loadBooks(page = 1) {
        try {
            const searchQuery = utils.$('#book-search')?.value || '';
            const genre = utils.$('#genre-filter')?.value || '';
            const availability = utils.$('#availability-filter')?.value || '';

            const params = {
                page,
                limit: 12,
                query: searchQuery,
                genre,
                availability
            };

            const result = await apiClient.getBooks(params);
            this.currentBooks = result.data.books;
            this.currentPage = page;

            this.renderBooks(result.data.books);
            this.renderPagination(result.data.pagination);

        } catch (error) {
            console.error('Load books error:', error);
            utils.showAlert('Failed to load books. Please try again.', 'error');
        }
    }

    renderBooks(books) {
        const container = utils.$('#books-grid');
        if (!container) return;

        if (books.length === 0) {
            container.innerHTML = this.getEmptyState('search', 'No books found', 'Try adjusting your search criteria or browse all books.');
            return;
        }

        container.innerHTML = books.map(book => `
            <div class="book-card" onclick="studentDashboard.showBookDetails(${book.id})">
                <div class="book-card-cover">
                    <img src="${book.coverUrl || 'https://via.placeholder.com/200x300?text=No+Cover'}" 
                         alt="${book.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <i class="fas fa-book" style="display: none;"></i>
                </div>
                <div class="book-card-content">
                    <div class="book-card-title">${book.title}</div>
                    <div class="book-card-author">by ${book.author}</div>
                    <div class="book-card-meta">
                        <span class="book-card-genre">${book.genre}</span>
                        <span class="badge ${book.availableCopies > 0 ? 'badge-success' : 'badge-danger'}">
                            ${book.availableCopies > 0 ? 'Available' : 'Borrowed'}
                        </span>
                    </div>
                    <div class="book-card-actions">
                        <button class="btn btn-sm btn-primary" 
                                ${book.availableCopies <= 0 ? 'disabled' : ''}
                                onclick="event.stopPropagation(); studentDashboard.showBorrowModal(${book.id})">
                            <i class="fas fa-book"></i>
                            ${book.availableCopies > 0 ? 'Borrow' : 'Unavailable'}
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderPagination(pagination) {
        const container = utils.$('#books-pagination');
        if (!container) return;

        utils.createPagination(
            pagination.page,
            pagination.totalPages,
            container,
            (page) => this.loadBooks(page)
        );
    }

    async loadRecommendations() {
        // For demo purposes, show some random books
        try {
            const result = await apiClient.getBooks({ limit: 3 });
            const recommendations = result.data.books.slice(0, 3);
            this.renderRecommendations(recommendations);
        } catch (error) {
            console.error('Load recommendations error:', error);
        }
    }

    renderRecommendations(books) {
        const container = utils.$('#recommended-books');
        if (!container) return;

        if (books.length === 0) {
            container.innerHTML = this.getEmptyState('lightbulb', 'No recommendations', 'We\'ll recommend books based on your reading history.');
            return;
        }

        container.innerHTML = books.map(book => `
            <div class="book-item" onclick="studentDashboard.showBookDetails(${book.id})">
                <div class="book-cover">
                    <img src="${book.coverUrl || 'https://via.placeholder.com/50x70?text=No+Cover'}" 
                         alt="${book.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <i class="fas fa-book" style="display: none;"></i>
                </div>
                <div class="book-details">
                    <div class="book-title">${book.title}</div>
                    <div class="book-author">by ${book.author}</div>
                    <div class="book-meta">
                        <span>${book.genre}</span>
                        <span class="badge ${book.availableCopies > 0 ? 'badge-success' : 'badge-danger'}">
                            ${book.availableCopies > 0 ? 'Available' : 'Borrowed'}
                        </span>
                    </div>
                </div>
                <div class="book-actions">
                    <button class="btn btn-sm btn-primary" 
                            ${book.availableCopies <= 0 ? 'disabled' : ''}
                            onclick="event.stopPropagation(); studentDashboard.showBorrowModal(${book.id})">
                        Borrow
                    </button>
                </div>
            </div>
        `).join('');
    }

    async searchBooks() {
        await this.loadBooks(1);
    }

    async showBookDetails(bookId) {
        try {
            const result = await apiClient.getBook(bookId);
            const book = result.data;
            
            this.selectedBook = book;
            this.populateBookModal(book);
            utils.show('#book-modal');
            
        } catch (error) {
            console.error('Show book details error:', error);
            utils.showAlert('Failed to load book details.', 'error');
        }
    }

    populateBookModal(book) {
        utils.$('#modal-book-title').textContent = book.title;
        utils.$('#modal-book-author').textContent = book.author;
        utils.$('#modal-book-isbn').textContent = book.isbn;
        utils.$('#modal-book-genre').textContent = book.genre;
        utils.$('#modal-book-year').textContent = book.publicationYear;
        utils.$('#modal-book-description').textContent = book.description || 'No description available.';
        
        const coverImg = utils.$('#modal-book-cover');
        coverImg.src = book.coverUrl || 'https://via.placeholder.com/200x300?text=No+Cover';
        coverImg.alt = book.title;
        
        const availabilityElement = utils.$('#modal-book-availability');
        if (book.availableCopies > 0) {
            availabilityElement.textContent = `${book.availableCopies} of ${book.totalCopies} available`;
            availabilityElement.className = 'badge badge-success';
        } else {
            availabilityElement.textContent = 'All copies borrowed';
            availabilityElement.className = 'badge badge-danger';
        }
        
        const borrowBtn = utils.$('#borrow-btn');
        if (book.availableCopies > 0) {
            borrowBtn.disabled = false;
            borrowBtn.innerHTML = '<i class="fas fa-book"></i> Borrow Book';
        } else {
            borrowBtn.disabled = true;
            borrowBtn.innerHTML = '<i class="fas fa-ban"></i> Unavailable';
        }
    }

    showBorrowModal(bookId) {
        const book = this.currentBooks.find(b => b.id === bookId) || this.selectedBook;
        if (!book) return;

        this.selectedBook = book;
        
        utils.$('#borrow-book-title').textContent = book.title;
        
        const dueDate = utils.addDays(new Date(), 14);
        utils.$('#borrow-due-date').textContent = utils.formatDate(dueDate, 'DD/MM/YYYY');
        
        utils.show('#borrow-modal');
    }

    async borrowBook() {
        if (!this.selectedBook) return;
        
        this.showBorrowModal(this.selectedBook.id);
    }

    async confirmBorrow() {
        if (!this.selectedBook) return;

        try {
            utils.showLoading();
            
            const borrowData = {
                bookId: this.selectedBook.id,
                userId: this.currentUser.id
            };

            const result = await apiClient.borrowBook(borrowData);
            
            utils.showAlert(result.message || 'Book borrowed successfully!', 'success');
            
            // Refresh data
            await this.loadDashboardData();
            
            this.closeAllModals();
            
        } catch (error) {
            console.error('Borrow book error:', error);
            utils.showAlert(error.message || 'Failed to borrow book.', 'error');
        } finally {
            utils.hideLoading();
        }
    }

    async returnBook(borrowingId) {
        if (!confirm('Are you sure you want to return this book?')) return;

        try {
            utils.showLoading();
            
            const result = await apiClient.returnBook(borrowingId);
            
            utils.showAlert(result.message || 'Book returned successfully!', 'success');
            
            // Refresh data
            await this.loadDashboardData();
            
        } catch (error) {
            console.error('Return book error:', error);
            utils.showAlert(error.message || 'Failed to return book.', 'error');
        } finally {
            utils.hideLoading();
        }
    }

    async renewBook(borrowingId) {
        try {
            utils.showLoading();
            
            const result = await apiClient.renewBook(borrowingId);
            
            utils.showAlert(result.message || 'Book renewed successfully!', 'success');
            
            // Refresh data
            await this.loadDashboardData();
            
        } catch (error) {
            console.error('Renew book error:', error);
            utils.showAlert(error.message || 'Failed to renew book.', 'error');
        } finally {
            utils.hideLoading();
        }
    }

    showSection(sectionName) {
        // Update active nav link
        utils.$$('.nav-link').forEach(link => link.classList.remove('active'));
        utils.$(`.nav-link[data-section="${sectionName}"]`).classList.add('active');

        // Show selected section
        utils.$$('.content-section').forEach(section => section.classList.remove('active'));
        utils.$(`#${sectionName}-section`).classList.add('active');

        // Load section-specific data if needed
        if (sectionName === 'browse' && this.currentBooks.length === 0) {
            this.loadBooks();
        }
    }

    showTab(tabName) {
        // Update active tab button
        utils.$$('.tab-button').forEach(button => button.classList.remove('active'));
        utils.$(`.tab-button[data-tab="${tabName}"]`).classList.add('active');

        // Show selected tab panel
        utils.$$('.tab-panel').forEach(panel => panel.classList.remove('active'));
        utils.$(`#${tabName}-tab`).classList.add('active');
    }

    closeAllModals() {
        utils.$$('.modal').forEach(modal => utils.hide(modal));
    }

    closeBookModal() {
        utils.hide('#book-modal');
        this.selectedBook = null;
    }

    closeBorrowModal() {
        utils.hide('#borrow-modal');
    }

    getEmptyState(icon, title, message) {
        return `
            <div class="empty-state">
                <i class="fas fa-${icon}"></i>
                <h3>${title}</h3>
                <p>${message}</p>
            </div>
        `;
    }

    async editProfile() {
        utils.showAlert('Profile editing feature coming soon!', 'info');
    }
}

// Global functions for HTML onclick handlers
function logout() {
    utils.storage.remove('currentUser');
    utils.storage.remove('authToken');
    window.location.href = 'index.html';
}

function showSection(sectionName) {
    window.studentDashboard.showSection(sectionName);
}

function closeBookModal() {
    window.studentDashboard.closeBookModal();
}

function closeBorrowModal() {
    window.studentDashboard.closeBorrowModal();
}

function borrowBook() {
    window.studentDashboard.borrowBook();
}

function confirmBorrow() {
    window.studentDashboard.confirmBorrow();
}

function searchBooks() {
    window.studentDashboard.searchBooks();
}

function editProfile() {
    window.studentDashboard.editProfile();
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.studentDashboard = new StudentDashboard();
});
