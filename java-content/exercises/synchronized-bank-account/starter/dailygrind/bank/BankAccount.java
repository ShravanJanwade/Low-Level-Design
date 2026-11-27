package dailygrind.bank;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** The café's bank account: tills deposit the takings, the office pays suppliers. Make it thread-safe. */
public final class BankAccount {
    private final AuditTrail audit;
    private long balanceCents;
    private final List<String> statement = new ArrayList<>();

    public BankAccount(long openingCents, AuditTrail audit) {
        if (openingCents < 0) {
            throw new IllegalArgumentException("Opening balance cannot be negative: " + openingCents);
        }
        this.balanceCents = openingCents;
        this.audit = Objects.requireNonNull(audit, "audit");
    }

    /** Adds money and reports the change to the bank's audit trail. */
    public void deposit(long cents) {
        requirePositive(cents);
        balanceCents += cents;
        String line = "deposit " + cents;
        statement.add(line);
        audit.report(line);
    }

    /** Takes money out if there is enough and reports the change; otherwise throws. */
    public void withdraw(long cents) {
        requirePositive(cents);
        if (balanceCents < cents) {
            throw new InsufficientFundsException(balanceCents, cents);
        }
        balanceCents -= cents;
        String line = "withdraw " + cents;
        statement.add(line);
        audit.report(line);
    }

    public long balanceCents() {
        return balanceCents;
    }

    /** Every change so far, oldest first, as a copy the caller may keep. */
    public List<String> statement() {
        return List.copyOf(statement);
    }

    private static void requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("Amount must be positive: " + cents);
        }
    }
}
