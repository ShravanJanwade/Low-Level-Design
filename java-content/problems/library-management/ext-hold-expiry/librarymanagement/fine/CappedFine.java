package librarymanagement.fine;

import java.time.LocalDate;
import java.util.Objects;
import librarymanagement.model.Loan;

/** Wraps another fine policy and never charges more than a cap, so a book lost for months costs at most the cap. */
public final class CappedFine implements FinePolicy {
    private final FinePolicy policy;
    private final long maxCents;

    public CappedFine(FinePolicy policy, long maxCents) {
        this.policy = Objects.requireNonNull(policy, "policy");
        if (maxCents < 0) {
            throw new IllegalArgumentException("A fine cap cannot be negative, got " + maxCents);
        }
        this.maxCents = maxCents;
    }

    @Override
    public long fineCents(Loan loan, LocalDate returnedOn) {
        return Math.min(maxCents, policy.fineCents(loan, returnedOn));
    }
}
