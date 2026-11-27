package dailygrind.pricing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LoyaltyPricing")
class LoyaltyPricingTest {
    @Test
    @DisplayName("charges 0 cents for an empty order")
    void emptyOrder() {
        assertEquals(0, checkout().totalCents(0));
    }

    @Test
    @DisplayName("takes 10% off 999 cents and rounds down to 899")
    void roundsDown() {
        assertEquals(899, checkout().totalCents(999));
    }

    @Test
    @DisplayName("takes 10% off 1,000 cents")
    void tenPercentOff() {
        assertEquals(900, checkout().totalCents(1_000));
    }

    private static Checkout checkout() {
        return new Checkout(loyaltyPricing());
    }

    /** Creates your LoyaltyPricing by name, so these tests compile before the class exists. */
    private static PricingStrategy loyaltyPricing() {
        try {
            Object strategy = Class.forName("dailygrind.pricing.LoyaltyPricing")
                    .getDeclaredConstructor()
                    .newInstance();
            if (strategy instanceof PricingStrategy pricing) {
                return pricing;
            }
            return fail("LoyaltyPricing must implement PricingStrategy");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named LoyaltyPricing in the dailygrind.pricing package");
        } catch (ReflectiveOperationException e) {
            return fail("LoyaltyPricing needs a public constructor that takes no arguments");
        }
    }
}
