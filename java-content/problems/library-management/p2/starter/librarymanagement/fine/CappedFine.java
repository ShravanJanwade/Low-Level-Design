package librarymanagement.fine;

import java.time.LocalDate;
import librarymanagement.model.Loan;

/** Part 2: wraps another fine policy and never charges more than a cap. */
public final class CappedFine implements FinePolicy {

    public CappedFine(FinePolicy policy, long maxCents) {
        throw new UnsupportedOperationException("Part 2: keep the wrapped policy and the cap; refuse a negative cap");
    }

    @Override
    public long fineCents(Loan loan, LocalDate returnedOn) {
        throw new UnsupportedOperationException("Part 2: ask the wrapped policy, then stop at the cap");
    }
}
