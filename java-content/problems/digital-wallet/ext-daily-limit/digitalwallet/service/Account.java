package digitalwallet.service;

import digitalwallet.exception.InsufficientFundsException;

/**
 * One account's owner and balance. Its own lock guards the balance, and the wallet holds that lock
 * around every change, so the class stays inside this package.
 */
final class Account {
    private final String id;
    private final String owner;
    private long balanceCents; // guarded by this

    Account(String id, String owner) {
        this.id = id;
        this.owner = owner;
    }

    String id() {
        return id;
    }

    String owner() {
        return owner;
    }

    synchronized long balanceCents() {
        return balanceCents;
    }

    synchronized void credit(long amountCents) {
        balanceCents += amountCents;
    }

    /** Takes the amount off, or throws InsufficientFundsException and leaves the balance as it was. */
    synchronized void debit(long amountCents) {
        if (amountCents > balanceCents) {
            throw new InsufficientFundsException(id, balanceCents, amountCents);
        }
        balanceCents -= amountCents;
    }
}
