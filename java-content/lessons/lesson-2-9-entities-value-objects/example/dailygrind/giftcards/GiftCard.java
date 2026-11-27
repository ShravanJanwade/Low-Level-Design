package dailygrind.giftcards;

import java.util.Objects;

/** A gift card: its number never changes, while its balance goes up and down. */
public final class GiftCard {
    private final String number;
    private Money balance;

    public GiftCard(String number, Money openingBalance) {
        this.number = Objects.requireNonNull(number, "number");
        this.balance = Objects.requireNonNull(openingBalance, "openingBalance");
    }

    public String number() {
        return number;
    }

    public Money balance() {
        return balance;
    }

    public void spend(Money amount) {
        if (balance.isLessThan(amount)) {
            throw new IllegalStateException(
                    "Card " + number + " holds " + balance + ", not " + amount);
        }
        balance = balance.minus(amount);
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof GiftCard card && number.equals(card.number);
    }

    @Override
    public int hashCode() {
        return number.hashCode();
    }
}
