package librarymanagement.model;

import java.time.LocalDate;
import java.util.Objects;

/** Who borrowed which book, on which day, and when it is due back. Leave this file as it is. */
public record Loan(String bookId, String memberId, LocalDate borrowedOn, LocalDate dueOn) {
    public Loan {
        Objects.requireNonNull(bookId, "bookId");
        Objects.requireNonNull(memberId, "memberId");
        Objects.requireNonNull(borrowedOn, "borrowedOn");
        Objects.requireNonNull(dueOn, "dueOn");
        if (dueOn.isBefore(borrowedOn)) {
            throw new IllegalArgumentException("A loan cannot be due before it starts");
        }
    }
}
