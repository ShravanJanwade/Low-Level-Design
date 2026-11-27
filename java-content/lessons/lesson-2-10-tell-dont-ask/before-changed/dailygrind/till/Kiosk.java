package dailygrind.till;

/** The self-service kiosk: sells snacks by reaching into the gift card, then the wallet. */
public class Kiosk {
    public void sell(Customer customer, long priceCents) {
        GiftCard card = customer.getGiftCard();
        long fromCard = card == null ? 0 : Math.min(card.getBalanceCents(), priceCents);
        Wallet wallet = customer.getWallet();
        if (wallet.getBalanceCents() < priceCents - fromCard) {
            throw new IllegalStateException("Not enough money");
        }
        if (card != null) {
            card.setBalanceCents(card.getBalanceCents() - fromCard);
        }
        wallet.setBalanceCents(wallet.getBalanceCents() - (priceCents - fromCard));
    }
}
