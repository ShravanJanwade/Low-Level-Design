package librarymanagement.fine;

import java.time.LocalDate;
import librarymanagement.model.Loan;

/** Part 2: charges a fixed number of cents for every day a book is late. */
public final class PerDayFine implements FinePolicy {

    public PerDayFine(long centsPerDay) {
        throw new UnsupportedOperationException("Part 2: keep the daily rate; refuse a negative one");
    }

    @Override
    public long fineCents(Loan loan, LocalDate returnedOn) {
        throw new UnsupportedOperationException("Part 2: charge the rate for each day after the due date");
    }
}
