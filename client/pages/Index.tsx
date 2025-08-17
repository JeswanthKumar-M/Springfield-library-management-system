import { useState, useEffect } from 'react';
import { BookOpen, Users, GraduationCap, Shield, LogIn, Building2, Clock, MapPin, Phone, Mail, Plus, Search, Edit, Trash2, Calendar, ArrowLeft, FileText, BarChart3, Settings, CheckCircle, AlertCircle, TrendingUp, Sun, Moon, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface User {
  id: string;
  email: string;
  password: string;
  role: 'student' | 'librarian' | 'admin';
  name: string;
  studentId?: string;
  status: 'active' | 'inactive' | 'pending';
  joinDate: string;
}

interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publishedYear: number;
  totalCopies: number;
  availableCopies: number;
  description: string;
  addedDate: string;
}

interface Borrowing {
  id: string;
  bookId: string;
  userId: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue';
  fine?: number;
}

interface LoginForm {
  email: string;
  password: string;
  role: string;
}

type ViewType = 'welcome' | 'dashboard' | 'browse-books' | 'my-borrowings' | 'academic-resources' | 
              'manage-books' | 'process-borrowings' | 'overdue-items' | 'user-management' | 
              'library-analytics' | 'system-settings';

export default function Index() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginForm, setLoginForm] = useState<LoginForm>({ email: '', password: '', role: '' });
  const [loginError, setLoginError] = useState('');
  const [currentView, setCurrentView] = useState<ViewType>('welcome');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isRealTimeActive, setIsRealTimeActive] = useState(true);
  const [viewHistory, setViewHistory] = useState<ViewType[]>(['welcome']);
  const [activeUsers, setActiveUsers] = useState<string[]>([]);
  const [recentUsers, setRecentUsers] = useState<Array<{name: string, lastActivity: number, status: 'online' | 'recent'}>>([]);
  const [showHelp, setShowHelp] = useState(false);
  const [userPage, setUserPage] = useState(1);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  
  // Data states
  const [books, setBooks] = useState<Book[]>([]);
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  
  // Modal states
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [isBorrowBookOpen, setIsBorrowBookOpen] = useState(false);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  // Generate 50 distinct students with detailed information
  const generateUsers = (): User[] => {
    const users: User[] = [];

    // Add main demo users for easy access
    users.push(
      { id: '1', email: 'student@college.edu', password: 'student123', role: 'student', name: 'John Student', studentId: 'STU001', status: 'active', joinDate: '2024-01-15' },
      { id: '2', email: 'librarian@college.edu', password: 'lib123', role: 'librarian', name: 'Sarah Librarian', status: 'active', joinDate: '2023-08-20' },
      { id: '3', email: 'admin@college.edu', password: 'admin123', role: 'admin', name: 'Mike Administrator', status: 'active', joinDate: '2023-01-10' }
    );

    // Create 50 distinct students with unique details
    const studentProfiles = [
      { name: 'Emma Watson', email: 'emma.watson@springfield.edu', password: 'emma2024', studentId: 'STU002', joinDate: '2024-01-15', status: 'active' },
      { name: 'Liam Chen', email: 'liam.chen@springfield.edu', password: 'liam2024', studentId: 'STU003', joinDate: '2024-01-12', status: 'active' },
      { name: 'Olivia Rodriguez', email: 'olivia.rodriguez@springfield.edu', password: 'olivia2024', studentId: 'STU004', joinDate: '2024-01-10', status: 'active' },
      { name: 'Noah Thompson', email: 'noah.thompson@springfield.edu', password: 'noah2024', studentId: 'STU005', joinDate: '2024-01-08', status: 'active' },
      { name: 'Ava Johnson', email: 'ava.johnson@springfield.edu', password: 'ava2024', studentId: 'STU006', joinDate: '2024-01-05', status: 'active' },
      { name: 'William Davis', email: 'william.davis@springfield.edu', password: 'william2024', studentId: 'STU007', joinDate: '2024-01-03', status: 'active' },
      { name: 'Sophia Martinez', email: 'sophia.martinez@springfield.edu', password: 'sophia2024', studentId: 'STU008', joinDate: '2023-12-20', status: 'active' },
      { name: 'James Wilson', email: 'james.wilson@springfield.edu', password: 'james2024', studentId: 'STU009', joinDate: '2023-12-18', status: 'active' },
      { name: 'Isabella Brown', email: 'isabella.brown@springfield.edu', password: 'isabella2024', studentId: 'STU010', joinDate: '2023-12-15', status: 'active' },
      { name: 'Benjamin Garcia', email: 'benjamin.garcia@springfield.edu', password: 'benjamin2024', studentId: 'STU011', joinDate: '2023-12-12', status: 'active' },
      { name: 'Mia Anderson', email: 'mia.anderson@springfield.edu', password: 'mia2024', studentId: 'STU012', joinDate: '2023-12-10', status: 'active' },
      { name: 'Lucas Taylor', email: 'lucas.taylor@springfield.edu', password: 'lucas2024', studentId: 'STU013', joinDate: '2023-12-08', status: 'active' },
      { name: 'Charlotte Miller', email: 'charlotte.miller@springfield.edu', password: 'charlotte2024', studentId: 'STU014', joinDate: '2023-12-05', status: 'active' },
      { name: 'Henry Jackson', email: 'henry.jackson@springfield.edu', password: 'henry2024', studentId: 'STU015', joinDate: '2023-12-03', status: 'active' },
      { name: 'Amelia Lee', email: 'amelia.lee@springfield.edu', password: 'amelia2024', studentId: 'STU016', joinDate: '2023-12-01', status: 'active' },
      { name: 'Alexander White', email: 'alexander.white@springfield.edu', password: 'alexander2024', studentId: 'STU017', joinDate: '2023-11-28', status: 'active' },
      { name: 'Harper Lopez', email: 'harper.lopez@springfield.edu', password: 'harper2024', studentId: 'STU018', joinDate: '2023-11-25', status: 'active' },
      { name: 'Sebastian Harris', email: 'sebastian.harris@springfield.edu', password: 'sebastian2024', studentId: 'STU019', joinDate: '2023-11-22', status: 'active' },
      { name: 'Evelyn Clark', email: 'evelyn.clark@springfield.edu', password: 'evelyn2024', studentId: 'STU020', joinDate: '2023-11-20', status: 'active' },
      { name: 'Jack Lewis', email: 'jack.lewis@springfield.edu', password: 'jack2024', studentId: 'STU021', joinDate: '2023-11-18', status: 'active' },
      { name: 'Ella Robinson', email: 'ella.robinson@springfield.edu', password: 'ella2024', studentId: 'STU022', joinDate: '2023-11-15', status: 'active' },
      { name: 'Owen Walker', email: 'owen.walker@springfield.edu', password: 'owen2024', studentId: 'STU023', joinDate: '2023-11-12', status: 'active' },
      { name: 'Scarlett Young', email: 'scarlett.young@springfield.edu', password: 'scarlett2024', studentId: 'STU024', joinDate: '2023-11-10', status: 'active' },
      { name: 'Luke Allen', email: 'luke.allen@springfield.edu', password: 'luke2024', studentId: 'STU025', joinDate: '2023-11-08', status: 'active' },
      { name: 'Grace King', email: 'grace.king@springfield.edu', password: 'grace2024', studentId: 'STU026', joinDate: '2023-11-05', status: 'active' },
      { name: 'Daniel Wright', email: 'daniel.wright@springfield.edu', password: 'daniel2024', studentId: 'STU027', joinDate: '2023-11-03', status: 'active' },
      { name: 'Chloe Scott', email: 'chloe.scott@springfield.edu', password: 'chloe2024', studentId: 'STU028', joinDate: '2023-11-01', status: 'active' },
      { name: 'Matthew Torres', email: 'matthew.torres@springfield.edu', password: 'matthew2024', studentId: 'STU029', joinDate: '2023-10-28', status: 'active' },
      { name: 'Zoey Nguyen', email: 'zoey.nguyen@springfield.edu', password: 'zoey2024', studentId: 'STU030', joinDate: '2023-10-25', status: 'active' },
      { name: 'Samuel Hill', email: 'samuel.hill@springfield.edu', password: 'samuel2024', studentId: 'STU031', joinDate: '2023-10-22', status: 'active' },
      { name: 'Victoria Green', email: 'victoria.green@springfield.edu', password: 'victoria2024', studentId: 'STU032', joinDate: '2023-10-20', status: 'active' },
      { name: 'David Adams', email: 'david.adams@springfield.edu', password: 'david2024', studentId: 'STU033', joinDate: '2023-10-18', status: 'active' },
      { name: 'Lily Baker', email: 'lily.baker@springfield.edu', password: 'lily2024', studentId: 'STU034', joinDate: '2023-10-15', status: 'active' },
      { name: 'Joseph Hall', email: 'joseph.hall@springfield.edu', password: 'joseph2024', studentId: 'STU035', joinDate: '2023-10-12', status: 'active' },
      { name: 'Aria Rivera', email: 'aria.rivera@springfield.edu', password: 'aria2024', studentId: 'STU036', joinDate: '2023-10-10', status: 'active' },
      { name: 'Carter Campbell', email: 'carter.campbell@springfield.edu', password: 'carter2024', studentId: 'STU037', joinDate: '2023-10-08', status: 'active' },
      { name: 'Madison Mitchell', email: 'madison.mitchell@springfield.edu', password: 'madison2024', studentId: 'STU038', joinDate: '2023-10-05', status: 'active' },
      { name: 'Wyatt Carter', email: 'wyatt.carter@springfield.edu', password: 'wyatt2024', studentId: 'STU039', joinDate: '2023-10-03', status: 'active' },
      { name: 'Layla Roberts', email: 'layla.roberts@springfield.edu', password: 'layla2024', studentId: 'STU040', joinDate: '2023-10-01', status: 'active' },
      { name: 'Julian Gomez', email: 'julian.gomez@springfield.edu', password: 'julian2024', studentId: 'STU041', joinDate: '2023-09-28', status: 'active' },
      { name: 'Penelope Phillips', email: 'penelope.phillips@springfield.edu', password: 'penelope2024', studentId: 'STU042', joinDate: '2023-09-25', status: 'active' },
      { name: 'Grayson Evans', email: 'grayson.evans@springfield.edu', password: 'grayson2024', studentId: 'STU043', joinDate: '2023-09-22', status: 'active' },
      { name: 'Nora Turner', email: 'nora.turner@springfield.edu', password: 'nora2024', studentId: 'STU044', joinDate: '2023-09-20', status: 'active' },
      { name: 'Isaac Diaz', email: 'isaac.diaz@springfield.edu', password: 'isaac2024', studentId: 'STU045', joinDate: '2023-09-18', status: 'active' },
      { name: 'Elena Parker', email: 'elena.parker@springfield.edu', password: 'elena2024', studentId: 'STU046', joinDate: '2023-09-15', status: 'active' },
      { name: 'Ezra Cruz', email: 'ezra.cruz@springfield.edu', password: 'ezra2024', studentId: 'STU047', joinDate: '2023-09-12', status: 'active' },
      { name: 'Hazel Edwards', email: 'hazel.edwards@springfield.edu', password: 'hazel2024', studentId: 'STU048', joinDate: '2023-09-10', status: 'active' },
      { name: 'Theo Collins', email: 'theo.collins@springfield.edu', password: 'theo2024', studentId: 'STU049', joinDate: '2023-09-08', status: 'active' },
      { name: 'Aurora Reyes', email: 'aurora.reyes@springfield.edu', password: 'aurora2024', studentId: 'STU050', joinDate: '2023-09-05', status: 'active' },
      { name: 'Levi Stewart', email: 'levi.stewart@springfield.edu', password: 'levi2024', studentId: 'STU051', joinDate: '2023-09-03', status: 'active' }
    ];

    // Add the 50 student profiles
    studentProfiles.forEach((profile, index) => {
      users.push({
        id: (index + 4).toString(),
        email: profile.email,
        password: profile.password,
        role: 'student',
        name: profile.name,
        studentId: profile.studentId,
        status: profile.status,
        joinDate: profile.joinDate
      });
    });

    // Add librarians and admins
    users.push(
      { id: '55', email: 'jennifer.lee@springfield.edu', password: 'jen2024', role: 'librarian', name: 'Jennifer Lee', status: 'active', joinDate: '2023-08-15' },
      { id: '56', email: 'david.brown@springfield.edu', password: 'david2024', role: 'librarian', name: 'David Brown', status: 'active', joinDate: '2023-07-10' },
      { id: '57', email: 'lisa.taylor@springfield.edu', password: 'lisa2024', role: 'admin', name: 'Lisa Taylor', status: 'active', joinDate: '2022-05-20' }
    );

    return users;
  };

  const demoUsers = generateUsers();

  const showRealTimeNotification = (message: string) => {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 transition-all';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 3000);
  };

  const syncToStorage = (type: 'books' | 'borrowings' | 'users', data: any) => {
    localStorage.setItem(`library-${type}`, JSON.stringify(data));
    // Broadcast change to other components
    window.dispatchEvent(new StorageEvent('storage', {
      key: `library-${type}`,
      newValue: JSON.stringify(data),
      oldValue: localStorage.getItem(`library-${type}`)
    }));
  };

  // Enhanced active user session management
  const updateActiveUsers = () => {
    const sessionId = localStorage.getItem('library-session-id') || Math.random().toString(36).substr(2, 9);
    localStorage.setItem('library-session-id', sessionId);

    const currentActiveUsers = JSON.parse(localStorage.getItem('library-active-users') || '[]');
    const currentTime = Date.now();

    // Clean up old sessions (older than 5 minutes)
    const validSessions = currentActiveUsers.filter((session: any) =>
      currentTime - session.lastActivity < 5 * 60 * 1000
    );

    // Update or add current session
    const sessionIndex = validSessions.findIndex((session: any) => session.id === sessionId);
    const currentSession = {
      id: sessionId,
      userId: currentUser?.id,
      userName: currentUser?.name,
      userRole: currentUser?.role,
      lastActivity: currentTime,
      ipAddress: 'Local', // In a real app, this would be the actual IP
      browser: navigator.userAgent.split(' ')[0] || 'Unknown'
    };

    if (sessionIndex >= 0) {
      validSessions[sessionIndex] = currentSession;
    } else {
      validSessions.push(currentSession);
    }

    localStorage.setItem('library-active-users', JSON.stringify(validSessions));

    // Separate active (last 30 seconds) and recent (last 5 minutes) users
    const activeThreshold = 30 * 1000; // 30 seconds for active
    const recentThreshold = 5 * 60 * 1000; // 5 minutes for recent

    const currentlyActive = validSessions
      .filter((session: any) => session.userId && (currentTime - session.lastActivity < activeThreshold))
      .map((session: any) => session.userName);

    const recentlyActive = validSessions
      .filter((session: any) => session.userId)
      .map((session: any) => ({
        name: session.userName,
        role: session.userRole,
        lastActivity: session.lastActivity,
        status: (currentTime - session.lastActivity < activeThreshold) ? 'online' : 'recent',
        browser: session.browser,
        sessionId: session.id
      }))
      .sort((a, b) => b.lastActivity - a.lastActivity); // Sort by most recent activity

    setActiveUsers(currentlyActive);
    setRecentUsers(recentlyActive);

    // Broadcast active users update
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'library-active-users',
      newValue: JSON.stringify(validSessions),
      oldValue: localStorage.getItem('library-active-users')
    }));
  };

  // Navigation history management
  const goBack = () => {
    if (viewHistory.length > 1) {
      const newHistory = viewHistory.slice(0, -1);
      const previousView = newHistory[newHistory.length - 1];
      setViewHistory(newHistory);
      setCurrentView(previousView);
      return true;
    } else {
      // If no history, go to dashboard instead of welcome
      if (currentView !== 'dashboard' && currentUser) {
        navigateToView('dashboard');
        return true;
      }
    }
    return false;
  };

  // Gesture and keyboard support
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;
    let isTrackpadGesture = false;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Global keyboard shortcuts
      if (e.target && ['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        return; // Don't trigger shortcuts when typing
      }

      switch (e.key) {
        case 'Escape':
          if (currentView !== 'welcome' && currentView !== 'dashboard') {
            e.preventDefault();
            navigateToView('dashboard');
          }
          break;
        case 'ArrowLeft':
          if (e.altKey || e.metaKey) {
            e.preventDefault();
            goBack();
          }
          break;
        case 'ArrowRight':
          if (e.altKey || e.metaKey) {
            e.preventDefault();
            // Could implement forward navigation here
          }
          break;
        case 'h':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            navigateToView('dashboard');
          }
          break;
        case 'b':
          if ((e.ctrlKey || e.metaKey) && currentUser?.role === 'student') {
            e.preventDefault();
            navigateToView('browse-books');
          }
          break;
        case 'm':
          if ((e.ctrlKey || e.metaKey) && currentUser?.role === 'librarian') {
            e.preventDefault();
            navigateToView('manage-books');
          }
          break;
        case 'u':
          if ((e.ctrlKey || e.metaKey) && currentUser?.role === 'admin') {
            e.preventDefault();
            navigateToView('user-management');
          }
          break;
        case 'a':
          if ((e.ctrlKey || e.metaKey) && currentUser?.role === 'admin') {
            e.preventDefault();
            navigateToView('library-analytics');
          }
          break;
        case 't':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            toggleTheme();
          }
          break;
        case 'k':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            // Focus search input if available
            const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
            if (searchInput) {
              searchInput.focus();
              searchInput.select();
            }
          }
          break;
        case '?':
          if (e.shiftKey) {
            e.preventDefault();
            setShowHelp(!showHelp);
          }
          break;
        case 'F1':
          e.preventDefault();
          setShowHelp(!showHelp);
          break;
        case 'F5':
          if (currentUser && ['librarian', 'admin'].includes(currentUser.role)) {
            e.preventDefault();
            updateActiveUsers();
            showRealTimeNotification('Data refreshed');
          }
          break;
      }
    };

    const handleWheel = (e: WheelEvent) => {
      // Only handle custom gestures if not scrolling content
      const target = e.target as HTMLElement;
      const isScrollableElement = target.scrollHeight > target.clientHeight ||
                                  target.scrollWidth > target.clientWidth;

      // Detect horizontal trackpad gesture (not on scrollable elements)
      if (!isScrollableElement && Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 80) {
        // Only trigger if it's a strong horizontal gesture
        if (e.deltaX > 80) {
          // Swipe left (go back) - use navigation history
          console.log('Gesture detected. Current view:', currentView, 'History length:', viewHistory.length, 'History:', viewHistory);
          if (goBack()) {
            e.preventDefault();
            showRealTimeNotification(`Navigated back to ${viewHistory[viewHistory.length - 2] || 'previous page'}`);
          }
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        isTrackpadGesture = true;
        touchStartX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        touchStartY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isTrackpadGesture && e.changedTouches.length === 2) {
        const touchEndX = (e.changedTouches[0].clientX + e.changedTouches[1].clientX) / 2;
        const deltaX = touchEndX - touchStartX;

        if (Math.abs(deltaX) > 50) {
          if (deltaX > 0) {
            // Swipe right (go back)
            console.log('Touch gesture detected. Current view:', currentView, 'History:', viewHistory);
            if (goBack()) {
              e.preventDefault();
              showRealTimeNotification(`Touch navigated back to ${viewHistory[viewHistory.length - 2] || 'previous page'}`);
            }
          }
        }
        isTrackpadGesture = false;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('touchstart', handleTouchStart);
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('wheel', handleWheel);
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [currentView, viewHistory, currentUser]);

  // Enhanced active users monitoring
  useEffect(() => {
    if (currentUser) {
      updateActiveUsers();
      const interval = setInterval(updateActiveUsers, 10000); // Update every 10 seconds for better accuracy
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  // Additional precision monitoring for admin users
  useEffect(() => {
    if (currentUser?.role === 'admin') {
      const preciseInterval = setInterval(() => {
        // Update the recent users display with current timestamps
        const currentTime = Date.now();
        setRecentUsers(prev => prev.map(user => ({
          ...user,
          status: (currentTime - user.lastActivity < 30 * 1000) ? 'online' : 'recent'
        })));
      }, 5000); // Update display every 5 seconds for admin precision

      return () => clearInterval(preciseInterval);
    }
  }, [currentUser?.role]);

  // Calculate accurate book statistics
  const calculateBookStats = () => {
    const activeBorrowingsCount = borrowings.filter(b => b.status === 'active').length;
    const returnedBorrowingsCount = borrowings.filter(b => b.status === 'returned').length;
    const overdueBorrowingsCount = borrowings.filter(b => b.status === 'overdue').length;
    const totalCopies = books.reduce((sum, book) => sum + book.totalCopies, 0);
    const totalAvailableCopies = books.reduce((sum, book) => sum + book.availableCopies, 0);
    const totalBorrowedCopies = totalCopies - totalAvailableCopies;

    return {
      totalBooks: books.length,
      totalCopies,
      totalAvailableCopies,
      totalBorrowedCopies,
      activeBorrowingsCount,
      returnedBorrowingsCount,
      overdueBorrowingsCount
    };
  };

  // Initialize theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('library-theme') as 'light' | 'dark' || 'light';
    setTheme(savedTheme);
    updateTheme(savedTheme);
  }, []);

  // Real-time updates system
  useEffect(() => {
    const syncData = () => {
      const syncedBooks = localStorage.getItem('library-books');
      const syncedBorrowings = localStorage.getItem('library-borrowings');
      const syncedUsers = localStorage.getItem('library-users');
      
      if (syncedBooks) {
        try {
          const parsedBooks = JSON.parse(syncedBooks);
          setBooks(parsedBooks);
        } catch (e) {
          console.error('Error parsing synced books:', e);
        }
      }
      
      if (syncedBorrowings) {
        try {
          const parsedBorrowings = JSON.parse(syncedBorrowings);
          setBorrowings(parsedBorrowings);
        } catch (e) {
          console.error('Error parsing synced borrowings:', e);
        }
      }
      
      if (syncedUsers) {
        try {
          const parsedUsers = JSON.parse(syncedUsers);
          setUsers(parsedUsers);
        } catch (e) {
          console.error('Error parsing synced users:', e);
        }
      }
    };

    // Listen for storage changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'library-books' || e.key === 'library-borrowings' || e.key === 'library-users') {
        syncData();
        // Show notification when data is updated from another session
        if (e.key === 'library-borrowings' && e.newValue !== e.oldValue) {
          showRealTimeNotification('Library data updated from another session');
        }
      }

      // Handle active users updates
      if (e.key === 'library-active-users' && e.newValue) {
        try {
          const activeSessions = JSON.parse(e.newValue);
          const currentTime = Date.now();
          const activeThreshold = 30 * 1000; // 30 seconds for active

          const currentlyActive = activeSessions
            .filter((session: any) => session.userId && (currentTime - session.lastActivity < activeThreshold))
            .map((session: any) => session.userName);

          const recentlyActive = activeSessions
            .filter((session: any) => session.userId)
            .map((session: any) => ({
              name: session.userName,
              role: session.userRole,
              lastActivity: session.lastActivity,
              status: (currentTime - session.lastActivity < activeThreshold) ? 'online' : 'recent',
              browser: session.browser || 'Unknown',
              sessionId: session.id
            }))
            .sort((a, b) => b.lastActivity - a.lastActivity);

          setActiveUsers(currentlyActive);
          setRecentUsers(recentlyActive);
        } catch (error) {
          console.error('Error parsing active users:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Periodic sync for same-tab updates
    const syncInterval = setInterval(syncData, 2000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(syncInterval);
    };
  }, []);

  const updateTheme = (newTheme: 'light' | 'dark') => {
    document.documentElement.setAttribute('data-theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    localStorage.setItem('library-theme', newTheme);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    updateTheme(newTheme);
  };

  // Initialize sample data
  useEffect(() => {
    const sampleBooks: Book[] = [
      {
        id: '1',
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        isbn: '978-0-7432-7356-5',
        genre: 'Fiction',
        publishedYear: 1925,
        totalCopies: 5,
        availableCopies: 3,
        description: 'A classic American novel exploring themes of wealth, love, and the American Dream set in the Jazz Age.',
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
        description: 'A gripping tale of racial injustice and moral courage in Depression-era Alabama.',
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
        description: 'Comprehensive textbook on algorithms and data structures used in computer science.',
        addedDate: '2024-01-05'
      },
      {
        id: '4',
        title: 'Psychology: The Science of Mind',
        author: 'Michael Gazzaniga',
        isbn: '978-0-393-93875-2',
        genre: 'Psychology',
        publishedYear: 2018,
        totalCopies: 6,
        availableCopies: 4,
        description: 'A comprehensive introduction to psychological science and research methods.',
        addedDate: '2024-01-12'
      },
      {
        id: '5',
        title: 'Calculus: Early Transcendentals',
        author: 'James Stewart',
        isbn: '978-1-285-74155-0',
        genre: 'Mathematics',
        publishedYear: 2015,
        totalCopies: 8,
        availableCopies: 5,
        description: 'A thorough introduction to calculus with applications in science and engineering.',
        addedDate: '2024-01-08'
      },
      {
        id: '6',
        title: 'Dune',
        author: 'Frank Herbert',
        isbn: '978-0-441-17271-9',
        genre: 'Science Fiction',
        publishedYear: 1965,
        totalCopies: 6,
        availableCopies: 4,
        description: 'Epic science fiction novel set on the desert planet Arrakis.',
        addedDate: '2024-01-07'
      },
      {
        id: '7',
        title: 'A Brief History of Time',
        author: 'Stephen Hawking',
        isbn: '978-0-553-05340-1',
        genre: 'Science',
        publishedYear: 1988,
        totalCopies: 4,
        availableCopies: 2,
        description: 'Popular science book exploring cosmology and theoretical physics.',
        addedDate: '2024-01-06'
      },
      {
        id: '8',
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        isbn: '978-0-316-76948-0',
        genre: 'Fiction',
        publishedYear: 1951,
        totalCopies: 5,
        availableCopies: 3,
        description: 'Coming-of-age novel following teenager Holden Caulfield.',
        addedDate: '2024-01-05'
      },
      {
        id: '9',
        title: 'Principles of Economics',
        author: 'N. Gregory Mankiw',
        isbn: '978-1-305-58512-4',
        genre: 'Economics',
        publishedYear: 2017,
        totalCopies: 7,
        availableCopies: 5,
        description: 'Comprehensive introduction to economic principles and theory.',
        addedDate: '2024-01-04'
      },
      {
        id: '10',
        title: 'The Art of War',
        author: 'Sun Tzu',
        isbn: '978-1-59030-963-7',
        genre: 'Philosophy',
        publishedYear: -500,
        totalCopies: 3,
        availableCopies: 1,
        description: 'Ancient Chinese military treatise on strategy and tactics.',
        addedDate: '2024-01-03'
      },
      {
        id: '11',
        title: 'Clean Code',
        author: 'Robert C. Martin',
        isbn: '978-0-13-235088-4',
        genre: 'Computer Science',
        publishedYear: 2008,
        totalCopies: 6,
        availableCopies: 4,
        description: 'A handbook of agile software craftsmanship and best practices.',
        addedDate: '2024-01-02'
      },
      {
        id: '12',
        title: 'Macbeth',
        author: 'William Shakespeare',
        isbn: '978-0-7434-7712-3',
        genre: 'Drama',
        publishedYear: 1623,
        totalCopies: 8,
        availableCopies: 6,
        description: 'Tragic play about ambition and its consequences.',
        addedDate: '2024-01-01'
      },
      {
        id: '13',
        title: 'Sapiens',
        author: 'Yuval Noah Harari',
        isbn: '978-0-06-231609-7',
        genre: 'History',
        publishedYear: 2014,
        totalCopies: 5,
        availableCopies: 2,
        description: 'A brief history of humankind from Stone Age to the modern era.',
        addedDate: '2023-12-30'
      },
      {
        id: '14',
        title: 'The Elements of Style',
        author: 'William Strunk Jr.',
        isbn: '978-0-205-30902-3',
        genre: 'Writing',
        publishedYear: 1999,
        totalCopies: 4,
        availableCopies: 3,
        description: 'Concise guide to English grammar and composition.',
        addedDate: '2023-12-29'
      },
      {
        id: '15',
        title: 'Cosmos',
        author: 'Carl Sagan',
        isbn: '978-0-345-33135-9',
        genre: 'Science',
        publishedYear: 1980,
        totalCopies: 3,
        availableCopies: 1,
        description: 'Journey through the universe exploring astronomy and space.',
        addedDate: '2023-12-28'
      },
      {
        id: '16',
        title: 'The Wealth of Nations',
        author: 'Adam Smith',
        isbn: '978-0-226-76374-9',
        genre: 'Economics',
        publishedYear: 1776,
        totalCopies: 2,
        availableCopies: 1,
        description: 'Foundational work on modern economics and capitalism.',
        addedDate: '2023-12-27'
      },
      {
        id: '17',
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        isbn: '978-0-547-92822-7',
        genre: 'Fantasy',
        publishedYear: 1937,
        totalCopies: 7,
        availableCopies: 5,
        description: 'Fantasy adventure novel about Bilbo Baggins quest.',
        addedDate: '2023-12-26'
      },
      {
        id: '18',
        title: 'Molecular Biology of the Cell',
        author: 'Bruce Alberts',
        isbn: '978-0-8153-4464-3',
        genre: 'Biology',
        publishedYear: 2017,
        totalCopies: 4,
        availableCopies: 2,
        description: 'Comprehensive textbook on cell biology and molecular mechanisms.',
        addedDate: '2023-12-25'
      },
      {
        id: '19',
        title: 'The Girl with the Dragon Tattoo',
        author: 'Stieg Larsson',
        isbn: '978-0-307-45454-1',
        genre: 'Mystery',
        publishedYear: 2005,
        totalCopies: 6,
        availableCopies: 4,
        description: 'Crime thriller featuring journalist Mikael Blomkvist.',
        addedDate: '2023-12-24'
      },
      {
        id: '20',
        title: 'Organic Chemistry',
        author: 'Paula Bruice',
        isbn: '978-0-321-80322-1',
        genre: 'Chemistry',
        publishedYear: 2016,
        totalCopies: 5,
        availableCopies: 3,
        description: 'Comprehensive textbook on organic chemistry principles.',
        addedDate: '2023-12-23'
      }
    ];

    const sampleBorrowings: Borrowing[] = [
      {
        id: 'br1',
        bookId: '1',
        userId: '1',
        borrowDate: '2024-01-20',
        dueDate: '2024-02-20',
        status: 'active'
      },
      {
        id: 'br2',
        bookId: '3',
        userId: '1',
        borrowDate: '2024-01-18',
        dueDate: '2024-02-18',
        status: 'active'
      },
      {
        id: 'br3',
        bookId: '4',
        userId: '1',
        borrowDate: '2024-01-10',
        dueDate: '2024-01-25',
        status: 'overdue',
        fine: 5.00
      },
      {
        id: 'br4',
        bookId: '5',
        userId: '4',
        borrowDate: '2024-01-22',
        dueDate: '2024-02-22',
        status: 'active'
      },
      {
        id: 'br5',
        bookId: '6',
        userId: '5',
        borrowDate: '2024-01-19',
        dueDate: '2024-02-19',
        status: 'active'
      },
      {
        id: 'br6',
        bookId: '7',
        userId: '6',
        borrowDate: '2024-01-15',
        dueDate: '2024-02-15',
        status: 'active'
      }
    ];

    setBooks(sampleBooks);
    setBorrowings(sampleBorrowings);
    setUsers(demoUsers);
    
    // Initialize localStorage with initial data if not present
    if (!localStorage.getItem('library-books')) {
      syncToStorage('books', sampleBooks);
    }
    if (!localStorage.getItem('library-borrowings')) {
      syncToStorage('borrowings', sampleBorrowings);
    }
    if (!localStorage.getItem('library-users')) {
      syncToStorage('users', demoUsers);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const user = demoUsers.find(u => 
      u.email === loginForm.email && 
      u.password === loginForm.password && 
      u.role === loginForm.role
    );

    if (user) {
      setCurrentUser(user);
      setIsLoggedIn(true);
      setIsLoginOpen(false);
      setCurrentView('dashboard');
      setLoginForm({ email: '', password: '', role: '' });
    } else {
      setLoginError('Invalid credentials or role selection. Please try again.');
    }
  };

  const handleLogout = () => {
    // Remove from active users
    const sessionId = localStorage.getItem('library-session-id');
    if (sessionId) {
      const currentActiveUsers = JSON.parse(localStorage.getItem('library-active-users') || '[]');
      const updatedActiveUsers = currentActiveUsers.filter((session: any) => session.id !== sessionId);
      localStorage.setItem('library-active-users', JSON.stringify(updatedActiveUsers));
      localStorage.removeItem('library-session-id');

      // Broadcast the change
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'library-active-users',
        newValue: JSON.stringify(updatedActiveUsers),
        oldValue: JSON.stringify(currentActiveUsers)
      }));
    }

    setCurrentUser(null);
    setIsLoggedIn(false);
    setCurrentView('welcome');
    setViewHistory(['welcome']);
    setLoginForm({ email: '', password: '', role: '' });
    showRealTimeNotification('Logged out successfully');
  };

  const navigateToView = (view: ViewType) => {
    setViewHistory(prev => [...prev.slice(-9), view]); // Keep last 10 views
    setCurrentView(view);
  };

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const newBook: Book = {
      id: Date.now().toString(),
      title: formData.get('title') as string,
      author: formData.get('author') as string,
      isbn: formData.get('isbn') as string,
      genre: formData.get('genre') as string,
      publishedYear: parseInt(formData.get('publishedYear') as string),
      totalCopies: parseInt(formData.get('totalCopies') as string),
      availableCopies: parseInt(formData.get('totalCopies') as string),
      description: formData.get('description') as string,
      addedDate: new Date().toISOString().split('T')[0]
    };
    const updatedBooks = [...books, newBook];
    setBooks(updatedBooks);
    syncToStorage('books', updatedBooks);
    setIsAddBookOpen(false);
    (e.target as HTMLFormElement).reset();
  };

  const handleEditBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook) return;
    
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const updatedBook: Book = {
      ...editingBook,
      title: formData.get('title') as string,
      author: formData.get('author') as string,
      isbn: formData.get('isbn') as string,
      genre: formData.get('genre') as string,
      publishedYear: parseInt(formData.get('publishedYear') as string),
      totalCopies: parseInt(formData.get('totalCopies') as string),
      description: formData.get('description') as string,
    };
    
    const updatedBooks = books.map(book => book.id === editingBook.id ? updatedBook : book);
    setBooks(updatedBooks);
    syncToStorage('books', updatedBooks);
    setEditingBook(null);
  };

  const handleDeleteBook = (bookId: string) => {
    if (confirm('Are you sure you want to delete this book?')) {
      const updatedBooks = books.filter(book => book.id !== bookId);
      setBooks(updatedBooks);
      syncToStorage('books', updatedBooks);
    }
  };

  const handleBorrowBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook || !currentUser) return;

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14); // 2 weeks

    const newBorrowing: Borrowing = {
      id: Date.now().toString(),
      bookId: selectedBook.id,
      userId: currentUser.id,
      borrowDate: new Date().toISOString().split('T')[0],
      dueDate: dueDate.toISOString().split('T')[0],
      status: 'active'
    };

    const updatedBorrowings = [...borrowings, newBorrowing];
    const updatedBooks = books.map(book => 
      book.id === selectedBook.id 
        ? { ...book, availableCopies: book.availableCopies - 1 }
        : book
    );
    setBorrowings(updatedBorrowings);
    setBooks(updatedBooks);
    syncToStorage('borrowings', updatedBorrowings);
    syncToStorage('books', updatedBooks);
    setIsBorrowBookOpen(false);
    setSelectedBook(null);
    showRealTimeNotification('Book borrowed successfully!');
  };

  const handleReturnBook = (borrowingId: string) => {
    const borrowingToReturn = borrowings.find(b => b.id === borrowingId);
    if (!borrowingToReturn) return;

    const updatedBorrowings = borrowings.map(borrowing => {
      if (borrowing.id === borrowingId) {
        return { ...borrowing, status: 'returned' as const, returnDate: new Date().toISOString().split('T')[0] };
      }
      return borrowing;
    });

    const updatedBooks = books.map(book => {
      if (book.id === borrowingToReturn.bookId) {
        return { ...book, availableCopies: book.availableCopies + 1 };
      }
      return book;
    });

    setBorrowings(updatedBorrowings);
    setBooks(updatedBooks);
    syncToStorage('borrowings', updatedBorrowings);
    syncToStorage('books', updatedBooks);
    showRealTimeNotification('Book returned successfully!');
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const newUser: User = {
      id: Date.now().toString(),
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      role: formData.get('role') as 'student' | 'librarian' | 'admin',
      name: formData.get('name') as string,
      studentId: formData.get('studentId') as string,
      status: 'active',
      joinDate: new Date().toISOString().split('T')[0]
    };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    syncToStorage('users', updatedUsers);
    setIsAddUserOpen(false);
    (e.target as HTMLFormElement).reset();
  };

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.isbn.includes(searchQuery);
    const matchesGenre = selectedGenre === 'all' || book.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  const userBorrowings = borrowings.filter(b => b.userId === currentUser?.id);
  const bookStats = calculateBookStats();
  const genres = Array.from(new Set(books.map(book => book.genre)));

  const renderHeader = () => (
    <header className="border-b bg-card shadow-sm">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
              <BookOpen className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Springfield College Library</h1>
              <p className="text-sm text-muted-foreground">
                Welcome, {currentUser?.name} ({currentUser?.role})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isRealTimeActive && (
              <div className="flex items-center gap-2 px-2 py-1 bg-green-100 dark:bg-green-900 rounded-full text-xs">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-700 dark:text-green-300">Live</span>
              </div>
            )}
            {activeUsers.length > 0 && currentUser && ['librarian', 'admin'].includes(currentUser.role) && (
              <div
                className="flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900 rounded-full text-xs cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                title={`Active users: ${activeUsers.join(', ')}`}
                onClick={() => {
                  const userList = activeUsers.map((user, i) => `${i + 1}. ${user}`).join('\n');
                  alert(`Currently Online Users:\n\n${userList}`);
                }}
              >
                <Users className="h-3 w-3 text-blue-600 dark:text-blue-300" />
                <span className="text-blue-700 dark:text-blue-300">{activeUsers.length} online</span>
                <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse ml-1"></div>
              </div>
            )}
            <Button 
              variant="outline" 
              size="sm"
              onClick={toggleTheme}
              className="p-2"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </Button>
            {currentView !== 'dashboard' && (
              <Button variant="outline" onClick={() => navigateToView('dashboard')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            )}
            <Button onClick={handleLogout} variant="outline">
              <LogIn className="h-4 w-4 mr-2 rotate-180" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );

  const renderDashboard = () => {
    if (!currentUser) return null;

    return (
      <div className="min-h-screen bg-background">
        {renderHeader()}
        <main className="container mx-auto px-6 py-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">
              {currentUser.role === 'student' ? 'Student Portal' : 
               currentUser.role === 'librarian' ? 'Librarian Dashboard' : 
               'Administrator Panel'}
            </h2>
            <p className="text-muted-foreground">
              {currentUser.role === 'student' ? 'Browse books, manage your borrowings, and access library resources.' : 
               currentUser.role === 'librarian' ? 'Manage books, process borrowings, and assist library users.' : 
               'Oversee library operations, manage users, and generate reports.'}
            </p>
          </div>

          {/* Quick Access Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {currentUser.role === 'student' && (
              <>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigateToView('browse-books')}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Browse Books
                    </CardTitle>
                    <CardDescription>Search and discover books in our collection</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">{bookStats.totalBooks}</div>
                    <p className="text-sm text-muted-foreground">books available</p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigateToView('my-borrowings')}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      My Borrowings
                    </CardTitle>
                    <CardDescription>View your current and past book borrowings</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">{userBorrowings.filter(b => b.status === 'active').length}</div>
                    <p className="text-sm text-muted-foreground">currently borrowed</p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigateToView('academic-resources')}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <GraduationCap className="h-5 w-5" />
                      Academic Resources
                    </CardTitle>
                    <CardDescription>Access digital resources and study materials</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">24/7</div>
                    <p className="text-sm text-muted-foreground">online access</p>
                  </CardContent>
                </Card>
              </>
            )}

            {currentUser.role === 'librarian' && (
              <>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigateToView('manage-books')}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Manage Books
                    </CardTitle>
                    <CardDescription>Add, edit, and organize the book collection</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">{bookStats.totalBooks}</div>
                    <p className="text-sm text-muted-foreground">total books</p>
                    <div className="text-lg font-semibold text-blue-600 mt-2">{bookStats.totalCopies}</div>
                    <p className="text-xs text-muted-foreground">total copies</p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigateToView('process-borrowings')}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Process Borrowings
                    </CardTitle>
                    <CardDescription>Handle book checkouts and returns</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">{bookStats.activeBorrowingsCount}</div>
                    <p className="text-sm text-muted-foreground">active borrowings</p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigateToView('overdue-items')}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Overdue Items
                    </CardTitle>
                    <CardDescription>Monitor and manage overdue books</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600">{bookStats.overdueBorrowingsCount}</div>
                    <p className="text-sm text-muted-foreground">overdue items</p>
                  </CardContent>
                </Card>
              </>
            )}

            {currentUser.role === 'admin' && (
              <>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigateToView('user-management')}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      User Management
                    </CardTitle>
                    <CardDescription>Manage user accounts and permissions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-600">{users.length}</div>
                    <p className="text-sm text-muted-foreground">registered users</p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigateToView('library-analytics')}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Library Analytics
                    </CardTitle>
                    <CardDescription>View reports and system statistics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">98.5%</div>
                    <p className="text-sm text-muted-foreground">system uptime</p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigateToView('system-settings')}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      System Settings
                    </CardTitle>
                    <CardDescription>Configure library system preferences</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">12</div>
                    <p className="text-sm text-muted-foreground">active modules</p>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest updates and system information</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {currentUser.role === 'student' && userBorrowings.length > 0 && (
                  <div className="space-y-2">
                    {userBorrowings.slice(0, 3).map(borrowing => {
                      const book = books.find(b => b.id === borrowing.bookId);
                      return (
                        <div key={borrowing.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                          <BookOpen className="h-6 w-6 text-primary" />
                          <div className="flex-1">
                            <p className="font-medium">{book?.title}</p>
                            <p className="text-sm text-muted-foreground">
                              Due: {new Date(borrowing.dueDate).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant={borrowing.status === 'overdue' ? 'destructive' : 'default'}>
                            {borrowing.status}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
                
                {currentUser.role === 'librarian' && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-primary/10 rounded-lg">
                      <div className="text-2xl font-bold text-primary">{bookStats.activeBorrowingsCount}</div>
                      <div className="text-sm text-muted-foreground">Active borrowings</div>
                    </div>
                    <div className="text-center p-4 bg-green-100 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{bookStats.returnedBorrowingsCount}</div>
                      <div className="text-sm text-muted-foreground">Books returned</div>
                    </div>
                    <div className="text-center p-4 bg-blue-100 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{bookStats.totalCopies}</div>
                      <div className="text-sm text-muted-foreground">Total copies</div>
                    </div>
                    <div className="text-center p-4 bg-red-100 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">{bookStats.overdueBorrowingsCount}</div>
                      <div className="text-sm text-muted-foreground">Overdue items</div>
                    </div>
                  </div>
                )}

                {currentUser.role === 'admin' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-primary/10 rounded-lg">
                        <div className="text-2xl font-bold text-primary">{bookStats.totalBooks}</div>
                        <div className="text-sm text-muted-foreground">Total Books</div>
                      </div>
                      <div className="text-center p-4 bg-green-100 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{users.filter(u => u.status === 'active').length}</div>
                        <div className="text-sm text-muted-foreground">Registered Users</div>
                      </div>
                      <div className="text-center p-4 bg-blue-100 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{bookStats.activeBorrowingsCount}</div>
                        <div className="text-sm text-muted-foreground">Current Borrowings</div>
                      </div>
                      <div className="text-center p-4 bg-purple-100 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">98.5%</div>
                        <div className="text-sm text-muted-foreground">System Uptime</div>
                      </div>
                    </div>

                    {/* Enhanced Real-time User Sessions */}
                    <Card className="border-2 border-blue-200 dark:border-blue-800">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5 text-blue-600" />
                          Live User Sessions
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse ml-2"></div>
                          <Badge variant="secondary" className="ml-auto">{recentUsers.length} total</Badge>
                        </CardTitle>
                        <CardDescription>Real-time monitoring of all library user sessions (last 5 minutes)</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                              <div className="text-2xl font-bold text-green-600">{activeUsers.length}</div>
                              <div className="text-xs text-muted-foreground">Currently Online</div>
                            </div>
                            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                              <div className="text-2xl font-bold text-blue-600">{recentUsers.filter(u => u.status === 'recent').length}</div>
                              <div className="text-xs text-muted-foreground">Recently Active</div>
                            </div>
                          </div>

                          {recentUsers.length > 0 ? (
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                              {recentUsers.map((user, index) => (
                                <div key={index} className={`flex items-center gap-3 p-3 rounded-lg border ${
                                  user.status === 'online'
                                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200'
                                    : 'bg-gray-50 dark:bg-gray-900/20 border-gray-200'
                                }`}>
                                  <div className={`w-3 h-3 rounded-full ${
                                    user.status === 'online'
                                      ? 'bg-green-500 animate-pulse'
                                      : 'bg-gray-400'
                                  }`}></div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-medium">{user.name}</span>
                                      <Badge variant={user.role === 'admin' ? 'destructive' : user.role === 'librarian' ? 'secondary' : 'default'} className="text-xs">
                                        {user.role}
                                      </Badge>
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      {user.browser} • {new Date(user.lastActivity).toLocaleTimeString()}
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className={`text-xs font-medium ${
                                      user.status === 'online' ? 'text-green-600' : 'text-gray-500'
                                    }`}>
                                      {user.status === 'online' ? 'ONLINE' : 'RECENT'}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      {Math.round((Date.now() - user.lastActivity) / 1000)}s ago
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-8 text-muted-foreground">
                              <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                              <p className="text-sm">No recent user activity</p>
                            </div>
                          )}

                          <div className="flex items-center gap-4 text-xs text-muted-foreground pt-3 border-t">
                            <span>• Online: Active in last 30 seconds</span>
                            <span>• Recent: Active in last 5 minutes</span>
                            <span>• Auto-refresh: 30s intervals</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Keyboard Shortcuts Quick Access */}
                    <Card className="border-2 border-orange-200 dark:border-orange-800">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Settings className="h-5 w-5 text-orange-600" />
                          Quick Actions & Shortcuts
                        </CardTitle>
                        <CardDescription>Keyboard shortcuts and gestures for efficient navigation</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <h5 className="font-medium mb-2 text-orange-600">Admin Shortcuts</h5>
                            <div className="space-y-1">
                              <div className="flex justify-between">
                                <span>User Management</span>
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl+U</kbd>
                              </div>
                              <div className="flex justify-between">
                                <span>Analytics</span>
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl+A</kbd>
                              </div>
                              <div className="flex justify-between">
                                <span>Refresh Data</span>
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">F5</kbd>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h5 className="font-medium mb-2 text-orange-600">System Controls</h5>
                            <div className="space-y-1">
                              <div className="flex justify-between">
                                <span>Toggle Theme</span>
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl+T</kbd>
                              </div>
                              <div className="flex justify-between">
                                <span>Search Focus</span>
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl+K</kbd>
                              </div>
                              <div className="flex justify-between">
                                <span>Help</span>
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">F1 or ?</kbd>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h5 className="font-medium mb-2 text-orange-600">Gestures</h5>
                            <div className="space-y-1">
                              <div className="text-xs">
                                <div>Two-finger swipe left: Go back</div>
                                <div>Alt + Arrow keys: Navigate</div>
                                <div>Long press: Context menu</div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="mt-3"
                          onClick={() => setShowHelp(true)}
                        >
                          View Complete Reference
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  };

  const renderWelcomePage = () => (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-primary/5">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
                <BookOpen className="h-7 w-7 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Springfield College</h1>
                <p className="text-sm text-muted-foreground">Central Library System</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={toggleTheme}
                className="p-2"
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </Button>
              <Dialog open={isLoginOpen} onOpenChange={setIsLoginOpen}>
                <DialogTrigger asChild>
                  <Button size="lg">
                    <LogIn className="h-4 w-4 mr-2" />
                    Access Library
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Library System Login</DialogTitle>
                    <DialogDescription>
                      Please enter your credentials to access your profile
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                        placeholder="your.email@college.edu"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                        placeholder="Enter your password"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="role">Login As</Label>
                      <Select value={loginForm.role} onValueChange={(value) => setLoginForm({...loginForm, role: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="student">Student</SelectItem>
                          <SelectItem value="librarian">Librarian</SelectItem>
                          <SelectItem value="admin">Administrator</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {loginError && (
                      <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">
                        {loginError}
                      </div>
                    )}
                    <div className="flex justify-end gap-3 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsLoginOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Login</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-foreground mb-6">
            Springfield Library
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Discover knowledge, explore resources, and manage your academic journey through our comprehensive library management system.
          </p>
          <Button size="lg" onClick={() => setIsLoginOpen(true)} className="text-lg px-8 py-3">
            Get Started
            <LogIn className="h-5 w-5 ml-2" />
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card
            className="text-center hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105 hover:border-blue-300"
            onClick={() => {
              setLoginForm({...loginForm, role: 'student'});
              setIsLoginOpen(true);
            }}
          >
            <CardHeader>
              <div className="mx-auto h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                <GraduationCap className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle className="text-blue-700">For Students</CardTitle>
              <CardDescription>
                Browse our extensive collection, manage your borrowings, and access digital resources for your studies.
              </CardDescription>
              <div className="mt-4">
                <Button variant="outline" size="sm" className="text-blue-600 border-blue-300 hover:bg-blue-50">
                  Student Login →
                </Button>
              </div>
            </CardHeader>
          </Card>

          <Card
            className="text-center hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105 hover:border-green-300"
            onClick={() => {
              setLoginForm({...loginForm, role: 'librarian'});
              setIsLoginOpen(true);
            }}
          >
            <CardHeader>
              <div className="mx-auto h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle className="text-green-700">For Librarians</CardTitle>
              <CardDescription>
                Efficiently manage the book collection, process borrowings, and assist library users with their needs.
              </CardDescription>
              <div className="mt-4">
                <Button variant="outline" size="sm" className="text-green-600 border-green-300 hover:bg-green-50">
                  Librarian Login →
                </Button>
              </div>
            </CardHeader>
          </Card>

          <Card
            className="text-center hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105 hover:border-purple-300"
            onClick={() => {
              setLoginForm({...loginForm, role: 'admin'});
              setIsLoginOpen(true);
            }}
          >
            <CardHeader>
              <div className="mx-auto h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center mb-4 group-hover:bg-purple-200 transition-colors">
                <Shield className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle className="text-purple-700">For Administrators</CardTitle>
              <CardDescription>
                Oversee library operations, manage user accounts, and generate comprehensive reports and analytics.
              </CardDescription>
              <div className="mt-4">
                <Button variant="outline" size="sm" className="text-purple-600 border-purple-300 hover:bg-purple-50">
                  Admin Login →
                </Button>
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* Library Information */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Library Hours
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Monday - Friday:</span>
                  <span>8:00 AM - 10:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Saturday:</span>
                  <span>9:00 AM - 8:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Sunday:</span>
                  <span>12:00 PM - 8:00 PM</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>123 College Avenue, Springfield, ST 12345</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>(555) 123-4567</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>library@springfieldcollege.edu</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">{bookStats.totalCopies}+</div>
            <div className="text-sm text-muted-foreground">Books Available</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">2,500+</div>
            <div className="text-sm text-muted-foreground">Active Students</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">24/7</div>
            <div className="text-sm text-muted-foreground">Online Access</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">150+</div>
            <div className="text-sm text-muted-foreground">Study Spaces</div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/50 dark:bg-gray-900/50 mt-16">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center text-muted-foreground">
            <p>&copy; 2025 Springfield College Library. All rights reserved.</p>
            <p className="text-sm mt-2">Empowering education through accessible knowledge resources.</p>
          </div>
        </div>
      </footer>
    </div>
  );

  const renderBrowseBooks = () => (
    <div className="min-h-screen bg-background">
      {renderHeader()}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Browse Books</h2>
          <p className="text-muted-foreground">Discover and borrow books from our collection</p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search books by title, author, or ISBN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedGenre} onValueChange={setSelectedGenre}>
            <SelectTrigger className="w-full lg:w-[180px]">
              <SelectValue placeholder="All Genres" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Genres</SelectItem>
              {genres.map(genre => (
                <SelectItem key={genre} value={genre}>{genre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBooks.map((book) => (
            <Card key={book.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2">{book.title}</CardTitle>
                    <CardDescription>{book.author}</CardDescription>
                  </div>
                  <Badge variant={book.availableCopies > 0 ? "default" : "secondary"}>
                    {book.availableCopies > 0 ? "Available" : "Borrowed"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium">Genre:</span> {book.genre}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium">Published:</span> {book.publishedYear}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium">Copies:</span> {book.availableCopies}/{book.totalCopies} available
                  </p>
                  <p className="text-sm text-muted-foreground line-clamp-3">{book.description}</p>
                </div>
                <div className="mt-4">
                  <Button
                    size="sm"
                    disabled={book.availableCopies === 0}
                    onClick={() => {
                      setSelectedBook(book);
                      setIsBorrowBookOpen(true);
                    }}
                    className="w-full"
                  >
                    {book.availableCopies > 0 ? 'Borrow Book' : 'Unavailable'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Borrow Book Dialog */}
        <Dialog open={isBorrowBookOpen} onOpenChange={setIsBorrowBookOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Borrow Book</DialogTitle>
              <DialogDescription>
                {selectedBook && `You are about to borrow "${selectedBook.title}"`}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleBorrowBook} className="space-y-4">
              <div className="space-y-2">
                <p><strong>Book:</strong> {selectedBook?.title}</p>
                <p><strong>Author:</strong> {selectedBook?.author}</p>
                <p><strong>Due Date:</strong> {new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}</p>
              </div>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsBorrowBookOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Confirm Borrow</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );

  const renderMyBorrowings = () => (
    <div className="min-h-screen bg-background">
      {renderHeader()}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">My Borrowings</h2>
          <p className="text-muted-foreground">Track your current and past book borrowings</p>
        </div>

        <Tabs defaultValue="active" className="space-y-6">
          <TabsList>
            <TabsTrigger value="active">Active ({userBorrowings.filter(b => b.status === 'active' || b.status === 'overdue').length})</TabsTrigger>
            <TabsTrigger value="history">History ({userBorrowings.filter(b => b.status === 'returned').length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            <div className="space-y-4">
              {userBorrowings.filter(b => b.status === 'active' || b.status === 'overdue').map(borrowing => {
                const book = books.find(b => b.id === borrowing.bookId);
                return (
                  <Card key={borrowing.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <h4 className="font-medium">{book?.title}</h4>
                          <p className="text-sm text-muted-foreground">by {book?.author}</p>
                          <p className="text-sm text-muted-foreground">
                            Borrowed: {new Date(borrowing.borrowDate).toLocaleDateString()} |
                            Due: {new Date(borrowing.dueDate).toLocaleDateString()}
                          </p>
                          {borrowing.fine && (
                            <p className="text-sm text-red-600">Fine: ${borrowing.fine.toFixed(2)}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={borrowing.status === 'overdue' ? 'destructive' : 'default'}>
                            {borrowing.status}
                          </Badge>
                          <Button size="sm" onClick={() => handleReturnBook(borrowing.id)}>
                            Return Book
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              {userBorrowings.filter(b => b.status === 'active' || b.status === 'overdue').length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground">No active borrowings</h3>
                    <p className="text-sm text-muted-foreground">Browse books to start borrowing</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="history">
            <div className="space-y-4">
              {userBorrowings.filter(b => b.status === 'returned').map(borrowing => {
                const book = books.find(b => b.id === borrowing.bookId);
                return (
                  <Card key={borrowing.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <h4 className="font-medium">{book?.title}</h4>
                          <p className="text-sm text-muted-foreground">by {book?.author}</p>
                          <p className="text-sm text-muted-foreground">
                            Borrowed: {new Date(borrowing.borrowDate).toLocaleDateString()} |
                            Returned: {borrowing.returnDate && new Date(borrowing.returnDate).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant="outline">Returned</Badge>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );

  const renderAcademicResources = () => (
    <div className="min-h-screen bg-background">
      {renderHeader()}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Academic Resources</h2>
          <p className="text-muted-foreground">Access digital resources and study materials</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Digital Library
              </CardTitle>
              <CardDescription>Access eBooks, journals, and digital collections</CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Study Guides
              </CardTitle>
              <CardDescription>Course materials and study resources</CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Research Tools
              </CardTitle>
              <CardDescription>Citation tools and research databases</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </main>
    </div>
  );

  const renderManageBooks = () => (
    <div className="min-h-screen bg-background">
      {renderHeader()}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">Manage Books</h2>
            <p className="text-muted-foreground">Add, edit, and organize the book collection</p>
          </div>
          <Dialog open={isAddBookOpen} onOpenChange={setIsAddBookOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Book
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Book</DialogTitle>
                <DialogDescription>Enter book details to add to the collection</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddBook} className="grid grid-cols-2 gap-4 py-4">
                <div className="col-span-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" required />
                </div>
                <div>
                  <Label htmlFor="author">Author</Label>
                  <Input id="author" name="author" required />
                </div>
                <div>
                  <Label htmlFor="isbn">ISBN</Label>
                  <Input id="isbn" name="isbn" required />
                </div>
                <div>
                  <Label htmlFor="genre">Genre</Label>
                  <Input id="genre" name="genre" required />
                </div>
                <div>
                  <Label htmlFor="publishedYear">Published Year</Label>
                  <Input id="publishedYear" name="publishedYear" type="number" required />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="totalCopies">Total Copies</Label>
                  <Input id="totalCopies" name="totalCopies" type="number" min="1" required />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" />
                </div>
                <div className="col-span-2 flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setIsAddBookOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Book</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {books.map((book) => (
            <Card key={book.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h4 className="font-medium">{book.title}</h4>
                    <p className="text-sm text-muted-foreground">by {book.author}</p>
                    <p className="text-sm text-muted-foreground">
                      {book.genre} | {book.publishedYear} | ISBN: {book.isbn}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Copies: {book.availableCopies}/{book.totalCopies} available
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={book.availableCopies > 0 ? "default" : "secondary"}>
                      {book.availableCopies > 0 ? "Available" : "All Borrowed"}
                    </Badge>
                    <Button size="sm" variant="outline" onClick={() => setEditingBook(book)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleDeleteBook(book.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Edit Book Dialog */}
        <Dialog open={!!editingBook} onOpenChange={() => setEditingBook(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Book</DialogTitle>
              <DialogDescription>Update book information</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleEditBook} className="grid grid-cols-2 gap-4 py-4">
              <div className="col-span-2">
                <Label htmlFor="edit-title">Title</Label>
                <Input id="edit-title" name="title" defaultValue={editingBook?.title} required />
              </div>
              <div>
                <Label htmlFor="edit-author">Author</Label>
                <Input id="edit-author" name="author" defaultValue={editingBook?.author} required />
              </div>
              <div>
                <Label htmlFor="edit-isbn">ISBN</Label>
                <Input id="edit-isbn" name="isbn" defaultValue={editingBook?.isbn} required />
              </div>
              <div>
                <Label htmlFor="edit-genre">Genre</Label>
                <Input id="edit-genre" name="genre" defaultValue={editingBook?.genre} required />
              </div>
              <div>
                <Label htmlFor="edit-publishedYear">Published Year</Label>
                <Input id="edit-publishedYear" name="publishedYear" type="number" defaultValue={editingBook?.publishedYear} required />
              </div>
              <div className="col-span-2">
                <Label htmlFor="edit-totalCopies">Total Copies</Label>
                <Input id="edit-totalCopies" name="totalCopies" type="number" min="1" defaultValue={editingBook?.totalCopies} required />
              </div>
              <div className="col-span-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea id="edit-description" name="description" defaultValue={editingBook?.description} />
              </div>
              <div className="col-span-2 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setEditingBook(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Book</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );

  const renderProcessBorrowings = () => (
    <div className="min-h-screen bg-background">
      {renderHeader()}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Process Borrowings</h2>
          <p className="text-muted-foreground">Handle book checkouts and returns</p>
        </div>

        <div className="space-y-4">
          {bookStats.activeBorrowingsCount > 0 ? borrowings.filter(b => b.status === 'active').map(borrowing => {
            const book = books.find(b => b.id === borrowing.bookId);
            const user = users.find(u => u.id === borrowing.userId);
            return (
              <Card key={borrowing.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h4 className="font-medium">{book?.title || 'Unknown Book'}</h4>
                      <p className="text-sm text-muted-foreground">
                        Borrowed by: {user?.name || 'Unknown User'} {user?.email ? `(${user.email})` : '(No email)'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        User ID: {borrowing.userId} | Student ID: {user?.studentId || 'N/A'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Borrowed: {new Date(borrowing.borrowDate).toLocaleDateString()} |
                        Due: {new Date(borrowing.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={borrowing.status === 'overdue' ? 'destructive' : 'default'}>
                        {borrowing.status}
                      </Badge>
                      <Button size="sm" onClick={() => handleReturnBook(borrowing.id)}>
                        Process Return
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          }) : (
            <Card>
              <CardContent className="p-12 text-center">
                <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-muted-foreground">No active borrowings</h3>
                <p className="text-sm text-muted-foreground">All books have been returned</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );

  const renderOverdueItems = () => (
    <div className="min-h-screen bg-background">
      {renderHeader()}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Overdue Items</h2>
          <p className="text-muted-foreground">Monitor and manage overdue books</p>
        </div>

        <div className="space-y-4">
          {bookStats.overdueBorrowingsCount > 0 ? borrowings.filter(b => b.status === 'overdue').map(borrowing => {
            const book = books.find(b => b.id === borrowing.bookId);
            const user = users.find(u => u.id === borrowing.userId);
            const daysOverdue = Math.floor((Date.now() - new Date(borrowing.dueDate).getTime()) / (1000 * 60 * 60 * 24));
            return (
              <Card key={borrowing.id} className="border-red-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h4 className="font-medium">{book?.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        Borrowed by: {user?.name} ({user?.email})
                      </p>
                      <p className="text-sm text-red-600">
                        {daysOverdue} days overdue | Fine: ${borrowing.fine?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="destructive">Overdue</Badge>
                      <Button size="sm" onClick={() => handleReturnBook(borrowing.id)}>
                        Process Return
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          }) : (
            <Card>
              <CardContent className="p-12 text-center">
                <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-muted-foreground">No overdue items</h3>
                <p className="text-sm text-muted-foreground">All books are returned on time</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );

  const renderUserManagement = () => (
    <div className="min-h-screen bg-background">
      {renderHeader()}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">User Management</h2>
            <p className="text-muted-foreground">Manage all {users.length} user accounts and permissions</p>
            <div className="flex items-center gap-4 mt-3 text-sm">
              <span className="text-blue-600 font-medium">{users.filter(u => u.role === 'student').length} Students</span>
              <span className="text-green-600 font-medium">{users.filter(u => u.role === 'librarian').length} Librarians</span>
              <span className="text-purple-600 font-medium">{users.filter(u => u.role === 'admin').length} Admins</span>
              <span className="text-gray-600 font-medium">{users.filter(u => u.status === 'active').length} Active</span>
            </div>
            {/* Debug Info */}
            <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200">
              <p className="text-xs text-yellow-800 dark:text-yellow-200">
                Debug: Total users in database: {users.length} |
                Filtered users displayed: {users.filter(user => {
                  const matchesSearch = userSearchQuery === '' ||
                    user.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                    user.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                    (user.studentId && user.studentId.toLowerCase().includes(userSearchQuery.toLowerCase()));
                  return matchesSearch;
                }).length} |
                Search query: "{userSearchQuery}"
              </p>
            </div>
          </div>
          <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>Create a new user account</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddUser} className="space-y-4 py-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" name="name" required />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required />
                </div>
                <div>
                  <Label htmlFor="studentId">Student/Employee ID</Label>
                  <Input id="studentId" name="studentId" />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" name="password" type="password" required />
                </div>
                <div>
                  <Label htmlFor="role">Role</Label>
                  <Select name="role" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="librarian">Librarian</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setIsAddUserOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add User</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filter */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users by name, email, or ID..."
              value={userSearchQuery}
              onChange={(e) => setUserSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* User Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{users.filter(u => u.role === 'student').length}</div>
            <div className="text-sm text-muted-foreground">Students</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{users.filter(u => u.role === 'librarian').length}</div>
            <div className="text-sm text-muted-foreground">Librarians</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{users.filter(u => u.role === 'admin').length}</div>
            <div className="text-sm text-muted-foreground">Admins</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-green-500">{users.filter(u => u.status === 'active').length}</div>
            <div className="text-sm text-muted-foreground">Active Users</div>
          </Card>
        </div>

        <div className="space-y-4">
          {users.filter(user => {
            const matchesSearch = userSearchQuery === '' ||
              user.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
              user.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
              (user.studentId && user.studentId.toLowerCase().includes(userSearchQuery.toLowerCase()));
            return matchesSearch;
          }).map((user) => (
            <Card key={user.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h4 className="font-medium">{user.name}</h4>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <p className="text-sm text-muted-foreground">
                      {user.studentId && `ID: ${user.studentId} | `}
                      Joined: {new Date(user.joinDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={user.role === 'admin' ? 'destructive' : user.role === 'librarian' ? 'secondary' : 'default'}>
                      {user.role}
                    </Badge>
                    <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
                      {user.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );

  const renderLibraryAnalytics = () => (
    <div className="min-h-screen bg-background">
      {renderHeader()}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Library Analytics</h2>
          <p className="text-muted-foreground">View reports and system statistics</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Books</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bookStats.totalBooks}</div>
              <p className="text-xs text-muted-foreground">
                +{Math.floor(bookStats.totalBooks * 0.1)} from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.filter(u => u.status === 'active').length}</div>
              <p className="text-xs text-muted-foreground">
                +{Math.floor(users.length * 0.05)} from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Borrowings</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{borrowings.length}</div>
              <p className="text-xs text-muted-foreground">
                +{Math.floor(borrowings.length * 0.15)} from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">System Health</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">98.5%</div>
              <p className="text-xs text-muted-foreground">
                Uptime this month
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Popular Genres</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {genres.map(genre => {
                  const genreBooks = books.filter(b => b.genre === genre);
                  const percentage = (genreBooks.length / books.length) * 100;
                  return (
                    <div key={genre} className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">{genre}</span>
                        <span className="text-sm text-muted-foreground">{genreBooks.length} books</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-primary h-2 rounded-full" style={{ width: `${percentage}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {borrowings.slice(0, 5).map(borrowing => {
                  const book = books.find(b => b.id === borrowing.bookId);
                  const user = users.find(u => u.id === borrowing.userId);
                  return (
                    <div key={borrowing.id} className="flex items-center gap-3">
                      <div className="h-2 w-2 bg-primary rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{book?.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {borrowing.status === 'returned' ? 'Returned' : 'Borrowed'} by {user?.name}
                        </p>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(borrowing.borrowDate).toLocaleDateString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );

  const renderSystemSettings = () => (
    <div className="min-h-screen bg-background">
      {renderHeader()}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">System Settings</h2>
          <p className="text-muted-foreground">Configure library system preferences</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Library Configuration</CardTitle>
              <CardDescription>Basic library settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Default Loan Period (days)</Label>
                <Input type="number" defaultValue="14" />
              </div>
              <div>
                <Label>Maximum Renewals</Label>
                <Input type="number" defaultValue="2" />
              </div>
              <div>
                <Label>Fine Rate (per day)</Label>
                <Input type="number" step="0.01" defaultValue="0.50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Email Notifications</CardTitle>
              <CardDescription>Configure email settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Overdue Notifications</Label>
                <input type="checkbox" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label>Due Date Reminders</Label>
                <input type="checkbox" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label>New Book Alerts</Label>
                <input type="checkbox" />
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );

  const renderCurrentView = () => {
    switch (currentView) {
      case 'welcome':
        return renderWelcomePage();
      case 'dashboard':
        return renderDashboard();
      case 'browse-books':
        return renderBrowseBooks();
      case 'my-borrowings':
        return renderMyBorrowings();
      case 'academic-resources':
        return renderAcademicResources();
      case 'manage-books':
        return renderManageBooks();
      case 'process-borrowings':
        return renderProcessBorrowings();
      case 'overdue-items':
        return renderOverdueItems();
      case 'user-management':
        return renderUserManagement();
      case 'library-analytics':
        return renderLibraryAnalytics();
      case 'system-settings':
        return renderSystemSettings();
      default:
        return renderWelcomePage();
    }
  };

  const renderHelpOverlay = () => {
    if (!showHelp) return null;

    const isAdmin = currentUser?.role === 'admin';

    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowHelp(false)}>
        <div className={`bg-white dark:bg-gray-800 rounded-lg ${isAdmin ? 'max-w-4xl' : 'max-w-md'} w-full p-6 max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Settings className="h-5 w-5" />
            {isAdmin ? 'Complete Gesture & Shortcut Reference' : 'Keyboard Shortcuts & Gestures'}
          </h3>

          {isAdmin ? (
            <div className="space-y-6 text-sm">
              {/* Keyboard Shortcuts Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium mb-3 text-blue-600">Navigation Shortcuts</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Go Back</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Alt + ←</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Go Forward</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Alt + →</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Dashboard</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl + H</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Return to Dashboard</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Esc</kbd>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3 text-green-600">Quick Actions</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Browse Books</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl + B</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Manage Books</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl + M</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>User Management</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl + U</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Analytics</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl + A</kbd>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3 text-purple-600">System Controls</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Toggle Theme</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl + T</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Help</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">F1 or ?</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Search Focus</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl + K</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Refresh Data</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">F5</kbd>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trackpad Gestures Section */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3 text-orange-600">Trackpad & Touch Gestures</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-medium mb-2">Two-Finger Gestures</h5>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Navigate Back</span>
                        <span className="text-xs text-muted-foreground">Swipe Left</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Scroll Vertically</span>
                        <span className="text-xs text-muted-foreground">Up/Down</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Scroll Horizontally</span>
                        <span className="text-xs text-muted-foreground">Left/Right</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium mb-2">Touch Gestures</h5>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Navigate Back</span>
                        <span className="text-xs text-muted-foreground">Two-finger swipe right</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Pull to Refresh</span>
                        <span className="text-xs text-muted-foreground">Swipe down at top</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Long Press Actions</span>
                        <span className="text-xs text-muted-foreground">Hold for context menu</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Browser Gestures Section */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3 text-red-600">Browser Native Gestures</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-medium mb-2">Standard Browser</h5>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Back/Forward</span>
                        <span className="text-xs text-muted-foreground">Mouse side buttons</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Zoom In/Out</span>
                        <span className="text-xs text-muted-foreground">Ctrl + Mouse wheel</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Page Refresh</span>
                        <span className="text-xs text-muted-foreground">Ctrl + R / F5</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium mb-2">Advanced Navigation</h5>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>History Navigation</span>
                        <span className="text-xs text-muted-foreground">Alt + Left/Right</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tab Navigation</span>
                        <span className="text-xs text-muted-foreground">Ctrl + Tab</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Developer Tools</span>
                        <span className="text-xs text-muted-foreground">F12</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* System Integration */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3 text-indigo-600">System Integration</h4>
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>• All gestures respect system preferences and accessibility settings</p>
                  <p>• Trackpad sensitivity adapts to macOS/Windows system settings</p>
                  <p>• Touch gestures work on convertible laptops and touch screens</p>
                  <p>• Screen reader compatible with ARIA labels and focus management</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Navigation</h4>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>Go Back</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Alt + ←</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Dashboard</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl + H</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Escape</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Esc</kbd>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Quick Actions</h4>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>Browse Books</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl + B</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Manage Books</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl + M</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span>Help</span>
                      <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">F1 or ?</kbd>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t">
                <h4 className="font-medium mb-2">Trackpad Gestures</h4>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Go Back</span>
                    <span className="text-xs text-muted-foreground">Two-finger swipe left</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Touch Go Back</span>
                    <span className="text-xs text-muted-foreground">Two-finger swipe right</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => setShowHelp(false)}
            className="mt-4 w-full px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {renderCurrentView()}
      {renderHelpOverlay()}
    </>
  );
}
