package dailygrind.till;

/** Takes payment by reaching into the customer's gift card, then their wallet. */
public class Till {
    public void charge(Customer customer, long amountCents) {
        GiftCard card = customer.getGiftCard();
        long fromCard = card == null ? 0 : Math.min(card.getBalanceCents(), amountCents);
        Wallet wallet = customer.getWallet();
        if (wallet.getBalanceCents() < amountCents - fromCard) {
            throw new IllegalStateException("Not enough money");
        }
        if (card != null) {
            card.setBalanceCents(card.getBalanceCents() - fromCard);
        }
        wallet.setBalanceCents(wallet.getBalanceCents() - (amountCents - fromCard));
    }
}
