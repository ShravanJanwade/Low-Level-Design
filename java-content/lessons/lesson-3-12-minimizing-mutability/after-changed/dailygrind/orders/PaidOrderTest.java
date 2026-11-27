package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("A paid order is final")
class PaidOrderTest {
    private final Till till = new Till();

    private Order paidLatte() {
        Order order = new Order();
        till.addDrink(order, "latte", 1, 450);
        till.takePayment(order);
        return order;
    }

    @Test
    @DisplayName("the till cannot add drinks to a paid order")
    void tillCannotAdd() {
        Order paid = paidLatte();
        assertThrows(IllegalStateException.class, () -> till.addDrink(paid, "mocha", 1, 500));
    }

    @Test
    @DisplayName("the app cannot change a paid order")
    void appCannotChange() {
        Order paid = paidLatte();
        assertThrows(IllegalStateException.class, () -> new MobileApp().changeQuantity(paid, "latte", 3));
    }

    @Test
    @DisplayName("changing a repeated order leaves the paid one alone")
    void repeatLeavesPaidAlone() {
        Order monday = paidLatte();
        Order tuesday = new Reorder().repeat(monday);
        new MobileApp().changeQuantity(tuesday, "latte", 3);
        assertEquals(450, monday.totalCents());
    }
}
