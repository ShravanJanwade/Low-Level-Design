package dailygrind.bank;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** The café's bank account. One lock, the account itself, guards the balance and the statement. */
public final class BankAccount {
    private final AuditTrail audit;
    private long balanceCents; // guarded by this
    private final List<String> statement = new ArrayList<>(); // guarded by this

    public BankAccount(long openingCents, AuditTrail audit) {
        if (openingCents < 0) {
            throw new IllegalArgumentException("Opening balance cannot be negative: " + openingCents);
        }
        this.balanceCents = openingCents;
        this.audit = Objects.requireNonNull(audit, "audit");
    }

    /** Adds money under the lock, then reports the change after releasing it. */
    public void deposit(long cents) {
        requirePositive(cents);
        String line = "deposit " + cents;
        synchronized (this) {
            balanceCents += cents;
            statement.add(line);
        }
        audit.report(line);
    }

    /** Checks and takes the money as one step under the lock, then reports the change. */
    public void withdraw(long cents) {
        requirePositive(cents);
        String line = "withdraw " + cents;
        synchronized (this) {
            if (balanceCents < cents) {
                throw new InsufficientFundsException(balanceCents, cents);
            }
            balanceCents -= cents;
            statement.add(line);
        }
        audit.report(line);
    }

    public synchronized long balanceCents() {
        return balanceCents;
    }

    /** A copy made under the lock, so it never shows half of a change. */
    public synchronized List<String> statement() {
        return List.copyOf(statement);
    }

    private static void requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("Amount must be positive: " + cents);
        }
    }
}
