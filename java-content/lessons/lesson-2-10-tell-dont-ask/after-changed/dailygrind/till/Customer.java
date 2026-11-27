package dailygrind.till;

import java.util.Objects;

/** A café customer. The till asks them to pay; how they pay is their own business. */
public final class Customer {
    private final String name;
    private final Wallet wallet;
    private GiftCard giftCard;

    public Customer(String name, Wallet wallet) {
        this.name = Objects.requireNonNull(name, "name");
        this.wallet = Objects.requireNonNull(wallet, "wallet");
    }

    public String name() {
        return name;
    }

    public void linkGiftCard(GiftCard card) {
        this.giftCard = Objects.requireNonNull(card, "card");
    }

    public void pay(long amountCents) {
        long fromCard = giftCard == null ? 0 : Math.min(giftCard.balanceCents(), amountCents);
        if (wallet.balanceCents() < amountCents - fromCard) {
            throw new IllegalStateException("Not enough money");
        }
        if (giftCard != null) {
            giftCard.take(fromCard);
        }
        wallet.take(amountCents - fromCard);
    }
}
