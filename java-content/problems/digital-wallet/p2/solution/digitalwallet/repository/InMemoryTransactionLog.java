package digitalwallet.repository;

import digitalwallet.model.Transaction;
import digitalwallet.spec.TransactionSpec;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** The transaction log in memory: one list in append order. Safe to share between threads. Leave it as it is. */
public final class InMemoryTransactionLog implements TransactionLog {
    private final List<Transaction> transactions = new ArrayList<>(); // guarded by this

    @Override
    public synchronized void append(Transaction transaction) {
        transactions.add(Objects.requireNonNull(transaction, "transaction"));
    }

    @Override
    public synchronized List<Transaction> matching(TransactionSpec spec) {
        Objects.requireNonNull(spec, "spec");
        return transactions.stream().filter(spec::isSatisfiedBy).toList();
    }
}
