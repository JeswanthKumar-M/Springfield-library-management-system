// Validation Functions for LibraryFlow

const validation = {
    // Email validation
    email: (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) return { valid: false, message: 'Email is required' };
        if (!emailRegex.test(email)) return { valid: false, message: 'Please enter a valid email address' };
        return { valid: true };
    },

    // Password validation
    password: (password) => {
        if (!password) return { valid: false, message: 'Password is required' };
        if (password.length < 8) return { valid: false, message: 'Password must be at least 8 characters long' };
        if (!/[A-Z]/.test(password)) return { valid: false, message: 'Password must contain at least one uppercase letter' };
        if (!/[a-z]/.test(password)) return { valid: false, message: 'Password must contain at least one lowercase letter' };
        if (!/\d/.test(password)) return { valid: false, message: 'Password must contain at least one number' };
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return { valid: false, message: 'Password must contain at least one special character' };
        return { valid: true };
    },

    // Confirm password validation
    confirmPassword: (password, confirmPassword) => {
        if (!confirmPassword) return { valid: false, message: 'Please confirm your password' };
        if (password !== confirmPassword) return { valid: false, message: 'Passwords do not match' };
        return { valid: true };
    },

    // Name validation
    name: (name, fieldName = 'Name') => {
        if (!name) return { valid: false, message: `${fieldName} is required` };
        if (name.length < 2) return { valid: false, message: `${fieldName} must be at least 2 characters long` };
        if (name.length > 50) return { valid: false, message: `${fieldName} must be less than 50 characters` };
        if (!/^[a-zA-Z\s'-]+$/.test(name)) return { valid: false, message: `${fieldName} can only contain letters, spaces, hyphens, and apostrophes` };
        return { valid: true };
    },

    // Student/Employee ID validation
    studentId: (id) => {
        if (!id) return { valid: false, message: 'Student/Employee ID is required' };
        if (id.length < 3) return { valid: false, message: 'ID must be at least 3 characters long' };
        if (id.length > 20) return { valid: false, message: 'ID must be less than 20 characters' };
        if (!/^[a-zA-Z0-9-_]+$/.test(id)) return { valid: false, message: 'ID can only contain letters, numbers, hyphens, and underscores' };
        return { valid: true };
    },

    // Role validation
    role: (role) => {
        const validRoles = ['STUDENT', 'LIBRARIAN', 'ADMIN'];
        if (!role) return { valid: false, message: 'Please select a role' };
        if (!validRoles.includes(role)) return { valid: false, message: 'Please select a valid role' };
        return { valid: true };
    },

    // ISBN validation
    isbn: (isbn) => {
        if (!isbn) return { valid: false, message: 'ISBN is required' };
        
        // Remove hyphens and spaces
        const cleanISBN = isbn.replace(/[-\s]/g, '');
        
        // Check for ISBN-10 or ISBN-13
        if (cleanISBN.length === 10) {
            return validation.isbn10(cleanISBN);
        } else if (cleanISBN.length === 13) {
            return validation.isbn13(cleanISBN);
        } else {
            return { valid: false, message: 'ISBN must be 10 or 13 digits long' };
        }
    },

    // ISBN-10 validation
    isbn10: (isbn) => {
        if (!/^\d{9}[\dX]$/.test(isbn)) {
            return { valid: false, message: 'ISBN-10 must be 9 digits followed by a digit or X' };
        }
        
        let sum = 0;
        for (let i = 0; i < 9; i++) {
            sum += parseInt(isbn[i]) * (10 - i);
        }
        
        const checkDigit = isbn[9] === 'X' ? 10 : parseInt(isbn[9]);
        if ((sum + checkDigit) % 11 !== 0) {
            return { valid: false, message: 'Invalid ISBN-10 checksum' };
        }
        
        return { valid: true };
    },

    // ISBN-13 validation
    isbn13: (isbn) => {
        if (!/^\d{13}$/.test(isbn)) {
            return { valid: false, message: 'ISBN-13 must be 13 digits' };
        }
        
        let sum = 0;
        for (let i = 0; i < 12; i++) {
            sum += parseInt(isbn[i]) * (i % 2 === 0 ? 1 : 3);
        }
        
        const checkDigit = (10 - (sum % 10)) % 10;
        if (checkDigit !== parseInt(isbn[12])) {
            return { valid: false, message: 'Invalid ISBN-13 checksum' };
        }
        
        return { valid: true };
    },

    // Book title validation
    bookTitle: (title) => {
        if (!title) return { valid: false, message: 'Book title is required' };
        if (title.length < 1) return { valid: false, message: 'Book title cannot be empty' };
        if (title.length > 200) return { valid: false, message: 'Book title must be less than 200 characters' };
        return { valid: true };
    },

    // Author validation
    author: (author) => {
        if (!author) return { valid: false, message: 'Author name is required' };
        if (author.length < 2) return { valid: false, message: 'Author name must be at least 2 characters long' };
        if (author.length > 100) return { valid: false, message: 'Author name must be less than 100 characters' };
        if (!/^[a-zA-Z\s.,'-]+$/.test(author)) return { valid: false, message: 'Author name contains invalid characters' };
        return { valid: true };
    },

    // Genre validation
    genre: (genre) => {
        if (!genre) return { valid: false, message: 'Genre is required' };
        if (genre.length < 2) return { valid: false, message: 'Genre must be at least 2 characters long' };
        if (genre.length > 50) return { valid: false, message: 'Genre must be less than 50 characters' };
        return { valid: true };
    },

    // Publication year validation
    publicationYear: (year) => {
        if (!year) return { valid: false, message: 'Publication year is required' };
        
        const yearNum = parseInt(year);
        const currentYear = new Date().getFullYear();
        
        if (isNaN(yearNum)) return { valid: false, message: 'Publication year must be a number' };
        if (yearNum < 1000) return { valid: false, message: 'Publication year must be a valid 4-digit year' };
        if (yearNum > currentYear + 1) return { valid: false, message: 'Publication year cannot be in the future' };
        
        return { valid: true };
    },

    // Number of copies validation
    copies: (copies) => {
        if (!copies) return { valid: false, message: 'Number of copies is required' };
        
        const copiesNum = parseInt(copies);
        
        if (isNaN(copiesNum)) return { valid: false, message: 'Number of copies must be a number' };
        if (copiesNum < 1) return { valid: false, message: 'Number of copies must be at least 1' };
        if (copiesNum > 1000) return { valid: false, message: 'Number of copies cannot exceed 1000' };
        
        return { valid: true };
    },

    // Description validation
    description: (description) => {
        if (description && description.length > 1000) {
            return { valid: false, message: 'Description must be less than 1000 characters' };
        }
        return { valid: true };
    },

    // Date validation
    date: (date, fieldName = 'Date') => {
        if (!date) return { valid: false, message: `${fieldName} is required` };
        
        const dateObj = new Date(date);
        if (isNaN(dateObj.getTime())) return { valid: false, message: `Please enter a valid ${fieldName.toLowerCase()}` };
        
        return { valid: true };
    },

    // Due date validation (must be in the future)
    dueDate: (date) => {
        const result = validation.date(date, 'Due date');
        if (!result.valid) return result;
        
        const dateObj = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (dateObj <= today) {
            return { valid: false, message: 'Due date must be in the future' };
        }
        
        return { valid: true };
    },

    // Phone number validation
    phone: (phone) => {
        if (!phone) return { valid: false, message: 'Phone number is required' };
        
        // Remove all non-digit characters
        const cleanPhone = phone.replace(/\D/g, '');
        
        if (cleanPhone.length < 10) return { valid: false, message: 'Phone number must be at least 10 digits' };
        if (cleanPhone.length > 15) return { valid: false, message: 'Phone number must be less than 15 digits' };
        
        return { valid: true };
    },

    // Required field validation
    required: (value, fieldName = 'Field') => {
        if (!value || (typeof value === 'string' && value.trim() === '')) {
            return { valid: false, message: `${fieldName} is required` };
        }
        return { valid: true };
    },

    // Terms and conditions validation
    terms: (accepted) => {
        if (!accepted) return { valid: false, message: 'You must accept the terms and conditions' };
        return { valid: true };
    }
};

// Form validation function
const validateForm = (formData, rules) => {
    const errors = {};
    let isValid = true;

    for (const [field, rule] of Object.entries(rules)) {
        const value = formData[field];
        const result = rule(value);
        
        if (!result.valid) {
            errors[field] = result.message;
            isValid = false;
        }
    }

    return { isValid, errors };
};

// Real-time validation setup
const setupRealTimeValidation = (form, rules) => {
    for (const [fieldName, rule] of Object.entries(rules)) {
        const field = form.querySelector(`[name="${fieldName}"]`);
        if (!field) continue;

        field.addEventListener('blur', () => {
            const result = rule(field.value);
            if (result.valid) {
                utils.setFieldSuccess(fieldName);
            } else {
                utils.setFieldError(fieldName, result.message);
            }
        });

        field.addEventListener('input', () => {
            if (field.classList.contains('error')) {
                const result = rule(field.value);
                if (result.valid) {
                    utils.setFieldSuccess(fieldName);
                }
            }
        });
    }
};

// Password strength validation setup
const setupPasswordValidation = (passwordFieldId, confirmPasswordFieldId = null) => {
    const passwordField = document.getElementById(passwordFieldId);
    const strengthBar = passwordField?.parentElement?.parentElement?.querySelector('.strength-bar');
    const strengthText = passwordField?.parentElement?.parentElement?.querySelector('.strength-text');
    
    if (passwordField && strengthBar && strengthText) {
        passwordField.addEventListener('input', () => {
            utils.updatePasswordStrength(passwordField, strengthBar, strengthText);
        });
    }

    // Setup confirm password validation
    if (confirmPasswordFieldId) {
        const confirmField = document.getElementById(confirmPasswordFieldId);
        if (confirmField) {
            confirmField.addEventListener('input', () => {
                const password = passwordField.value;
                const confirmPassword = confirmField.value;
                
                if (confirmPassword) {
                    const result = validation.confirmPassword(password, confirmPassword);
                    if (result.valid) {
                        utils.setFieldSuccess(confirmField.name);
                    } else {
                        utils.setFieldError(confirmField.name, result.message);
                    }
                }
            });
        }
    }
};

// Login form validation rules
const loginValidationRules = {
    email: validation.email,
    password: (password) => {
        if (!password) return { valid: false, message: 'Password is required' };
        return { valid: true };
    },
    role: validation.role
};

// Registration form validation rules
const registrationValidationRules = {
    firstName: (name) => validation.name(name, 'First name'),
    lastName: (name) => validation.name(name, 'Last name'),
    email: validation.email,
    studentId: validation.studentId,
    password: validation.password,
    confirmPassword: (value, formData) => validation.confirmPassword(formData.password, value),
    role: validation.role,
    terms: validation.terms
};

// Book form validation rules
const bookValidationRules = {
    title: validation.bookTitle,
    author: validation.author,
    isbn: validation.isbn,
    genre: validation.genre,
    publicationYear: validation.publicationYear,
    totalCopies: validation.copies,
    description: validation.description
};

// Borrow form validation rules
const borrowValidationRules = {
    borrowerName: (name) => validation.name(name, 'Borrower name'),
    borrowerEmail: validation.email,
    dueDate: validation.dueDate
};

// Export validation functions
window.validation = {
    ...validation,
    validateForm,
    setupRealTimeValidation,
    setupPasswordValidation,
    loginValidationRules,
    registrationValidationRules,
    bookValidationRules,
    borrowValidationRules
};
