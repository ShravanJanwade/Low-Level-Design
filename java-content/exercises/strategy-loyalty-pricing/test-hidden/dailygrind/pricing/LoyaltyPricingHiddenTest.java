package dailygrind.pricing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LoyaltyPricing, hidden cases")
class LoyaltyPricingHiddenTest {
    @Test
    @DisplayName("rounds a 1-cent order down to 0")
    void oneCent() {
        assertEquals(0, loyaltyPricing().apply(1));
    }

    @Test
    @DisplayName("takes 10% off an odd amount and rounds down")
    void oddAmount() {
        assertEquals(11_110, loyaltyPricing().apply(12_345));
    }

    @Test
    @DisplayName("handles a large catering order")
    void largeOrder() {
        assertEquals(900_000, loyaltyPricing().apply(1_000_000));
    }

    @Test
    @DisplayName("Checkout still rejects a negative subtotal")
    void negativeSubtotal() {
        Checkout checkout = new Checkout(loyaltyPricing());
        assertThrows(IllegalArgumentException.class, () -> checkout.totalCents(-1));
    }

    @Test
    @DisplayName("happy hour and student pricing still work")
    void existingRulesUnchanged() {
        assertEquals(400, new Checkout(new HappyHourPricing()).totalCents(500));
        assertEquals(400, new Checkout(new StudentPricing()).totalCents(500));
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
