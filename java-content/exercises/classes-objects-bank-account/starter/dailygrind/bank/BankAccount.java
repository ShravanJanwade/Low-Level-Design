package dailygrind.bank;

/** Daily Grind's account at the bank: deposits add money, withdrawals take it out. */
public class BankAccount {
    private static long balanceCents;

    private final String owner;

    public BankAccount(String owner, long openingCents) {
        this.owner = owner;
        balanceCents = openingCents;
    }

    public BankAccount(String owner) {
        throw new UnsupportedOperationException("Chain to the other constructor with this(...), opening at 0 cents");
    }

    public void deposit(long cents) {
        throw new UnsupportedOperationException("Add cents to the balance; refuse amounts of 0 or less");
    }

    public void withdraw(long cents) {
        throw new UnsupportedOperationException("Take cents out; refuse 0 or less, and more than the balance");
    }

    public long balanceCents() {
        return balanceCents;
    }

    public String owner() {
        return owner;
    }
}
