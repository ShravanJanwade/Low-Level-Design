package dailygrind.accounts;

import java.util.Objects;

/**
 * An office's catering account: it orders on credit and pays at the end of the month.
 *
 * <p>Invariant: the company has a name, 0 <= owed <= limit, and a closed account owes nothing.
 */
public final class Account {
    private final String company;
    private long limitCents;
    private long owedCents;
    private boolean closed;

    /** Requires a company name and a credit limit of zero or more. */
    public Account(String company, long limitCents) {
        this.company = Objects.requireNonNull(company, "company");
        if (company.isBlank()) {
            throw new IllegalArgumentException("company must have a name");
        }
        if (limitCents < 0) {
            throw new IllegalArgumentException("limit must not be negative, was " + limitCents);
        }
        this.limitCents = limitCents;
        checkInvariant();
    }

    /** Requires an open account and 0 < cents <= availableCents(). Ensures owed grows by cents. */
    public void charge(long cents) {
        requireOpen();
        requirePositive(cents);
        if (cents > availableCents()) {
            throw new IllegalArgumentException("only " + availableCents() + " cents of credit left");
        }
        owedCents += cents;
        checkInvariant();
    }

    /** Requires an open account and 0 < cents <= owedCents(). Ensures owed shrinks by cents. */
    public void pay(long cents) {
        requireOpen();
        requirePositive(cents);
        if (cents > owedCents) {
            throw new IllegalArgumentException("only " + owedCents + " cents are owed");
        }
        owedCents -= cents;
        checkInvariant();
    }

    /** Requires an open account and a limit no lower than what is owed. */
    public void changeLimit(long newLimitCents) {
        requireOpen();
        if (newLimitCents < owedCents) {
            throw new IllegalArgumentException(
                    "the limit cannot drop below the " + owedCents + " cents owed");
        }
        limitCents = newLimitCents;
        checkInvariant();
    }

    /** Requires an open account that owes nothing. Ensures it is closed for good. */
    public void close() {
        requireOpen();
        if (owedCents > 0) {
            throw new IllegalStateException("pay the " + owedCents + " cents owed before closing");
        }
        closed = true;
        checkInvariant();
    }

    public String company() {
        return company;
    }

    public long limitCents() {
        return limitCents;
    }

    public long owedCents() {
        return owedCents;
    }

    public long availableCents() {
        return limitCents - owedCents;
    }

    public boolean isClosed() {
        return closed;
    }

    private void requireOpen() {
        if (closed) {
            throw new IllegalStateException("this account is closed");
        }
    }

    private static void requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("amounts must be positive, was " + cents);
        }
    }

    /**
     * Throws IllegalStateException unless the invariant holds: the company has a name, the amount
     * owed is between 0 and the limit, and a closed account owes nothing.
     */
    private void checkInvariant() {
        if (company == null || company.isBlank()) {
            throw new IllegalStateException("the account has no company name");
        }
        if (owedCents < 0 || owedCents > limitCents) {
            throw new IllegalStateException("owed " + owedCents + " is outside 0 to " + limitCents);
        }
        if (closed && owedCents != 0) {
            throw new IllegalStateException("a closed account still owes " + owedCents);
        }
    }
}
