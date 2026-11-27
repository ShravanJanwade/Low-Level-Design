package dailygrind.intake;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Collections;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("PerItemLimit")
class PerItemLimitTest {
    @Test
    @DisplayName("rejects a fifth muffin")
    void rejectsTooManyOfOneItem() {
        Order order = new Order(1, Collections.nCopies(5, "muffin"));
        assertEquals("#1 rejected: more than 4 of muffin", new PerItemLimit(4).handle(order));
    }

    @Test
    @DisplayName("passes an order with four of each item to the next handler")
    void passesTheRestOn() {
        PerItemLimit limit = new PerItemLimit(4);
        limit.then(new Kitchen());
        assertEquals("#1 sent to the kitchen", limit.handle(new Order(1, Collections.nCopies(4, "muffin"))));
    }
}
