package dailygrind.giftcards;

/** A Daily Grind gift card: a code and a balance, open to any code that holds one. */
public class GiftCard {
    public static final long MAX_BALANCE_CENTS = 50_000;

    public String code;
    public long balanceCents;

    public GiftCard(String code, long balanceCents) {
        this.code = code;
        this.balanceCents = balanceCents;
    }
}
