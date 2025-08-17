package com.libraryflow.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

/**
 * Borrowing entity representing book borrowing transactions
 */
@Entity
@Table(name = "borrowings")
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = false)
public class Borrowing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @NotNull
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    @NotNull
    private Book book;

    @NotNull
    @Column(name = "borrow_date")
    private LocalDate borrowDate;

    @NotNull
    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "return_date")
    private LocalDate returnDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private BorrowingStatus status = BorrowingStatus.ACTIVE;

    @Column(name = "renewal_count")
    private Integer renewalCount = 0;

    @Column(name = "fine_amount")
    private Double fineAmount = 0.0;

    @Column(name = "notes")
    private String notes;

    @Column(name = "approved_by")
    private Long approvedBy; // ID of librarian who approved

    @Column(name = "returned_to")
    private Long returnedTo; // ID of librarian who processed return

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Constructors
    public Borrowing(User user, Book book, LocalDate borrowDate, LocalDate dueDate) {
        this.user = user;
        this.book = book;
        this.borrowDate = borrowDate;
        this.dueDate = dueDate;
        this.status = BorrowingStatus.ACTIVE;
    }

    // Utility methods
    public boolean isActive() {
        return status == BorrowingStatus.ACTIVE;
    }

    public boolean isOverdue() {
        return isActive() && LocalDate.now().isAfter(dueDate);
    }

    public boolean isReturned() {
        return status == BorrowingStatus.RETURNED;
    }

    public long getDaysOverdue() {
        if (!isOverdue()) {
            return 0;
        }
        return ChronoUnit.DAYS.between(dueDate, LocalDate.now());
    }

    public long getDaysBorrowed() {
        LocalDate endDate = returnDate != null ? returnDate : LocalDate.now();
        return ChronoUnit.DAYS.between(borrowDate, endDate);
    }

    public long getDaysUntilDue() {
        if (!isActive()) {
            return 0;
        }
        return ChronoUnit.DAYS.between(LocalDate.now(), dueDate);
    }

    public boolean isDueSoon(int days) {
        return isActive() && getDaysUntilDue() <= days && getDaysUntilDue() >= 0;
    }

    public boolean canBeRenewed() {
        return isActive() && renewalCount < 3 && !isOverdue();
    }

    public void renewBook(int extensionDays) {
        if (canBeRenewed()) {
            this.dueDate = this.dueDate.plusDays(extensionDays);
            this.renewalCount++;
        }
    }

    public void returnBook() {
        this.returnDate = LocalDate.now();
        this.status = BorrowingStatus.RETURNED;
    }

    public void markAsLost() {
        this.status = BorrowingStatus.LOST;
        this.returnDate = LocalDate.now();
    }

    public double calculateFine(double dailyFineRate) {
        if (!isOverdue()) {
            return 0.0;
        }
        return getDaysOverdue() * dailyFineRate;
    }

    public void updateFine(double dailyFineRate) {
        this.fineAmount = calculateFine(dailyFineRate);
    }

    public String getBorrowingPeriod() {
        LocalDate endDate = returnDate != null ? returnDate : LocalDate.now();
        long days = ChronoUnit.DAYS.between(borrowDate, endDate);
        return days + " days";
    }

    public String getStatusDisplay() {
        if (isOverdue()) {
            return "Overdue (" + getDaysOverdue() + " days)";
        }
        return status.getDisplayName();
    }
}
