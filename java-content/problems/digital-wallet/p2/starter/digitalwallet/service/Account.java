package digitalwallet.service;

import digitalwallet.exception.InsufficientFundsException;

/** One account's owner and balance. Only the wallet changes it, so the class stays inside this package. */
final class Account {
    private final String id;
    private final String owner;
    private long balanceCents;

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

    long balanceCents() {
        return balanceCents;
    }

    void credit(long amountCents) {
        balanceCents += amountCents;
    }

    /** Takes the amount off, or throws InsufficientFundsException and leaves the balance as it was. */
    void debit(long amountCents) {
        if (amountCents > balanceCents) {
            throw new InsufficientFundsException(id, balanceCents, amountCents);
        }
        balanceCents -= amountCents;
    }
}
