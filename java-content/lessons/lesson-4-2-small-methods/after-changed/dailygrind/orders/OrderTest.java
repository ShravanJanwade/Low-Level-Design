package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Taking orders")
class OrderTest {
    @Test
    @DisplayName("a paid order is accepted with a ticket")
    void paidOrderIsAccepted() {
        OrderDesk desk = new OrderDesk(new Shop(true));
        assertEquals("Accepted: ticket 1 for Ana", desk.place(new Order("Ana", List.of("latte"), 450, 450)));
    }

    @Test
    @DisplayName("an unpaid order is rejected, and the checkout screen says why")
    void unpaidOrderIsRejected() {
        OrderDesk desk = new OrderDesk(new Shop(true));
        Order order = new Order("Ben", List.of("mocha"), 500, 200);
        assertEquals("Rejected: the order is not paid in full", desk.place(order));
        assertEquals("Can't order: the order is not paid in full", new CheckoutScreen(desk).orderButton(order));
    }

    @Test
    @DisplayName("nothing can be ordered while the shop is closed")
    void closedShopTakesNoOrders() {
        OrderDesk desk = new OrderDesk(new Shop(false));
        Order order = new Order("Ana", List.of("latte"), 450, 450);
        assertEquals("Rejected: the shop is closed", desk.place(order));
        assertEquals("Can't order: the shop is closed", new CheckoutScreen(desk).orderButton(order));
    }

    @Test
    @DisplayName("an order with a sold-out drink is rejected, and the checkout screen says why")
    void soldOutDrinkIsRejected() {
        Shop shop = new Shop(true);
        shop.markSoldOut("oat latte");
        OrderDesk desk = new OrderDesk(shop);
        Order order = new Order("Ana", List.of("scone", "oat latte"), 900, 900);
        assertEquals("Rejected: oat latte is sold out", desk.place(order));
        assertEquals("Can't order: oat latte is sold out", new CheckoutScreen(desk).orderButton(order));
    }
}
