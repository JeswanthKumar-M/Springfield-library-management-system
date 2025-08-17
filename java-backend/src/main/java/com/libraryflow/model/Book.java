package com.libraryflow.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Book entity representing books in the library
 */
@Entity
@Table(name = "books", uniqueConstraints = {
    @UniqueConstraint(columnNames = "isbn")
})
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = false)
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 255)
    @Column(name = "title")
    private String title;

    @NotBlank
    @Size(max = 255)
    @Column(name = "author")
    private String author;

    @NotBlank
    @Size(max = 20)
    @Column(name = "isbn")
    private String isbn;

    @NotBlank
    @Size(max = 100)
    @Column(name = "genre")
    private String genre;

    @NotNull
    @Min(1000)
    @Column(name = "publication_year")
    private Integer publicationYear;

    @NotNull
    @Min(1)
    @Column(name = "total_copies")
    private Integer totalCopies;

    @NotNull
    @Min(0)
    @Column(name = "available_copies")
    private Integer availableCopies;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "cover_url")
    private String coverUrl;

    @Column(name = "publisher")
    private String publisher;

    @Column(name = "language")
    private String language = "English";

    @Column(name = "pages")
    private Integer pages;

    @Column(name = "location")
    private String location; // Physical location in library

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private BookStatus status = BookStatus.AVAILABLE;

    @OneToMany(mappedBy = "book", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Borrowing> borrowings;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Constructors
    public Book(String title, String author, String isbn, String genre, 
                Integer publicationYear, Integer totalCopies) {
        this.title = title;
        this.author = author;
        this.isbn = isbn;
        this.genre = genre;
        this.publicationYear = publicationYear;
        this.totalCopies = totalCopies;
        this.availableCopies = totalCopies;
    }

    // Utility methods
    public boolean isAvailable() {
        return availableCopies > 0 && status == BookStatus.AVAILABLE;
    }

    public boolean hasAvailableCopies() {
        return availableCopies > 0;
    }

    public int getBorrowedCopies() {
        return totalCopies - availableCopies;
    }

    public double getAvailabilityPercentage() {
        if (totalCopies == 0) return 0.0;
        return (double) availableCopies / totalCopies * 100;
    }

    public boolean borrowCopy() {
        if (availableCopies > 0) {
            availableCopies--;
            return true;
        }
        return false;
    }

    public boolean returnCopy() {
        if (availableCopies < totalCopies) {
            availableCopies++;
            return true;
        }
        return false;
    }

    public void updateTotalCopies(int newTotal) {
        int difference = newTotal - this.totalCopies;
        this.totalCopies = newTotal;
        this.availableCopies = Math.max(0, this.availableCopies + difference);
    }

    public String getFullTitle() {
        return title + " by " + author;
    }

    public boolean matchesSearch(String query) {
        if (query == null || query.trim().isEmpty()) {
            return true;
        }
        
        String lowerQuery = query.toLowerCase();
        return title.toLowerCase().contains(lowerQuery) ||
               author.toLowerCase().contains(lowerQuery) ||
               isbn.toLowerCase().contains(lowerQuery) ||
               genre.toLowerCase().contains(lowerQuery) ||
               (description != null && description.toLowerCase().contains(lowerQuery));
    }
}
