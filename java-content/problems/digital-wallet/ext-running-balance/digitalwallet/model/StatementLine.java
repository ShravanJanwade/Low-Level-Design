package digitalwallet.model;

import java.util.Objects;

/** One line of an account's statement: a transaction, how it changed the balance, and the balance after it. */
public record StatementLine(Transaction transaction, long changeCents, long balanceAfterCents) {
    public StatementLine {
        Objects.requireNonNull(transaction, "transaction");
    }
}
