package dailygrind.accounts;

import java.util.Objects;

/** An office's catering account: it orders on credit and pays at the end of the month. */
public class Account {
    private final String company;
    private long limitCents;
    private long owedCents;
    private boolean closed;

    public Account(String company, long limitCents) {
        this.company = Objects.requireNonNull(company, "company");
        this.limitCents = limitCents;
    }

    /** Adds a catering order to what the company owes. */
    public void charge(long cents) {
        owedCents += cents;
    }

    /** Records a payment from the company. */
    public void pay(long cents) {
        owedCents -= cents;
    }

    /** Sets a new credit limit. */
    public void changeLimit(long newLimitCents) {
        limitCents = newLimitCents;
    }

    /** Closes the account for good. */
    public void close() {
        closed = true;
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

    /**
     * Throws IllegalStateException unless the invariant holds: the company has a name, the amount
     * owed is between 0 and the limit, and a closed account owes nothing.
     */
    private void checkInvariant() {
        throw new UnsupportedOperationException("Check the three rules of the invariant");
    }
}
