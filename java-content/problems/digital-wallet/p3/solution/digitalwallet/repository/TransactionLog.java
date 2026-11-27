package digitalwallet.repository;

import digitalwallet.model.Transaction;
import digitalwallet.spec.TransactionSpec;
import java.util.List;

/** Where the wallet keeps every transaction, in the order they happened. A database could stand behind it. */
public interface TransactionLog {
    /** Records a transaction after every transaction appended before it. */
    void append(Transaction transaction);

    /** The transactions the rule accepts, oldest first. */
    List<Transaction> matching(TransactionSpec spec);
}
