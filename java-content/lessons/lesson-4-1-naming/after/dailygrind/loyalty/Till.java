package dailygrind.loyalty;

/** Rings up lattes and stamps the customer's loyalty card. */
public class Till {
    private static final long LATTE_PRICE_CENTS = 450;
    private static final int STUDENT_DISCOUNT_PERCENT = 10;

    public long ringUpLattes(LoyaltyCard card, int latteCount) {
        return charge(card, latteCount, 0);
    }

    public long ringUpStudentLattes(LoyaltyCard card, int latteCount) {
        return charge(card, latteCount, STUDENT_DISCOUNT_PERCENT);
    }

    private long charge(LoyaltyCard card, int latteCount, int percentOff) {
        long priceCents = latteCount * LATTE_PRICE_CENTS;
        card.stampDrinks(latteCount);
        return priceCents - priceCents * percentOff / 100;
    }
}
