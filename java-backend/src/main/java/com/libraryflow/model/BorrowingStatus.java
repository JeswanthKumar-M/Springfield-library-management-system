package com.libraryflow.model;

/**
 * Borrowing status enum for tracking borrowing states
 */
public enum BorrowingStatus {
    PENDING("Pending Approval"),
    ACTIVE("Active"),
    RETURNED("Returned"),
    OVERDUE("Overdue"),
    LOST("Lost"),
    DAMAGED("Damaged"),
    CANCELLED("Cancelled");

    private final String displayName;

    BorrowingStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    /**
     * Check if borrowing is in a final state
     */
    public boolean isFinalState() {
        return this == RETURNED || this == LOST || this == CANCELLED;
    }

    /**
     * Check if borrowing is active (book is with user)
     */
    public boolean isActive() {
        return this == ACTIVE || this == OVERDUE;
    }

    /**
     * Check if borrowing requires attention
     */
    public boolean requiresAttention() {
        return this == PENDING || this == OVERDUE || this == LOST || this == DAMAGED;
    }

    /**
     * Get status by name (case insensitive)
     */
    public static BorrowingStatus fromString(String statusName) {
        if (statusName == null) {
            return ACTIVE; // Default status
        }
        
        try {
            return BorrowingStatus.valueOf(statusName.toUpperCase());
        } catch (IllegalArgumentException e) {
            return ACTIVE; // Default status if invalid
        }
    }

    /**
     * Get next possible statuses from current status
     */
    public BorrowingStatus[] getNextPossibleStatuses() {
        switch (this) {
            case PENDING:
                return new BorrowingStatus[]{ACTIVE, CANCELLED};
            case ACTIVE:
                return new BorrowingStatus[]{RETURNED, LOST, DAMAGED, OVERDUE};
            case OVERDUE:
                return new BorrowingStatus[]{RETURNED, LOST, DAMAGED};
            case DAMAGED:
                return new BorrowingStatus[]{RETURNED, LOST};
            default:
                return new BorrowingStatus[0]; // Final states have no transitions
        }
    }
}
