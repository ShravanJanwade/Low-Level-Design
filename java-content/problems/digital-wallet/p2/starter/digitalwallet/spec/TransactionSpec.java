package digitalwallet.spec;

import digitalwallet.model.Transaction;

/** A rule a transaction either meets or not. Small rules combine into bigger ones with and, or and not. */
@FunctionalInterface
public interface TransactionSpec {
    boolean isSatisfiedBy(Transaction transaction);

    /** A rule met only when this rule and the other are both met. */
    default TransactionSpec and(TransactionSpec other) {
        throw new UnsupportedOperationException("Part 2: a rule that both this and other must meet");
    }

    /** A rule met when this rule, the other, or both are met. */
    default TransactionSpec or(TransactionSpec other) {
        throw new UnsupportedOperationException("Part 2: a rule that this or other must meet");
    }

    /** A rule met exactly when this one is not. */
    default TransactionSpec not() {
        throw new UnsupportedOperationException("Part 2: the opposite of this rule");
    }
}
