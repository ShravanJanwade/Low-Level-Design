package librarymanagement.model;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Objects;

/** What a member gets back with a returned book: the loan it closes, the day it came back, and the fine in cents. Leave this file as it is. */
public record ReturnReceipt(Loan loan, LocalDate returnedOn, long fineCents) {
    public ReturnReceipt {
        Objects.requireNonNull(loan, "loan");
        Objects.requireNonNull(returnedOn, "returnedOn");
        if (fineCents < 0) {
            throw new IllegalArgumentException("A fine cannot be negative, got " + fineCents);
        }
    }

    /** How many days after the due date the book came back; 0 when it was on time. */
    public long daysLate() {
        return Math.max(0, ChronoUnit.DAYS.between(loan.dueOn(), returnedOn));
    }
}
