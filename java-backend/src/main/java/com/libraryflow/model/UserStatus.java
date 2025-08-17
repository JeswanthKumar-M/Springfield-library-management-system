package com.libraryflow.model;

/**
 * User status enum for account management
 */
public enum UserStatus {
    ACTIVE("Active"),
    INACTIVE("Inactive"),
    PENDING("Pending Approval"),
    SUSPENDED("Suspended"),
    DELETED("Deleted");

    private final String displayName;

    UserStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    /**
     * Check if user can perform library operations
     */
    public boolean canBorrow() {
        return this == ACTIVE;
    }

    /**
     * Check if user can login
     */
    public boolean canLogin() {
        return this == ACTIVE || this == PENDING;
    }

    /**
     * Get status by name (case insensitive)
     */
    public static UserStatus fromString(String statusName) {
        if (statusName == null) {
            return ACTIVE; // Default status
        }
        
        try {
            return UserStatus.valueOf(statusName.toUpperCase());
        } catch (IllegalArgumentException e) {
            return ACTIVE; // Default status if invalid
        }
    }
}
