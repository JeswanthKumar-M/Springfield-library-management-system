package com.libraryflow.model;

/**
 * Book status enum for book management
 */
public enum BookStatus {
    AVAILABLE("Available"),
    MAINTENANCE("Under Maintenance"),
    LOST("Lost"),
    DAMAGED("Damaged"),
    WITHDRAWN("Withdrawn"),
    RESERVED("Reserved");

    private final String displayName;

    BookStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    /**
     * Check if book can be borrowed in this status
     */
    public boolean canBeBorrowed() {
        return this == AVAILABLE;
    }

    /**
     * Check if book is physically available in library
     */
    public boolean isPhysicallyAvailable() {
        return this == AVAILABLE || this == RESERVED;
    }

    /**
     * Get status by name (case insensitive)
     */
    public static BookStatus fromString(String statusName) {
        if (statusName == null) {
            return AVAILABLE; // Default status
        }
        
        try {
            return BookStatus.valueOf(statusName.toUpperCase());
        } catch (IllegalArgumentException e) {
            return AVAILABLE; // Default status if invalid
        }
    }
}
