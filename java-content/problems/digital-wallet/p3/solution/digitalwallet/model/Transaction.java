package digitalwallet.model;

import java.time.Instant;

/** A completed movement of money: a deposit from outside the wallet, or a transfer between accounts. */
public sealed interface Transaction permits Deposit, Transfer {
    /** The transaction id, such as "T1". */
    String id();

    long amountCents();

    /** When the money moved, read from the wallet's clock. */
    Instant time();

    /** Whether this transaction put money into the account. */
    boolean addsTo(String accountId);

    /** Whether this transaction took money out of the account. */
    boolean takesFrom(String accountId);
}
