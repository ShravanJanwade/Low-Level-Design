package dailygrind.bank;

import java.util.Objects;

/** Daily Grind's account at the bank: deposits add money, withdrawals take it out. */
public class BankAccount {
    private final String owner;
    private long balanceCents;

    public BankAccount(String owner, long openingCents) {
        if (openingCents < 0) {
            throw new IllegalArgumentException("opening balance must not be negative, was " + openingCents);
        }
        this.owner = Objects.requireNonNull(owner, "owner");
        this.balanceCents = openingCents;
    }

    public BankAccount(String owner) {
        this(owner, 0);
    }

    public void deposit(long cents) {
        requirePositive(cents);
        balanceCents += cents;
    }

    public void withdraw(long cents) {
        requirePositive(cents);
        if (cents > balanceCents) {
            throw new IllegalArgumentException(
                    "Insufficient funds: the balance is " + balanceCents + " cents, the withdrawal " + cents);
        }
        balanceCents -= cents;
    }

    public long balanceCents() {
        return balanceCents;
    }

    public String owner() {
        return owner;
    }

    private static void requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("amount must be more than 0 cents, was " + cents);
        }
    }
}
