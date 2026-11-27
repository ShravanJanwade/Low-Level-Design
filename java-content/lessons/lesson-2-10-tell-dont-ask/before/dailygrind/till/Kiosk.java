package dailygrind.till;

/** The self-service kiosk: sells snacks by reaching into the customer's wallet. */
public class Kiosk {
    public void sell(Customer customer, long priceCents) {
        Wallet wallet = customer.getWallet();
        if (wallet.getBalanceCents() < priceCents) {
            throw new IllegalStateException("Not enough money");
        }
        wallet.setBalanceCents(wallet.getBalanceCents() - priceCents);
    }
}
