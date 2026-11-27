package dailygrind.loyalty;

import java.util.Objects;

/** A customer's loyalty card: stamped drinks add up to free drinks. */
public class LoyaltyCard {
    public static final int STAMPS_PER_FREE_DRINK = 10;

    private final String customerName;
    private int stamps;
    private int freeDrinks;

    public LoyaltyCard(String customerName) {
        this.customerName = Objects.requireNonNull(customerName, "customerName");
    }

    public void stampDrinks(int drinkCount) {
        stamps += drinkCount;
        while (stamps >= STAMPS_PER_FREE_DRINK) {
            stamps -= STAMPS_PER_FREE_DRINK;
            freeDrinks++;
        }
    }

    public int stampsUntilFreeDrink() {
        return STAMPS_PER_FREE_DRINK - stamps;
    }

    public boolean hasFreeDrink() {
        return freeDrinks > 0;
    }

    public void redeemFreeDrink() {
        if (!hasFreeDrink()) {
            throw new IllegalStateException(customerName + " has no free drink to redeem");
        }
        freeDrinks--;
    }

    public String customerName() {
        return customerName;
    }

    public int stamps() {
        return stamps;
    }
}
