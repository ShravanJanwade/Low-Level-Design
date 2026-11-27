package digitalwallet.spec;

import java.time.Instant;

/** The basic rules a history search can use. Combine them with and, or and not. */
public final class TransactionSpecs {
    private TransactionSpecs() {}

    /** Every transaction. */
    public static TransactionSpec any() {
        throw new UnsupportedOperationException("Part 2: a rule every transaction meets");
    }

    /** Money added to the wallet from outside. */
    public static TransactionSpec deposits() {
        throw new UnsupportedOperationException("Part 2: deposits only");
    }

    /** Money moved between two accounts. */
    public static TransactionSpec transfers() {
        throw new UnsupportedOperationException("Part 2: transfers only");
    }

    /** Deposits into the account and transfers it received. */
    public static TransactionSpec moneyIn(String accountId) {
        throw new UnsupportedOperationException("Part 2: transactions that added money to the account");
    }

    /** Transfers the account sent. */
    public static TransactionSpec moneyOut(String accountId) {
        throw new UnsupportedOperationException("Part 2: transactions that took money from the account");
    }

    /** Every transaction that moved money into or out of the account. */
    public static TransactionSpec involving(String accountId) {
        throw new UnsupportedOperationException("Part 2: money in or out of the account");
    }

    public static TransactionSpec amountAtLeast(long cents) {
        throw new UnsupportedOperationException("Part 2: amounts of at least this many cents");
    }

    public static TransactionSpec amountAtMost(long cents) {
        throw new UnsupportedOperationException("Part 2: amounts of at most this many cents");
    }

    /** Transactions at the start time or later, and before the end time. */
    public static TransactionSpec between(Instant start, Instant end) {
        throw new UnsupportedOperationException("Part 2: times from start, up to but not including end");
    }
}
