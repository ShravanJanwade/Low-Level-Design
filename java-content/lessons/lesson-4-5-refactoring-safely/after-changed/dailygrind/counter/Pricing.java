package dailygrind.counter;

import java.util.List;

/** Daily Grind's drink prices, member discount and sales tax, in one place. */
public class Pricing {
    private static final long ESPRESSO_CENTS = 250;
    private static final long LATTE_CENTS = 400;
    private static final long OAT_MILK_CENTS = 70;
    private static final long UNKNOWN_DRINK_CENTS = 300;
    private static final int MEMBER_MIN_DRINKS = 3;
    private static final int MEMBER_PERCENT_OFF = 10;
    private static final int TAX_PERCENT = 8;

    public long totalCents(List<String> drinks, boolean member) {
        long subtotal = 0;
        for (String drink : drinks) {
            subtotal += priceOf(drink);
        }
        return withTax(discounted(subtotal, member, drinks.size()));
    }

    private long priceOf(String drink) {
        if (drink.equals("ESPRESSO")) {
            return ESPRESSO_CENTS;
        }
        if (drink.startsWith("LATTE")) {
            return drink.endsWith("+OAT") ? LATTE_CENTS + OAT_MILK_CENTS : LATTE_CENTS;
        }
        return UNKNOWN_DRINK_CENTS;
    }

    private long discounted(long subtotal, boolean member, int drinkCount) {
        if (member && drinkCount >= MEMBER_MIN_DRINKS) {
            return subtotal - subtotal * MEMBER_PERCENT_OFF / 100;
        }
        return subtotal;
    }

    private long withTax(long cents) {
        return cents + cents * TAX_PERCENT / 100;
    }
}
