package dailygrind.pickup;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Pickup queue")
class PickupQueueTest {
    @Test
    @DisplayName("app orders are handed over before till orders")
    void appOrdersFirst() {
        PickupQueue queue = new PickupQueue();
        new Till(queue).placeOrder("A-17");
        new MobileApp(queue).placeOrder("A-18");
        assertEquals("A-18", queue.next());
        assertEquals("A-17", queue.next());
    }

    @Test
    @DisplayName("an empty queue has nothing next")
    void emptyQueue() {
        assertNull(new PickupQueue().next());
    }

    @Test
    @DisplayName("staff drinks come after every customer order")
    void staffLast() {
        PickupQueue queue = new PickupQueue();
        new StaffRoom(queue).placeOrder("S-1");
        new Till(queue).placeOrder("A-17");
        assertEquals("A-17", queue.next());
        assertEquals("S-1", queue.next());
    }
}
