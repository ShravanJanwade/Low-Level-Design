package dailygrind.channels;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Catering orders")
class CateringTest {
    @Test
    @DisplayName("catering adds one 500-cent service fee")
    void cateringFee() {
        assertEquals(5_900, new Checkout().totalCents(new Order(12, 5_400, new Catering())));
    }

    @Test
    @DisplayName("catering coffee goes out in thermal carafes")
    void cateringTicket() {
        Order order = new Order(12, 5_400, new Catering());
        assertEquals("Serve 12 in thermal carafes", new BaristaTicket().print(order));
    }
}
