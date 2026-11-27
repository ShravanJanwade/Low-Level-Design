package dailygrind.discounts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Orders without a discount, more cases")
class NoDiscountHiddenTest {
    private final OrderDesk desk = new OrderDesk(new PromoCodes(List.of(new PercentOff("STUDENT", 10))));

    @Test
    @DisplayName("an empty promo code gives a NoDiscount too")
    void emptyCode() {
        assertEquals("NoDiscount", desk.place(800, "").discount().getClass().getSimpleName());
    }

    @Test
    @DisplayName("Checkout and Receipt handle a NoDiscount like any other discount")
    void noDiscountThroughCheckout() {
        Order order = new Order(1_250, noDiscount());
        assertEquals(1_250, new Checkout().totalCents(order));
        assertEquals("Discount: none", new Receipt().discountLine(order));
    }

    @Test
    @DisplayName("NoDiscount takes nothing off even a zero subtotal")
    void zeroSubtotal() {
        assertEquals(0, noDiscount().savingsCents(0));
    }

    private static Discount noDiscount() {
        try {
            Object created = Class.forName("dailygrind.discounts.NoDiscount").getDeclaredConstructor().newInstance();
            if (created instanceof Discount discount) {
                return discount;
            }
            return fail("NoDiscount must implement Discount");
        } catch (ReflectiveOperationException e) {
            return fail("Create a public class NoDiscount in dailygrind.discounts with a no-argument constructor");
        }
    }
}
