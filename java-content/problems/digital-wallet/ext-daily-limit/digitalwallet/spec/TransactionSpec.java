package digitalwallet.spec;

import digitalwallet.model.Transaction;
import java.util.Objects;

/** A rule a transaction either meets or not. Small rules combine into bigger ones with and, or and not. */
@FunctionalInterface
public interface TransactionSpec {
    boolean isSatisfiedBy(Transaction transaction);

    /** A rule met only when this rule and the other are both met. */
    default TransactionSpec and(TransactionSpec other) {
        Objects.requireNonNull(other, "other");
        return transaction -> isSatisfiedBy(transaction) && other.isSatisfiedBy(transaction);
    }

    /** A rule met when this rule, the other, or both are met. */
    default TransactionSpec or(TransactionSpec other) {
        Objects.requireNonNull(other, "other");
        return transaction -> isSatisfiedBy(transaction) || other.isSatisfiedBy(transaction);
    }

    /** A rule met exactly when this one is not. */
    default TransactionSpec not() {
        return transaction -> !isSatisfiedBy(transaction);
    }
}
