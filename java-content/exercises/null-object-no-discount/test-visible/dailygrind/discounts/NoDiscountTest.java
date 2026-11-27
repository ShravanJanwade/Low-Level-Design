package dailygrind.discounts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Orders without a discount")
class NoDiscountTest {
    private final OrderDesk desk = new OrderDesk(new PromoCodes(List.of(new PercentOff("STUDENT", 10))));

    @Test
    @DisplayName("NoDiscount takes nothing off and is labelled none")
    void noDiscountIsNeutral() {
        Discount none = noDiscount();
        assertEquals(0, none.savingsCents(500));
        assertEquals("none", none.label());
    }

    @Test
    @DisplayName("an unknown promo code gives the order a NoDiscount, never null")
    void unknownCodeGetsNoDiscount() {
        Discount discount = desk.place(500, "FREEBIE").discount();
        assertNotNull(discount, "OrderDesk still attaches null; use a NoDiscount instead");
        assertEquals("NoDiscount", discount.getClass().getSimpleName());
    }

    @Test
    @DisplayName("an order rejects a null discount")
    void orderRejectsNull() {
        assertThrows(NullPointerException.class, () -> new Order(500, null));
    }

    @Test
    @DisplayName("an order without a discount is charged the full subtotal")
    void fullPrice() {
        assertEquals(500, new Checkout().totalCents(desk.place(500, "FREEBIE")));
    }

    @Test
    @DisplayName("the receipt shows Discount: none for an order without a discount")
    void receiptLine() {
        assertEquals("Discount: none", new Receipt().discountLine(desk.place(500, "FREEBIE")));
    }

    @Test
    @DisplayName("a known promo code still takes its discount off")
    void knownCode() {
        Order order = desk.place(500, "STUDENT");
        assertEquals(450, new Checkout().totalCents(order));
        assertEquals("Discount: STUDENT (10% off)", new Receipt().discountLine(order));
    }

    /** Creates your NoDiscount by name, so these tests compile before the class exists. */
    static Discount noDiscount() {
        try {
            Object created = Class.forName("dailygrind.discounts.NoDiscount").getDeclaredConstructor().newInstance();
            if (created instanceof Discount discount) {
                return discount;
            }
            return fail("NoDiscount must implement Discount");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named NoDiscount in the dailygrind.discounts package");
        } catch (ReflectiveOperationException e) {
            return fail("NoDiscount needs a public constructor that takes no arguments");
        }
    }
}
