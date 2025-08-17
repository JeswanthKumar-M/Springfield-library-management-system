package com.libraryflow.model;

/**
 * User roles enum for LibraryFlow system
 */
public enum Role {
    STUDENT("Student"),
    LIBRARIAN("Librarian"), 
    ADMIN("Administrator");

    private final String displayName;

    Role(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    /**
     * Check if this role has higher or equal authority than the given role
     */
    public boolean hasAuthority(Role role) {
        return this.ordinal() >= role.ordinal();
    }

    /**
     * Get role by name (case insensitive)
     */
    public static Role fromString(String roleName) {
        if (roleName == null) {
            return STUDENT; // Default role
        }
        
        try {
            return Role.valueOf(roleName.toUpperCase());
        } catch (IllegalArgumentException e) {
            return STUDENT; // Default role if invalid
        }
    }

    /**
     * Check if the role name is valid
     */
    public static boolean isValid(String roleName) {
        if (roleName == null) {
            return false;
        }
        
        try {
            Role.valueOf(roleName.toUpperCase());
            return true;
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}
