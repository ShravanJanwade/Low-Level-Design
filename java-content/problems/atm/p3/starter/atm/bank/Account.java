package atm.bank;

/** One account's balance, in cents. Leave this file as it is until part 3. */
final class Account {
    private long balanceCents;

    Account(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    long balance() {
        return balanceCents;
    }

    void withdraw(long cents) {
        if (cents > balanceCents) {
            throw new InsufficientFundsException(
                    "Cannot withdraw " + InMemoryBank.dollars(cents) + ": the balance is " + InMemoryBank.dollars(balanceCents));
        }
        balanceCents -= cents;
    }

    void deposit(long cents) {
        balanceCents += cents;
    }
}
