package dailygrind.channels;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order channels")
class ChannelTest {
    @Test
    @DisplayName("to-go orders pay 25 cents for each paper cup")
    void toGoFee() {
        assertEquals(950, new Checkout().totalCents(new Order(2, 900, new ToGo())));
    }

    @Test
    @DisplayName("delivery orders travel in a sealed bag")
    void deliveryTicket() {
        Order order = new Order(2, 900, new Delivery());
        assertEquals("Serve 2 in paper cups in a sealed bag", new BaristaTicket().print(order));
    }
}
