package dailygrind.giftcards;

/** A Daily Grind gift card: a code and a balance, open to any code that holds one. */
public class GiftCard {
    public String code;
    public long balanceCents;

    public GiftCard(String code, long balanceCents) {
        this.code = code;
        this.balanceCents = balanceCents;
    }
}
