package digitalwallet.spec;

import digitalwallet.model.Deposit;
import digitalwallet.model.Transfer;
import java.time.Instant;
import java.util.Objects;

/** The basic rules a history search can use. Combine them with and, or and not. */
public final class TransactionSpecs {
    private TransactionSpecs() {}

    /** Every transaction. */
    public static TransactionSpec any() {
        return transaction -> true;
    }

    /** Money added to the wallet from outside. */
    public static TransactionSpec deposits() {
        return transaction -> transaction instanceof Deposit;
    }

    /** Money moved between two accounts. */
    public static TransactionSpec transfers() {
        return transaction -> transaction instanceof Transfer;
    }

    /** Deposits into the account and transfers it received. */
    public static TransactionSpec moneyIn(String accountId) {
        Objects.requireNonNull(accountId, "accountId");
        return transaction -> transaction.addsTo(accountId);
    }

    /** Transfers the account sent. */
    public static TransactionSpec moneyOut(String accountId) {
        Objects.requireNonNull(accountId, "accountId");
        return transaction -> transaction.takesFrom(accountId);
    }

    /** Every transaction that moved money into or out of the account. */
    public static TransactionSpec involving(String accountId) {
        return moneyIn(accountId).or(moneyOut(accountId));
    }

    public static TransactionSpec amountAtLeast(long cents) {
        return transaction -> transaction.amountCents() >= cents;
    }

    public static TransactionSpec amountAtMost(long cents) {
        return transaction -> transaction.amountCents() <= cents;
    }

    /** Transactions at the start time or later, and before the end time. */
    public static TransactionSpec between(Instant start, Instant end) {
        Objects.requireNonNull(start, "start");
        Objects.requireNonNull(end, "end");
        if (end.isBefore(start)) {
            throw new IllegalArgumentException("The end " + end + " comes before the start " + start);
        }
        return transaction -> !transaction.time().isBefore(start) && transaction.time().isBefore(end);
    }
}
