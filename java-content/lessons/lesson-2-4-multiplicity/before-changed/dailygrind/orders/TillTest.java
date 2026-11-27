package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Till")
class TillTest {
    @Test
    @DisplayName("links a new order to its customer, both ways")
    void linksBothWays() {
        Customer ana = new Customer("Ana");
        Order latte = new Till().placeOrder("latte", ana);
        assertSame(ana, latte.customer());
        assertEquals(List.of(latte), ana.orders());
    }
}
