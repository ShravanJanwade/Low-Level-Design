package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Moving an order")
class MoveOrderTest {
    @Test
    @DisplayName("moves the order to the right customer on both sides")
    void movesBothSides() {
        Customer ana = new Customer("Ana");
        Customer ben = new Customer("Ben");
        Till till = new Till();
        Order latte = till.placeOrder("latte", ana);
        till.moveOrder(latte, ben);
        assertSame(ben, latte.customer());
        assertEquals(List.of(), ana.orders());
        assertEquals(List.of(latte), ben.orders());
    }
}
