package dailygrind.bar;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Barista queue")
class BaristaQueueTest {
    @Test
    @DisplayName("tickets are made in arrival order")
    void arrivalOrder() {
        BaristaQueue queue = new BaristaQueue();
        queue.add(new Ticket(41, "latte", false));
        queue.add(new Ticket(42, "mocha", false));
        assertEquals(41, queue.next().orElseThrow().number());
    }

    @Test
    @DisplayName("the screen shows the next tickets")
    void screen() {
        BaristaQueue queue = new BaristaQueue();
        queue.add(new Ticket(41, "latte", false));
        queue.add(new Ticket(42, "mocha", false));
        queue.add(new Ticket(43, "tea", false));
        assertEquals(List.of(new Ticket(41, "latte", false), new Ticket(42, "mocha", false)), new PickupScreen().upNext(queue, 2));
    }
}
