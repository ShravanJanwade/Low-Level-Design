package atm.bank;

import java.time.Clock;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** A bank that keeps its accounts in memory. Part 3: many ATMs now share it, each on its own thread. */
public final class InMemoryBank implements Bank {
    /** Part 3: the daily withdrawal limit of an account opened without one: $500.00. */
    public static final long DEFAULT_DAILY_LIMIT_CENTS = 50_000;

    private final Map<String, Account> accounts = new HashMap<>();
    private final Map<String, CardRecord> cards = new HashMap<>();

    public InMemoryBank() {
    }

    /** Part 3: a bank whose days, for the daily limits, begin at midnight in this clock's time zone. */
    public InMemoryBank(Clock clock) {
        throw new UnsupportedOperationException("Part 3: keep the clock, for the daily limits");
    }

    /** Part 3: opens an account with a starting balance and a daily withdrawal limit, both in cents. */
    public void openAccount(String accountId, long balanceCents, long dailyLimitCents) {
        throw new UnsupportedOperationException("Part 3: open the account with its own daily limit");
    }

    /** Opens an account with a starting balance in cents. */
    public void openAccount(String accountId, long balanceCents) {
        if (balanceCents < 0) {
            throw new IllegalArgumentException("A balance cannot start below zero: " + balanceCents);
        }
        if (accounts.putIfAbsent(Objects.requireNonNull(accountId, "accountId"), new Account(balanceCents)) != null) {
            throw new IllegalArgumentException("Account " + accountId + " already exists");
        }
    }

    /** Issues a card with a PIN for an existing account. Several cards may share one account. */
    public void issueCard(String cardNumber, String pin, String accountId) {
        Account account = accounts.get(Objects.requireNonNull(accountId, "accountId"));
        if (account == null) {
            throw new IllegalArgumentException("No account " + accountId);
        }
        CardRecord card = new CardRecord(Objects.requireNonNull(pin, "pin"), account);
        if (cards.putIfAbsent(Objects.requireNonNull(cardNumber, "cardNumber"), card) != null) {
            throw new IllegalArgumentException("Card " + cardNumber + " already exists");
        }
    }

    @Override
    public boolean verifyPin(String cardNumber, String pin) {
        CardRecord card = cards.get(cardNumber);
        return card != null && card.pin().equals(pin);
    }

    @Override
    public long balance(String cardNumber) {
        return accountFor(cardNumber).balance();
    }

    @Override
    public void withdraw(String cardNumber, long cents) {
        requirePositive(cents);
        accountFor(cardNumber).withdraw(cents);
    }

    @Override
    public void deposit(String cardNumber, long cents) {
        requirePositive(cents);
        accountFor(cardNumber).deposit(cents);
    }

    /** An amount in cents as dollars, such as $1,250.00. */
    static String dollars(long cents) {
        return String.format("$%,d.%02d", cents / 100, cents % 100);
    }

    private Account accountFor(String cardNumber) {
        CardRecord card = cards.get(cardNumber);
        if (card == null) {
            throw new IllegalArgumentException("Unknown card " + cardNumber);
        }
        return card.account();
    }

    private static void requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("An amount must be positive: " + cents);
        }
    }

    private record CardRecord(String pin, Account account) {
    }
}
