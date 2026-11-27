package dailygrind.till;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Orders")
class OrderTest {
    private static final MenuItem LATTE = new MenuItem("latte", 380);

    @Test
    @DisplayName("the total adds each drink's price and size step")
    void total() {
        OrderManager manager = new OrderManager();
        Order order = new Order("Ana");
        manager.addLine(order, LATTE, Size.MEDIUM);
        manager.addLine(order, LATTE, Size.SMALL);
        assertEquals(810, manager.orderTotal(order));
    }

    @Test
    @DisplayName("the receipt shows what the customer pays")
    void receipt() {
        Order order = new Order("Ana");
        new OrderManager().addLine(order, LATTE, Size.MEDIUM);
        assertEquals("Ana pays 430 cents", new ReceiptPrinter().print(order));
    }

    @Test
    @DisplayName("five or more drinks get 10% off, on the total and on the receipt")
    void bulkDiscount() {
        OrderManager manager = new OrderManager();
        Order order = new Order("Office");
        for (int i = 0; i < 5; i++) {
            manager.addLine(order, LATTE, Size.SMALL);
        }
        assertEquals(1_710, manager.orderTotal(order));
        assertEquals("Office pays 1710 cents", new ReceiptPrinter().print(order));
    }
}
