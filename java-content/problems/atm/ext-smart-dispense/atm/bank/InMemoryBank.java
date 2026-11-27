package atm.bank;

import java.time.Clock;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;

/**
 * A bank that keeps its accounts in memory, shared by many ATMs on their own threads. Each account guards itself with
 * its own lock, so withdrawals from one account take turns while different accounts never wait for each other.
 */
public final class InMemoryBank implements Bank {
    /** The daily withdrawal limit of an account opened without one: $500.00. */
    public static final long DEFAULT_DAILY_LIMIT_CENTS = 50_000;

    private final Clock clock;
    private final Map<String, Account> accounts = new ConcurrentHashMap<>();
    private final Map<String, CardRecord> cards = new ConcurrentHashMap<>();

    /** A bank whose days follow the system clock in UTC. */
    public InMemoryBank() {
        this(Clock.systemUTC());
    }

    /** A bank whose days, for the daily limits, begin at midnight in this clock's time zone. */
    public InMemoryBank(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Opens an account with a starting balance in cents and the default daily limit. */
    public void openAccount(String accountId, long balanceCents) {
        openAccount(accountId, balanceCents, DEFAULT_DAILY_LIMIT_CENTS);
    }

    /** Opens an account with a starting balance and a daily withdrawal limit, both in cents. */
    public void openAccount(String accountId, long balanceCents, long dailyLimitCents) {
        if (balanceCents < 0) {
            throw new IllegalArgumentException("A balance cannot start below zero: " + balanceCents);
        }
        if (dailyLimitCents < 1) {
            throw new IllegalArgumentException("A daily limit must be positive: " + dailyLimitCents);
        }
        Account account = new Account(balanceCents, dailyLimitCents, clock);
        if (accounts.putIfAbsent(Objects.requireNonNull(accountId, "accountId"), account) != null) {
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
