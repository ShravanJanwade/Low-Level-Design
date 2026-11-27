package dailygrind.till;

/** Takes payment by reaching into the customer's wallet. */
public class Till {
    public void charge(Customer customer, long amountCents) {
        Wallet wallet = customer.getWallet();
        if (wallet.getBalanceCents() < amountCents) {
            throw new IllegalStateException("Not enough money");
        }
        wallet.setBalanceCents(wallet.getBalanceCents() - amountCents);
    }
}
