package librarymanagement.fine;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Objects;
import librarymanagement.model.Loan;

/** Charges a fixed number of cents for every day a book is late. */
public final class PerDayFine implements FinePolicy {
    private final long centsPerDay;

    public PerDayFine(long centsPerDay) {
        if (centsPerDay < 0) {
            throw new IllegalArgumentException("A daily fine cannot be negative, got " + centsPerDay);
        }
        this.centsPerDay = centsPerDay;
    }

    @Override
    public long fineCents(Loan loan, LocalDate returnedOn) {
        Objects.requireNonNull(loan, "loan");
        Objects.requireNonNull(returnedOn, "returnedOn");
        long daysLate = ChronoUnit.DAYS.between(loan.dueOn(), returnedOn);
        return Math.max(0, daysLate) * centsPerDay;
    }
}
