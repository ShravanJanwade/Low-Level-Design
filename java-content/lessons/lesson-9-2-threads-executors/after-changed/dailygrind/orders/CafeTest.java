package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cafe")
class CafeTest {
    private final Cafe cafe = new Cafe();
    private final List<Order> orders = List.of(new Order(1, "latte"), new Order(2, "tea"));

    @AfterEach
    void closeCafe() {
        cafe.close();
    }

    @Test
    @DisplayName("the desk returns a ticket for each order, in order")
    void tickets() throws Exception {
        assertEquals(List.of("#1 latte", "#2 tea"), cafe.desk().prepareAll(orders));
    }

    @Test
    @DisplayName("the mailer sends a stamp for each order")
    void stamps() throws Exception {
        assertEquals(List.of("stamp for #1", "stamp for #2"), cafe.mailer().sendAll(orders));
    }
}
