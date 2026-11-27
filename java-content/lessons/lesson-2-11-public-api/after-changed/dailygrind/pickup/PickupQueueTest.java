package dailygrind.pickup;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Optional;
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
        assertEquals(Optional.of("A-18"), queue.nextUp());
        queue.handOverNext();
        assertEquals(Optional.of("A-17"), queue.nextUp());
    }

    @Test
    @DisplayName("an empty queue has nothing next, and nothing to hand over")
    void emptyQueue() {
        PickupQueue queue = new PickupQueue();
        assertEquals(Optional.empty(), queue.nextUp());
        assertThrows(IllegalStateException.class, queue::handOverNext);
    }

    @Test
    @DisplayName("staff drinks come after every customer order")
    void staffLast() {
        PickupQueue queue = new PickupQueue();
        new StaffRoom(queue).placeOrder("S-1");
        new Till(queue).placeOrder("A-17");
        assertEquals(Optional.of("A-17"), queue.nextUp());
        queue.handOverNext();
        assertEquals(Optional.of("S-1"), queue.nextUp());
    }
}
