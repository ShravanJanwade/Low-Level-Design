package dailygrind.preorders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("InMemoryPreOrderRepository")
class InMemoryPreOrderRepositoryTest {
    @Test
    @DisplayName("nextId hands out P-1, P-2 and P-3 as pre-orders are saved")
    void idsInOrder() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();

        List<String> ids = List.of(saveNew(preOrders, "Maya").id(), saveNew(preOrders, "Sam").id(), saveNew(preOrders, "Lee").id());

        assertEquals(List.of("P-1", "P-2", "P-3"), ids);
    }

    @Test
    @DisplayName("every call to nextId gives a new ID, even before anything is saved")
    void newIdEveryCall() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();

        String first = preOrders.nextId();
        String second = preOrders.nextId();

        assertNotEquals(first, second, "two tills asking at once must never get the same ID");
    }

    @Test
    @DisplayName("an ID is never handed out again after its pre-order is deleted")
    void noReuseAfterDelete() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();
        saveNew(preOrders, "Maya");
        PreOrder sam = saveNew(preOrders, "Sam");
        preOrders.delete("P-1");

        PreOrder lee = saveNew(preOrders, "Lee");

        assertEquals("P-3", lee.id());
        assertEquals(Optional.of(sam), preOrders.findById("P-2"), "Sam's pre-order must survive");
    }

    @Test
    @DisplayName("findById returns the pre-order that was saved under that ID")
    void findById() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();
        PreOrder maya = saveNew(preOrders, "Maya");

        assertEquals(Optional.of(maya), preOrders.findById(maya.id()));
    }

    @Test
    @DisplayName("findById of an unknown ID is empty, not null")
    void unknownId() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();

        assertTrue(preOrders.findById("P-99").isEmpty());
    }

    @Test
    @DisplayName("findByCustomer lists one customer's pre-orders, earliest pickup first")
    void byCustomer() {
        PreOrderRepository preOrders = new InMemoryPreOrderRepository();
        PreOrder late = save(preOrders, "Maya", "latte", LocalTime.of(9, 0));
        save(preOrders, "Sam", "mocha", LocalTime.of(8, 0));
        PreOrder early = save(preOrders, "Maya", "espresso", LocalTime.of(7, 30));

        assertEquals(List.of(early, late), preOrders.findByCustomer("Maya"));
    }

    static PreOrder saveNew(PreOrderRepository preOrders, String customer) {
        return save(preOrders, customer, "flat white", LocalTime.of(8, 0));
    }

    static PreOrder save(PreOrderRepository preOrders, String customer, String drink, LocalTime pickupAt) {
        PreOrder preOrder = new PreOrder(preOrders.nextId(), customer, drink, pickupAt);
        preOrders.save(preOrder);
        return preOrder;
    }
}
