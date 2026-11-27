package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Orders")
class OrderTest {
    private final Till till = new Till();

    @Test
    @DisplayName("the till totals the drinks it adds")
    void tillTotals() {
        Order order = new Order();
        till.addDrink(order, "latte", 2, 450);
        assertEquals(900, order.totalCents());
    }

    @Test
    @DisplayName("the app changes how many of a drink")
    void appChangesQuantity() {
        Order order = new Order();
        till.addDrink(order, "latte", 2, 450);
        new MobileApp().changeQuantity(order, "latte", 3);
        assertEquals(1_350, order.totalCents());
    }

    @Test
    @DisplayName("taking payment marks the order paid")
    void paymentMarksPaid() {
        Order order = new Order();
        till.addDrink(order, "latte", 1, 450);
        till.takePayment(order);
        assertEquals(OrderStatus.PAID, order.getStatus());
    }

    @Test
    @DisplayName("order again starts an open order with the same drinks")
    void orderAgain() {
        Order monday = new Order();
        till.addDrink(monday, "latte", 1, 450);
        till.takePayment(monday);
        Order tuesday = new Reorder().repeat(monday);
        assertEquals(OrderStatus.OPEN, tuesday.getStatus());
        assertEquals(450, tuesday.totalCents());
    }
}
